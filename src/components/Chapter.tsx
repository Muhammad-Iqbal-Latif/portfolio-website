import { ReactNode, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { chapters } from "@/lib/content";
import { useStore } from "@/lib/store";

gsap.registerPlugin(ScrollTrigger);

export const stepIndex = (p: number, n: number) => Math.min(n - 1, Math.max(0, Math.floor(Math.min(0.999, Math.max(0, (p - 0.06) / 0.86)) * n)));

interface Props {
  id: string;
  num: string;
  eyebrow: string;
  /** accessible chapter heading (visible only in the lite layout; the 3D scene renders the real headline) */
  title: string;
  steps?: number;
  /** hero skips the scroll-in (it is already on screen) */
  intro?: boolean;
  /** last chapter keeps its content on screen */
  outro?: boolean;
  children: ReactNode | ((step: number) => ReactNode);
}

/**
 * Each chapter is a tall section with a pinned (sticky) viewport. A scrubbed GSAP timeline reveals its copy as the camera
 * arrives and clears it before the camera flies on — all copy stays in the DOM, readable without WebGL.
 */
export function Chapter({ id, num, eyebrow, title, steps = 0, intro = true, outro = true, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const mode = useStore((s) => s.mode);
  const reduced = useStore((s) => s.reduced);
  const def = chapters.find((c) => c.id === id)!;
  const full = mode === "3d" && !reduced;

  useLayoutEffect(() => {
    if (!full) return;
    const el = ref.current!;
    const ctx = gsap.context(() => {
      const items = el.querySelectorAll("[data-reveal]");
      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
          onUpdate: (self) => {
            if (steps) setStep(stepIndex(self.progress, steps));
          },
        },
      });
      if (intro) {
        gsap.set(body.current, { autoAlpha: 0 });
        tl.fromTo(body.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 });
        if (items.length) tl.fromTo(items, { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.16 }, "<");
      }
      tl.to({}, { duration: 7 });
      if (outro) tl.to(body.current, { autoAlpha: 0, y: -40, duration: 0.8, ease: "power2.in" });
      else tl.to({}, { duration: 0.8 });
      tl.duration(1);
    }, el);
    return () => ctx.revert();
  }, [full, steps, intro, outro]);

  return (
    <section
      id={id}
      ref={ref}
      data-chapter={def.id}
      aria-labelledby={`${id}-title`}
      className={`chapter ${def.theme === "sand" ? "theme-sand" : ""}`}
      style={{ ["--h" as any]: `${def.vh}vh`, color: def.theme === "sand" ? "var(--ink)" : undefined }}
    >
      <div className="chapter-sticky">
        <div className="scrim" aria-hidden />
        {id === "hero" ? (
          <h1 id={`${id}-title`} className="chapter-title display uppercase">
            {title}
          </h1>
        ) : (
          <h2 id={`${id}-title`} className="chapter-title display uppercase">
            {title}
          </h2>
        )}
        <div ref={body} className="chapter-body">
          <p className="mono mb-5 flex items-center gap-3" style={{ color: def.theme === "sand" ? "var(--ink)" : "var(--teal)" }}>
            <span style={{ color: def.theme === "sand" ? "var(--ink)" : "var(--tangerine)" }} className="font-medium">
              {num}
            </span>
            <span aria-hidden className="inline-block h-px w-10" style={{ background: def.theme === "sand" ? "var(--ink)" : "var(--teal)" }} />
            {eyebrow}
          </p>
          {typeof children === "function" ? children(step) : children}
        </div>
      </div>
    </section>
  );
}
