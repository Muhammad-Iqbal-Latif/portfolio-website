import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { C, hdr, pointsMaterial } from "./materials";
import { S } from "./scroll";
import { serpentCurve } from "./path";

const N = 1500;

/** Ambient depth cue: sparse motes distributed along the whole route — gives parallax, carries no meaning. */
export function Dust() {
  const { geo, mat } = useMemo(() => {
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const size = new Float32Array(N);
    const teal = hdr(C.teal, 1.1);
    const sand = hdr(C.sand, 0.7);
    for (let i = 0; i < N; i++) {
      const z = 50 - Math.random() * 640;
      const c = serpentCurve.getPoint(Math.min(1, Math.max(0, (40 - z) / 625)));
      const a = Math.random() * 6.283;
      const r = 6 + Math.pow(Math.random(), 0.6) * 46;
      pos.set([c.x + Math.cos(a) * r * 1.4, c.y + Math.sin(a) * r * 0.8, z], i * 3);
      const k = Math.random() < 0.8 ? teal : sand;
      col.set([k.r, k.g, k.b], i * 3);
      size[i] = 0.08 + Math.random() * 0.16;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    return { geo: g, mat: pointsMaterial({ additive: false, boost: 0.8 }) };
  }, []);

  useFrame(() => {
    // in the Sand world the motes go Ink
    mat.uniforms.uInvert.value = S.bg;
  });

  return <points geometry={geo} material={mat} frustumCulled={false} />;
}
