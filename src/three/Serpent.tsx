import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { C, hdr, pointsMaterial } from "./materials";
import { lutAt, serpentCurve, uFromZ, camPos } from "./path";
import { S } from "./scroll";

const tubeGeo = new THREE.TubeGeometry(serpentCurve, 1800, 0.4, 10, false);

function makeSerpentMaterial() {
  return new THREE.ShaderMaterial({
    fog: true,
    side: THREE.DoubleSide,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uTime: { value: 0 },
        uHead: { value: 0 },
        uBright: { value: 0 },
        uNavy: { value: C.navy },
        uTeal: { value: C.teal },
        uTang: { value: C.tangerine },
      },
    ]),
    vertexShader: /* glsl */ `
      uniform float uTime; uniform float uHead;
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      #include <fog_pars_vertex>
      void main(){
        vUv = uv;
        float u = uv.x;
        float tail = smoothstep(0.0, 0.05, u);
        float neck = 1.0 - 0.2 * smoothstep(uHead - 0.05, uHead - 0.004, u);
        float ripple = 1.0 + 0.09 * sin(u * 1100.0 - uTime * 2.2);
        float f = mix(0.1, 1.0, tail) * neck * ripple;
        vec3 p = position + normal * 0.4 * (f - 1.0);
        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = -mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uHead; uniform float uBright;
      uniform vec3 uNavy; uniform vec3 uTeal; uniform vec3 uTang;
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      #include <fog_pars_fragment>
      void main(){
        if (vUv.x > uHead) discard;
        vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
        vec3 V = normalize(vV);
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float fres = pow(1.0 - ndv, 2.2);
        vec3 L = normalize(vec3(-0.35, 0.8, 0.5));
        float diff = clamp(dot(N, L) * 0.5 + 0.5, 0.0, 1.0);
        // scale lattice
        vec2 g = vec2(vUv.x * 2600.0, vUv.y * 14.0);
        g.y += 0.5 * mod(floor(g.x), 2.0);
        vec2 cell = fract(g) - 0.5;
        float edge = smoothstep(0.28, 0.52, length(cell));
        vec3 col = uNavy * (0.7 + 2.2 * diff) * (1.0 - 0.6 * edge);
        col += uTeal * fres * (0.35 + 0.65 * diff) * 0.95;
        // traffic: packets of light flowing toward the head
        float ph = fract(vUv.x * 70.0 - uTime * 0.4);
        float pulse = smoothstep(0.0, 0.02, ph) * (1.0 - smoothstep(0.02, 0.5, ph));
        col += uTang * pow(pulse, 1.6) * (0.55 + fres * 1.6) * 2.4;
        // heat at the head
        float heat = smoothstep(uHead - 0.035, uHead, vUv.x);
        col = mix(col, uTang * 2.4, heat * 0.8);
        col *= 0.15 + 0.85 * uBright;
        gl_FragColor = vec4(col, 1.0);
        #include <fog_fragment>
      }`,
  });
}

const N_FLOW = 760;
const _p = new THREE.Vector3();
const _q = new THREE.Vector3();
const _tan = new THREE.Vector3();
const _n1 = new THREE.Vector3();
const _n2 = new THREE.Vector3();

export function Serpent() {
  const mat = useMemo(makeSerpentMaterial, []);
  const head = useRef<THREE.Group>(null!);
  const flow = useRef<THREE.Points>(null!);

  const flowGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N_FLOW * 3), 3));
    const col = new Float32Array(N_FLOW * 3);
    const size = new Float32Array(N_FLOW);
    const ph = new Float32Array(N_FLOW * 4); // phase, speed, angle, radius
    const tang = hdr(C.tangerine, 2.6);
    const teal = hdr(C.teal, 1.6);
    for (let i = 0; i < N_FLOW; i++) {
      const c = Math.random() < 0.72 ? tang : teal;
      col.set([c.r, c.g, c.b], i * 3);
      size[i] = 0.1 + Math.random() * 0.16;
      ph.set([Math.random(), 0.5 + Math.random() * 1.3, Math.random() * 6.283, 0.55 + Math.random() * 1.1], i * 4);
    }
    g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    g.setAttribute("aPh", new THREE.BufferAttribute(ph, 4));
    return g;
  }, []);
  const flowMat = useMemo(() => pointsMaterial({ boost: 1 }), []);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    // ignition: the serpent draws itself from the camera forward once assets are in
    const ig = S.ignite;
    const e = ig * ig * (3 - 2 * ig);
    camPos(S.t, _p);
    const uCam = uFromZ(_p.z);
    const uAhead = uFromZ(_p.z - 62);
    const uHead = uCam + (uAhead - uCam) * e;
    mat.uniforms.uTime.value = time;
    mat.uniforms.uHead.value = uHead;
    mat.uniforms.uBright.value = 0.25 + 0.75 * e;

    // head
    serpentCurve.getPoint(uHead, _p);
    serpentCurve.getTangent(uHead, _tan);
    head.current.position.copy(_p);
    head.current.quaternion.setFromUnitVectors(_q.set(0, 0, -1), _tan);
    head.current.visible = ig > 0.01;

    // particles carried along the body
    const pos = flowGeo.attributes.position as THREE.BufferAttribute;
    const ph = flowGeo.attributes.aPh as THREE.BufferAttribute;
    const span = Math.max(0.0001, uHead - uCam + 0.1);
    for (let i = 0; i < N_FLOW; i++) {
      const phase = ph.getX(i);
      const sp = ph.getY(i);
      const a = ph.getZ(i) + time * 0.6 * sp;
      const r = ph.getW(i);
      const f = (phase + time * 0.035 * sp) % 1;
      const uu = Math.min(uHead, Math.max(0, uHead - span + f * span));
      lutAt(uu, _p);
      lutAt(uu + 0.003, _q);
      _tan.subVectors(_q, _p).normalize();
      _n1.set(0, 1, 0).cross(_tan).normalize();
      _n2.crossVectors(_tan, _n1);
      const ca = Math.cos(a) * r,
        sa = Math.sin(a) * r;
      pos.setXYZ(i, _p.x + _n1.x * ca + _n2.x * sa, _p.y + _n1.y * ca + _n2.y * sa, _p.z + _n1.z * ca + _n2.z * sa);
    }
    pos.needsUpdate = true;
    flowMat.visible = ig > 0.05;
  }, -5);

  return (
    <>
      <mesh geometry={tubeGeo} material={mat} frustumCulled={false} />
      <points ref={flow} geometry={flowGeo} material={flowMat} frustumCulled={false} />
      <group ref={head}>
        <mesh scale={[1, 0.78, 1.7]}>
          <sphereGeometry args={[0.62, 24, 18]} />
          <meshStandardMaterial color={C.navy} roughness={0.35} metalness={0.4} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0.3 * s, 0.2, -0.78]}>
            <sphereGeometry args={[0.1, 10, 8]} />
            <meshBasicMaterial color={hdr(C.tangerine, 4)} toneMapped={false} />
          </mesh>
        ))}
        <pointLight color={C.tangerine} intensity={140} distance={46} decay={2} position={[0, 0.5, -1.5]} />
      </group>
    </>
  );
}
