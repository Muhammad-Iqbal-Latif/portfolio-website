import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { C, hdr, uPointScale } from "./materials";
import { chapterFrame, DELTA } from "./path";
import { cp, S } from "./scroll";

const K = 5;
const PER = 1500;
const SHAPES = 4;
type Seg = [number, number, number, number, number, number];

// ── four clean forms, one per build, as line segments ───────────────────────
function rot(p: number[], ry: number, rx: number): [number, number, number] {
  const [x, y, z] = p;
  const x1 = x * Math.cos(ry) + z * Math.sin(ry);
  const z1 = -x * Math.sin(ry) + z * Math.cos(ry);
  const y2 = y * Math.cos(rx) - z1 * Math.sin(rx);
  const z2 = y * Math.sin(rx) + z1 * Math.cos(rx);
  return [x1, y2, z2];
}
function cube(s: number, ry: number, rx: number): Seg[] {
  const v: number[][] = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) v.push([x * s, y * s, z * s]);
  const out: Seg[] = [];
  for (let i = 0; i < 8; i++)
    for (let j = i + 1; j < 8; j++) {
      const d = v[i].reduce((a, b, k) => a + Math.abs(b - v[j][k]), 0);
      if (Math.abs(d - 2 * s) < 1e-6) out.push([...rot(v[i], ry, rx), ...rot(v[j], ry, rx)] as Seg);
    }
  return out;
}
const chess = (): Seg[] => {
  const out: Seg[] = [];
  for (let i = 0; i <= 8; i++) {
    const v = -5 + (i * 10) / 8;
    out.push([-5, v, 0, 5, v, 0], [v, -5, 0, v, 5, 0]);
  }
  return out;
};
const gaming = (): Seg[] => [...cube(3.6, 0.6, 0.45), ...cube(1.7, 0.6, 0.45)];
const chain = (): Seg[] => {
  const out: Seg[] = [];
  const P = [
    [-5, -4],
    [-1.4, -4],
    [-1.4, 0],
    [2.2, 0],
    [2.2, 4],
    [5, 4],
  ];
  for (let i = 0; i < P.length - 1; i++) out.push([P[i][0], P[i][1], 0, P[i + 1][0], P[i + 1][1], 0]);
  [[-1.4, -4], [2.2, 0], [5, 4]].forEach(([x, y]) => {
    const r = 1.1;
    out.push([x - r, y - r, 0, x + r, y - r, 0], [x + r, y - r, 0, x + r, y + r, 0], [x + r, y + r, 0, x - r, y + r, 0], [x - r, y + r, 0, x - r, y - r, 0]);
  });
  return out;
};
const graph = (): Seg[] => {
  const out: Seg[] = [];
  const R = 4.6;
  const ring: [number, number][] = [];
  for (let i = 0; i < 6; i++) ring.push([Math.cos((i * Math.PI) / 3) * R, Math.sin((i * Math.PI) / 3) * R]);
  ring.forEach(([x, y], i) => {
    const [nx, ny] = ring[(i + 1) % 6];
    out.push([x, y, 0, nx, ny, 0], [0, 0, 0, x, y, 0]);
    const r = 0.8;
    out.push([x - r, y, 0, x, y + r, 0], [x, y + r, 0, x + r, y, 0], [x + r, y, 0, x, y - r, 0], [x, y - r, 0, x - r, y, 0]);
  });
  return out;
};

const SHAPE_X = [-27, -9, 9, 27];
const SHAPE_Y = 5;
const SHAPE_Z = -40;

function sample(segs: Seg[], n: number, out: Float32Array, off: number, cx: number) {
  const len = segs.map((s) => Math.hypot(s[3] - s[0], s[4] - s[1], s[5] - s[2]));
  const tot = len.reduce((a, b) => a + b, 0);
  const cum: number[] = [];
  len.reduce((a, b, i) => (cum[i] = a + b), 0);
  for (let i = 0; i < n; i++) {
    const r = Math.random() * tot;
    let k = cum.findIndex((c) => c >= r);
    if (k < 0) k = segs.length - 1;
    const s = segs[k];
    const u = Math.random();
    out[(off + i) * 3] = cx + s[0] + (s[3] - s[0]) * u;
    out[(off + i) * 3 + 1] = SHAPE_Y + s[1] + (s[4] - s[1]) * u;
    out[(off + i) * 3 + 2] = SHAPE_Z + s[2] + (s[5] - s[2]) * u;
  }
}

