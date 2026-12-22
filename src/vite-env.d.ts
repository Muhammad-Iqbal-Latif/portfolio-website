/// <reference types="vite/client" />

declare module "troika-three-text" {
  export function preloadFont(
    opts: { font?: string; characters?: string | string[]; sdfGlyphSize?: number },
    callback?: () => void,
  ): void;
}
