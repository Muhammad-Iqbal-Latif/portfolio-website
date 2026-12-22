import { chapters } from "@/lib/content";
import { N_CH, chapterT, tChapter } from "./path";

/** Shared, mutable scroll/camera state read by every scene component each frame (no React re-renders). */
export const S = {
  scroll: 0, // smoothed by the GSAP master timeline
  k: 1, // 1-based current chapter
  s: 0, // 0-1 through the chapter's full scroll length
  dom: 0, // 0-1 through the chapter's pinned (sticky) range
  t: 0, // camera spline parameter
  vel: 0, // camera speed (for chromatic aberration)
  reduced: false,
  tops: [] as number[],
  heights: [] as number[],
  vh: 800,
  total: 1,
  ignite: 0, // loader → serpent ignition 0-1
  bg: 0, // 0 dark … 1 sand world
};

export function measure() {
  S.vh = window.innerHeight;
  S.tops = [];
  S.heights = [];
  chapters.forEach((c) => {
    const el = document.getElementById(c.id);
    if (!el) return;
    const r = el.getBoundingClientRect();
    S.tops.push(r.top + window.scrollY);
    S.heights.push(r.height);
  });
}

/** chapter progress helper: 0 before, 1 after, live while inside */
export function cp(k: number) {
  if (S.k < k) return 0;
  if (S.k > k) return 1;
  return S.dom;
}

const clamp = (x: number) => Math.min(Math.max(x, 0), 1);

export function update(scroll: number, reduced: boolean) {
  if (!S.tops.length) return;
  S.scroll = scroll;
  const probe = reduced ? scroll + S.vh * 0.5 : scroll;
  let k = 1;
  for (let i = 0; i < N_CH; i++) if (probe >= S.tops[i] - 0.5) k = i + 1;
  S.k = k;
  const top = S.tops[k - 1];
  const h = S.heights[k - 1];
  S.s = clamp((scroll - top) / h);
  S.dom = clamp((scroll - top) / Math.max(1, h - S.vh));
  if (reduced) {
    S.t = tChapter(k);
    return;
  }
  const se = 1 - S.vh / h;
  const ts = Math.max(0.3, se - 0.03);
  S.t = chapterT(k, S.s, ts);
}
