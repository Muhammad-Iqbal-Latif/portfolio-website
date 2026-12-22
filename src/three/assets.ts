import { preloadFont } from "troika-three-text";
import monoUrl from "@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff?url";
import { buildAllGlyphs } from "./font";
import { arsenal, deepguard } from "@/lib/content";

export const MONO_URL = monoUrl;

let resolveScene: () => void = () => {};
const sceneReady = new Promise<void>((r) => (resolveScene = r));
/** called by the scene once shaders are compiled and the first frame is drawn */
export const markSceneReady = () => resolveScene();

const timeout = <T,>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<void>((r) => setTimeout(r, ms))]);

/**
 * Loader progress is the sum of real work, not a timer:
 *   15  web fonts (Fraunces / JetBrains Mono / Satoshi)
 *   35  extruding every glyph used by the 3D chapter titles
 *   20  SDF atlas generation for the 3D node labels
 *   30  scene mount + shader compilation + first frame
 */
export async function loadAssets(report: (pct: number) => void) {
  const parts = { fonts: 0, glyphs: 0, troika: 0, scene: 0 };
  const W = { fonts: 15, glyphs: 35, troika: 20, scene: 30 };
  const push = () =>
    report(Math.min(100, (Object.keys(parts) as (keyof typeof parts)[]).reduce((a, k) => a + parts[k] * W[k], 0)));

  const fonts = (async () => {
    const list = ['900 1em "Fraunces"', '600 1em "Fraunces"', '500 1em "JetBrains Mono"', '500 1em "Satoshi"'];
    let done = 0;
    await Promise.all(
      list.map((f) =>
        timeout(document.fonts.load(f), 5000).catch(() => {}).then(() => {
          done++;
          parts.fonts = done / list.length;
          push();
        }),
      ),
    );
  })();

  const glyphs = buildAllGlyphs((f) => {
    parts.glyphs = f;
    push();
  });

  const chars = Array.from(new Set([...arsenal.offensive, ...arsenal.defensive, ...arsenal.tools, ...deepguard.nodes, "DeepGuardChess EncryptionLocal GamingPlatformHack The Box0123456789/"].join(""))).join("");
  const troika = timeout(
    new Promise<void>((res) => preloadFont({ font: monoUrl, characters: chars }, () => res())),
    8000,
  ).then(() => {
    parts.troika = 1;
    push();
  });

  await Promise.all([fonts, glyphs, troika]);
  await timeout(sceneReady, 10000);
  parts.scene = 1;
  push();
}
