import { create } from "zustand";

export type Mode = "3d" | "lite";

interface AppState {
  mode: Mode;
  reduced: boolean;
  /** 0-100, tied to real asset preparation (fonts, glyph geometry, shader compile) */
  progress: number;
  ready: boolean;
  /** 1-based active chapter (for nav + theming) */
  active: number;
  setMode: (m: Mode) => void;
  setProgress: (p: number) => void;
  setReady: () => void;
  setActive: (n: number) => void;
}

export function detectInitial(): { mode: Mode; reduced: boolean } {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let mode: Mode = "3d";
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    if (!gl) mode = "lite";
    else {
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      const r = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "";
      // software rasterisers cannot sustain this scene
      if (/swiftshader|llvmpipe|software/i.test(r) && !new URLSearchParams(location.search).has("force3d"))
        mode = "lite";
    }
  } catch {
    mode = "lite";
  }
  const nav = navigator as Navigator & { deviceMemory?: number };
  const force = new URLSearchParams(location.search).has("force3d");
  const lowEnd = (nav.deviceMemory && nav.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
  if (!force && lowEnd) mode = "lite";
  if (new URLSearchParams(location.search).has("lite")) mode = "lite";
  return { mode, reduced };
}

const init = detectInitial();

export const useStore = create<AppState>((set) => ({
  mode: init.mode,
  reduced: init.reduced,
  progress: 0,
  ready: init.mode === "lite",
  active: 1,
  setMode: (mode) => set({ mode, ready: mode === "lite" ? true : false }),
  setProgress: (progress) => set({ progress }),
  setReady: () => set({ ready: true, progress: 100 }),
  setActive: (active) => set((s) => (s.active === active ? s : { active })),
}));

export const isMobileSafari = () =>
  /iP(hone|ad|od)/.test(navigator.userAgent) && /WebKit/.test(navigator.userAgent) && !/CriOS|FxiOS/.test(navigator.userAgent);