export function ParticleStorm() {
  const frame = useMemo(() => chapterFrame(K), []);
  const root = useRef<THREE.Group>(null!);

  const { geo, mat } = useMemo(() => {
    const n = PER * SHAPES;
    const target = new Float32Array(n * 3);
    const seed = new Float32Array(n * 4);
    const col = new Float32Array(n * 3);
    const size = new Float32Array(n);
    const forms = [graph(), chess(), gaming(), chain()];
    // order: DeepGuard graph, Chess board, Gaming cube, HTB chain (matches the DOM captions)
    forms.forEach((f, i) => sample(f, PER, target, i * PER, SHAPE_X[i]));
    const tang = hdr(C.tangerine, 2.4);
    const teal = hdr(C.teal, 1.5);
    const sand = hdr(C.sand, 0.9);
    for (let i = 0; i < n; i++) {
      seed.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
      const r = Math.random();
      const c = r < 0.2 ? tang : r < 0.62 ? teal : sand;
      col.set([c.r, c.g, c.b], i * 3);
      size[i] = 0.1 + Math.random() * 0.14;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("aTarget", new THREE.BufferAttribute(target, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 4));
    g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uResolve: { value: 0 }, uScale: uPointScale },
      vertexShader: /* glsl */ `
        attribute vec3 aTarget; attribute vec4 aSeed; attribute vec3 aColor; attribute float aSize;
        uniform float uTime; uniform float uResolve; uniform float uScale;
        varying vec3 vColor; varying float vFade;
        void main(){
          float a = aSeed.x * 6.2831 + uTime * (0.12 + aSeed.y * 0.45);
          float r = 5.0 + aSeed.z * 30.0;
          vec3 chaos = vec3(cos(a) * r * 1.5, 4.0 + sin(a * 1.3 + aSeed.w * 6.0) * r * 0.42, -40.0 + sin(a) * r * 0.8);
          chaos += vec3(sin(uTime * 0.9 + aSeed.w * 20.0), cos(uTime * 0.7 + aSeed.z * 30.0), sin(uTime * 1.1 + aSeed.x * 40.0)) * 1.6;
          float k = clamp((uResolve - aSeed.y * 0.4) / 0.6, 0.0, 1.0);
          k = k * k * (3.0 - 2.0 * k);
          vec3 p = mix(chaos, aTarget, k);
          p += (1.0 - k) * 0.0;
          vColor = aColor * (0.55 + 0.45 * k);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = max(1.5, aSize * (1.0 - 0.25 * k) * uScale / -mv.z);
          vFade = 1.0 - smoothstep(60.0, 190.0, -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vColor; varying float vFade;
        void main(){
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.15, d) * vFade;
          if (a < 0.01) discard;
          gl_FragColor = vec4(vColor, a);
        }`,
    });
    return { geo: g, mat: m };
  }, []);

  useFrame((state) => {
    const near = S.t > frame.t - 0.75 * DELTA && S.t < frame.t + 0.9 * DELTA;
    root.current.visible = near;
    if (!near) return;
    mat.uniforms.uTime.value = state.clock.elapsedTime;
    // chaos → clean geometry across the chapter; once resolved it stays resolved
    const p = cp(K);
    const e = S.k < K ? Math.max(0, (S.t - (frame.t - 0.75 * DELTA)) / (0.75 * DELTA)) * 0.12 : Math.min(1, Math.max(0, (p - 0.12) / 0.5));
    mat.uniforms.uResolve.value = S.reduced ? (S.k >= K ? 1 : 0) : e;
  });

  return (
    <group ref={root} position={frame.pos} quaternion={frame.quat} visible={false}>
      <points geometry={geo} material={mat} frustumCulled={false} />
    </group>
  );
}
