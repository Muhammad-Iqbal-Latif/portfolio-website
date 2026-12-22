import * as THREE from "three";
import { Font } from "three/examples/jsm/loaders/FontLoader.js";
import data from "./data/fraunces.typeface.json";
import { chapters } from "@/lib/content";

export const font = new Font(data as any);
const RES = (data as any).resolution as number; // 2000
export const CAP = 0.7; // cap height in em
const TRACK = -0.012;

export interface Glyph {
  geo: THREE.BufferGeometry;
  adv: number;
}
export const glyphs = new Map<string, Glyph>();

export const neededChars = Array.from(new Set(chapters.flatMap((c) => c.lines.join("").split("")).filter((c) => c !== " ")));

export function advance(ch: string) {
  const g = (data as any).glyphs[ch];
  return (g ? g.ha : 1000) / RES + TRACK;
}

export function buildGlyph(ch: string) {
  if (glyphs.has(ch)) return glyphs.get(ch)!;
  const shapes = font.generateShapes(ch, 1);
  const geo = new THREE.ExtrudeGeometry(shapes, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
    curveSegments: 6,
  });
  const adv = advance(ch);
  // centre pivot so per-letter rotation/scale happens around the letter's own middle
  geo.translate(-adv / 2, -CAP / 2, -0.07);
  const g = { geo, adv };
  glyphs.set(ch, g);
  return g;
}

/** Real work, reported honestly to the loader: extrude every glyph used by a chapter title. */
export async function buildAllGlyphs(onProgress: (f: number) => void) {
  const per = 3;
  for (let i = 0; i < neededChars.length; i += per) {
    for (let j = i; j < Math.min(i + per, neededChars.length); j++) buildGlyph(neededChars[j]);
    onProgress(Math.min(1, (i + per) / neededChars.length));
    await new Promise((r) => requestAnimationFrame(() => r(null)));
  }
  onProgress(1);
}

export function lineWidthEm(line: string) {
  let w = 0;
  for (const ch of line) w += ch === " " ? 0.26 : advance(ch);
  return w;
}
export const SPACE = 0.26;
