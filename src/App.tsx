import { Suspense, lazy, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useStore } from "@/lib/store";
import { chapters } from "@/lib/content";
import { loadAssets } from "@/three/assets";
import { S, measure } from "@/three/scroll";
import { master } from "@/three/master";
import { smooth } from "@/lib/scrollTo";
import { Loader } from "@/components/Loader";
import { Nav } from "@/components/Nav";
import { Cursor } from "@/components/Cursor";
import { Hero, Profile, Experience, DeepGuard, Builds, Arsenal, Record, Contact } from "@/components/Chapters";

gsap.registerPlugin(ScrollTrigger);
const Scene = lazy(() => import("@/three/Experience"));

export default function App() {
  const mode = useStore((s) => s.mode);
  const reduced = useStore((s) => s.reduced);
  const ready = useStore((s) => s.ready);

  // document-level mode flags (CSS keys off these)
  useEffect(() => {
    document.documentElement.dataset.mode = mode;
    document.documentElement.dataset.motion = reduced ? "reduced" : "full";
    S.reduced = reduced;
  }, [mode, reduced]);

  // real asset preparation → loader progress → ignition
  useEffect(() => {
    if (mode !== "3d") return;
    let live = true;
    loadAssets((p) => live && useStore.getState().setProgress(p)).then(() => live && useStore.getState().setReady());
    return () => {
      live = false;
    };
  }, [mode]);

  // scroll lock while loading
  useEffect(() => {
    if (mode === "3d" && !ready) {
      document.documentElement.style.overflow = "hidden";
      smooth.lenis?.stop();
    } else {
      document.documentElement.style.overflow = "";
      smooth.lenis?.start();
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }
  }, [mode, ready]);

  // Lenis ⇄ GSAP ticker ⇄ ScrollTrigger master timeline
  useEffect(() => {
    let lenis: Lenis | null = null;
    let tick: ((t: number) => void) | null = null;
    if (!reduced) {
      lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
      smooth.lenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      tick = (t) => lenis!.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      if (mode === "3d" && !useStore.getState().ready) lenis.stop();
    }

    let tl: gsap.core.Timeline | null = null;
    let io: IntersectionObserver | null = null;
    if (mode === "3d") {
      measure();
      master.scroll = window.scrollY;
      ScrollTrigger.addEventListener("refresh", measure);
      tl = gsap.timeline({
        scrollTrigger: {
          trigger: document.documentElement,
          start: 0,
          end: "max",
          scrub: reduced ? true : 0.9,
          invalidateOnRefresh: true,
        },
      });
      tl.fromTo(master, { scroll: 0 }, { scroll: () => ScrollTrigger.maxScroll(window), ease: "none", duration: 1 });
    } else {
      // lite layout: track the active chapter with IntersectionObserver
      io = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (e.isIntersecting) useStore.getState().setActive(chapters.findIndex((c) => c.id === e.target.id) + 1);
          }),
        { rootMargin: "-45% 0px -50% 0px" },
      );
      chapters.forEach((c) => {
        const el = document.getElementById(c.id);
        if (el) io!.observe(el);
      });
    }
    const onResize = () => {
      measure();
      ScrollTrigger.refresh();
    };
    window.addEventListener("load", onResize);
    return () => {
      window.removeEventListener("load", onResize);
      ScrollTrigger.removeEventListener("refresh", measure);
      tl?.scrollTrigger?.kill();
      tl?.kill();
      io?.disconnect();
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      smooth.lenis = null;
    };
  }, [mode, reduced]);

  return (
    <>
      <a href="#hero" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:bg-tangerine focus:p-3 focus:text-ink">
        Skip to content
      </a>
      {mode === "3d" && (
        <div className="stage" aria-hidden>
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        </div>
      )}
      <Nav />
      <main className="content" style={{ opacity: mode === "3d" && !ready ? 0 : 1, transition: "opacity 1.4s ease 0.3s" }}>
        <Hero />
        <Profile />
        <Experience />
        <DeepGuard />
        <Builds />
        <Arsenal />
        <Record />
        <Contact />
      </main>
      {mode === "3d" && <Loader />}
      <Cursor />
      <div className="grain" aria-hidden />
    </>
  );
}
