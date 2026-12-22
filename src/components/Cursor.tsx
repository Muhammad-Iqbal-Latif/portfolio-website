import { useEffect, useRef } from "react";
import gsap from "gsap";

/** Small tangerine ring; fills on hover over interactive elements. Fine pointers only. */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const el = ring.current!;
    document.documentElement.classList.add("has-cursor");
    const x = gsap.quickTo(el, "x", { duration: 0.22, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.22, ease: "power3" });
    const move = (e: PointerEvent) => {
      el.style.opacity = "1";
      x(e.clientX);
      y(e.clientY);
      const hot = (e.target as HTMLElement)?.closest?.("a, button, [data-hover]");
      el.dataset.hover = hot ? "true" : "false";
    };
    const leave = () => (el.style.opacity = "0");
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);
  return <div ref={ring} className="cursor-ring" style={{ opacity: 0 }} aria-hidden />;
}
