import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useStore } from "@/lib/store";

/** Chapter 0. Percentage is real asset/scene preparation progress. When it completes the serpent ignites behind it. */
export function Loader() {
  const progress = useStore((s) => s.progress);
  const ready = useStore((s) => s.ready);
  const [gone, setGone] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const o = { v: shown };
    const tw = gsap.to(o, { v: progress, duration: 0.5, ease: "power1.out", onUpdate: () => setShown(Math.round(o.v)) });
    return () => void tw.kill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress]);

  useEffect(() => {
    if (!ready || !root.current) return;
    const tw = gsap.to(root.current, { autoAlpha: 0, duration: 1.1, delay: 0.25, ease: "power2.inOut", onComplete: () => setGone(true) });
    return () => void tw.kill();
  }, [ready]);

  if (gone) return null;
  return (
    <div
      ref={root}
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[80] flex flex-col justify-between bg-ink px-[6vw] py-8 text-sand"
    >
      <p className="mono text-teal">The Blue Serpent</p>
      <div>
        <p className="display text-[clamp(5rem,16vw,15rem)] tabular-nums" style={{ letterSpacing: "-0.05em" }}>
          {String(shown).padStart(3, "0")}
        </p>
        <div className="mt-6 h-px w-full bg-teal/40" aria-hidden>
          <div className="h-[3px] -translate-y-px bg-tangerine" style={{ width: `${shown}%` }} />
        </div>
        <p className="mono mt-3 flex justify-between text-teal">
          <span>Fonts · glyph geometry · labels · shaders</span>
          <span>{ready ? "Ignition" : "Loading"}</span>
        </p>
      </div>
    </div>
  );
}
