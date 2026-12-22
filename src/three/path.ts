import * as THREE from "three";
import { chapters } from "@/lib/content";

/**
 * One continuous world. The serpent and the camera both run along -Z.
 * Chapter k (1-based) anchors at z = -(k-1) * 70.
 */
export const CH_SPACING = 70;
export const chapterZ = (k: number) => -(k - 1) * CH_SPACING;
export const N_CH = chapters.length;

const sx = (z: number) => 5 * Math.sin(z * 0.045);
const sy = (z: number) => 2.5 * Math.sin(z * 0.07 + 1);

// ── serpent spline ─────────────────────────────────────────────────────────
const sPts: THREE.Vector3[] = [];
for (let i = 0; i <= 15; i++) {
  const z = 40 - 35 * i;
  sPts.push(new THREE.Vector3(sx(z), sy(z), z));
}
const R = 9;
const hz0 = -510;
export const coilCenter = new THREE.Vector3(sx(hz0) - R, sy(hz0), 0);
for (let i = 0; i < 10; i++) {
  const th = (i * Math.PI * 2) / 5;
  sPts.push(new THREE.Vector3(coilCenter.x + R * Math.cos(th), coilCenter.y + R * Math.sin(th) * 0.9, hz0 - i * 8));
}
export const serpentCurve = new THREE.CatmullRomCurve3(sPts, false, "centripetal");
// make the tube use parameter-uniform sampling so u is the same value everywhere
(serpentCurve as any).getPointAt = (u: number, t?: THREE.Vector3) => serpentCurve.getPoint(u, t);
(serpentCurve as any).getTangentAt = (u: number, t?: THREE.Vector3) => serpentCurve.getTangent(u, t);

// LUT: z → u (z is monotonic along the serpent)
const LUT_N = 4000;
const lutZ = new Float32Array(LUT_N + 1);
export const lutP = new Float32Array((LUT_N + 1) * 3);
{
  const v = new THREE.Vector3();
  for (let i = 0; i <= LUT_N; i++) {
    serpentCurve.getPoint(i / LUT_N, v);
    lutZ[i] = v.z;
    lutP[i * 3] = v.x;
    lutP[i * 3 + 1] = v.y;
    lutP[i * 3 + 2] = v.z;
  }
}
export function uFromZ(z: number) {
  if (z >= lutZ[0]) return 0;
  if (z <= lutZ[LUT_N]) return 1;
  let lo = 0,
    hi = LUT_N;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (lutZ[m] > z) lo = m;
    else hi = m;
  }
  const f = (lutZ[lo] - z) / (lutZ[lo] - lutZ[hi]);
  return (lo + f) / LUT_N;
}
export function lutAt(u: number, out: THREE.Vector3) {
  const x = Math.min(Math.max(u, 0), 1) * LUT_N;
  const i = Math.min(Math.floor(x), LUT_N - 1);
  const f = x - i;
  const a = i * 3,
    b = a + 3;
  out.set(
    lutP[a] + (lutP[b] - lutP[a]) * f,
    lutP[a + 1] + (lutP[b + 1] - lutP[a + 1]) * f,
    lutP[a + 2] + (lutP[b + 2] - lutP[a + 2]) * f,
  );
  return out;
}

// ── camera spline ──────────────────────────────────────────────────────────
// [lateral, vertical] offset from the serpent per chapter anchor
const offs: [number, number][] = [
  [-3.2, 2.0],
  [3.4, 1.2],
  [0.4, 1.6],
  [-3.8, 1.8],
  [0.2, 1.0],
  [3.0, 1.6],
  [-3.0, 2.0],
  [0.0, 0.6],
];
const cPts: THREE.Vector3[] = [];
for (let j = 0; j <= 14; j++) {
  const k = Math.floor(j / 2) + 1;
  const odd = j % 2 === 1;
  const z = chapterZ(k) - (odd ? CH_SPACING / 2 : 0);
  let [ox, oy] = offs[k - 1];
  if (odd) {
    const [nx, ny] = offs[Math.min(k, N_CH - 1)];
    ox = (ox + nx) / 2 + (k % 2 ? 2.5 : -2.5);
    oy = (oy + ny) / 2 + 1.4;
  }
  cPts.push(new THREE.Vector3(sx(z) + ox, sy(z) + oy, z));
}
cPts.push(new THREE.Vector3(coilCenter.x, coilCenter.y, -545));
export const cameraCurve = new THREE.CatmullRomCurve3(cPts, false, "centripetal");
export const CAM_PTS = cPts.length; // 16
export const tChapter = (k: number) => (2 * (k - 1)) / (CAM_PTS - 1);
export const DELTA = 2 / (CAM_PTS - 1);

// fov per camera control point (easing per chapter, dolly-zoom bump between)
const fovPts = chapters.map((c) => c.fov);
export function fovAt(t: number) {
  const x = Math.min(Math.max(t, 0), 1) * (CAM_PTS - 1);
  const j = Math.floor(x);
  const f = x - j;
  const val = (idx: number) => {
    if (idx >= CAM_PTS - 1) return fovPts[N_CH - 1];
    if (idx % 2 === 0) return fovPts[idx / 2];
    const a = fovPts[(idx - 1) / 2];
    const b = fovPts[(idx + 1) / 2];
    return Math.max(a, b) + 14; // mid-travel zoom-out: speed feel
  };
  const e = f * f * (3 - 2 * f);
  return val(j) + (val(Math.min(j + 1, CAM_PTS - 1)) - val(j)) * e;
}

const _a = new THREE.Vector3();
export function camPos(t: number, out = new THREE.Vector3()) {
  return cameraCurve.getPoint(Math.min(Math.max(t, 0), 1), out);
}
export function lookTarget(t: number, out = new THREE.Vector3()) {
  camPos(t, _a);
  const u = uFromZ(_a.z - 40);
  return serpentCurve.getPoint(u, out);
}

export interface Frame {
  pos: THREE.Vector3;
  quat: THREE.Quaternion;
  t: number;
}
const frames: Frame[] = [];
export function chapterFrame(k: number): Frame {
  if (frames[k]) return frames[k];
  const t = tChapter(k);
  const pos = camPos(t);
  const target = lookTarget(t);
  const m = new THREE.Matrix4().lookAt(pos, target, new THREE.Vector3(0, 1, 0));
  const quat = new THREE.Quaternion().setFromRotationMatrix(m);
  return (frames[k] = { pos, quat, t });
}

// ── scroll → camera t ──────────────────────────────────────────────────────
export const DRIFT = 0.04;
const sm = (x: number) => {
  x = Math.min(Math.max(x, 0), 1);
  return x * x * (3 - 2 * x);
};
export function chapterT(k: number, s: number, ts: number) {
  const t0 = tChapter(k);
  if (k === N_CH) return t0 + (1 - t0) * sm(s);
  const d = DELTA;
  let e: number;
  if (s < ts) e = DRIFT * (s / ts);
  else e = DRIFT + (1 - DRIFT) * sm((s - ts) / (1 - ts));
  return t0 + d * e;
}
