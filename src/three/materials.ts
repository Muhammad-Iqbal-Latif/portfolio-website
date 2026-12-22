import * as THREE from "three";

export const C = {
  ink: new THREE.Color("#060D14"),
  navy: new THREE.Color("#0A1A2B"),
  sand: new THREE.Color("#F4EBDA"),
  tangerine: new THREE.Color("#F3681E"),
  teal: new THREE.Color("#5B8A99"),
};
export const hdr = (c: THREE.Color, k: number) => c.clone().multiplyScalar(k);

/** pixels per world unit at distance 1 — updated by the camera rig each frame */
export const uPointScale = { value: 900 };
/** 0 = dark world, 1 = sand world; read by materials that must invert */
export const uSand = { value: 0 };

interface PtsOpts {
  additive?: boolean;
  /** colour multiplier (>1 feeds bloom) */
  boost?: number;
}
export function pointsMaterial({ additive = true, boost = 1 }: PtsOpts = {}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { uScale: uPointScale, uBoost: { value: boost }, uInvert: { value: 0 }, uInk: { value: C.ink } },
    vertexShader: /* glsl */ `
      attribute vec3 aColor; attribute float aSize;
      uniform float uScale;
      varying vec3 vColor; varying float vFade;
      void main(){
        vColor = aColor;
        vec4 mvPosition = modelViewMatrix * vec4(position,1.0);
        gl_PointSize = max(1.5, aSize * uScale / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
        vFade = 1.0 - smoothstep(50.0, 190.0, -mvPosition.z);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uBoost; uniform float uInvert; uniform vec3 uInk;
      varying vec3 vColor; varying float vFade;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.15, d) * vFade;
        if (a < 0.01) discard;
        vec3 c = mix(vColor * uBoost, uInk, uInvert);
        gl_FragColor = vec4(c, a);
      }`,
  });
}

export function bgFor(chapterIdx: number) {
  // chapter backgrounds: Ink Void / Navy alternate, Record is Sand
  const map = [C.ink, C.navy, C.ink, C.navy, C.ink, C.navy, C.sand, C.ink];
  return map[Math.min(Math.max(chapterIdx, 0), 7)];
}
