import type Lenis from "lenis";

export const smooth: { lenis: Lenis | null } = { lenis: null };

export function goTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (smooth.lenis) smooth.lenis.scrollTo(el, { duration: 2.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else el.scrollIntoView({ behavior: "auto" });
}
