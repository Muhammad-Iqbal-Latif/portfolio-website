import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom, ChromaticAberration, Vignette } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import * as THREE from "three";
import gsap from "gsap";
import { chapters } from "@/lib/content";
import { useStore, isMobileSafari } from "@/lib/store";
import { Serpent } from "./Serpent";
import { Headline } from "./Headline";
import { CameraRig } from "./CameraRig";
import { Perimeter } from "./Grid";
import { Breach } from "./Breach";
import { DependencyGraph } from "./Graph";
import { ParticleStorm } from "./Storm";
import { SkillCluster } from "./Cluster";
import { RecordRings } from "./Timeline";
import { Dust } from "./Dust";
import { S } from "./scroll";
import { markSceneReady } from "./assets";

/** frameloop="demand": we invalidate from GSAP's ticker, and only while the canvas is actually on screen. */
function Driver() {
  const invalidate = useThree((s) => s.invalidate);
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    let visible = true;
    const tick = () => {
      if (visible && !document.hidden) invalidate();
    };
    gsap.ticker.add(tick);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0 });
    io.observe(gl.domElement);
    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
    };
  }, [invalidate, gl]);
  return null;
}

/** Compiles every shader up-front, then tells the loader the scene is real. */
function Ready() {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // make every environment visible once so its programs compile before the reveal
        const hidden: THREE.Object3D[] = [];
        scene.traverse((o) => {
          if (!o.visible && o.type === "Group") {
            hidden.push(o);
            o.visible = true;
          }
        });
        await (gl as any).compileAsync?.(scene, camera);
        hidden.forEach((o) => (o.visible = false));
      } catch {
        /* non-fatal */
      }
      if (!cancelled) requestAnimationFrame(() => requestAnimationFrame(markSceneReady));
    })();
    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera]);
  return null;
}

/** Sustained-fps watchdog: drop resolution first, then hand over to the lightweight 2D layout. */
function Watchdog({ setDpr }: { setDpr: (n: number) => void }) {
  const acc = useRef({ n: 0, t: 0, strikes: 0, wait: 0 });
  const forced = typeof location !== "undefined" && new URLSearchParams(location.search).has("force3d");
  useFrame((_, dt) => {
    if (forced) return;
    const a = acc.current;
    if (!useStore.getState().ready || dt > 0.5) return;
    a.wait += dt;
    if (a.wait < 3.5) return;
    a.t += dt;
    a.n++;
    if (a.t >= 2.5) {
      const fps = a.n / a.t;
      a.n = 0;
      a.t = 0;
      if (fps < 28) {
        a.strikes++;
        if (a.strikes === 1) setDpr(1);
        else if (a.strikes >= 3) useStore.getState().setMode("lite");
      } else a.strikes = Math.max(0, a.strikes - 1);
    }
  });
  return null;
}

function Effects() {
  const ca = useRef<any>(null);
  const vig = useRef<any>(null);
  const offset = useRef(new THREE.Vector2(0, 0));
  useFrame(() => {
    const v = S.vel * 0.0016;
    offset.current.set(v, v);
    if (vig.current) vig.current.darkness = 0.62 - 0.4 * S.bg;
  });
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom intensity={0.95} luminanceThreshold={1} luminanceSmoothing={0.15} mipmapBlur radius={0.75} />
      <ChromaticAberration ref={ca} offset={offset.current} radialModulation={false} modulationOffset={0} blendFunction={BlendFunction.NORMAL} />
      <Vignette ref={vig} eskil={false} offset={0.3} darkness={0.6} />
    </EffectComposer>
  );
}

export default function Experience() {
  const mobile = typeof window !== "undefined" && window.matchMedia("(max-width: 800px)").matches;
  const [dpr, setDpr] = useState(mobile || isMobileSafari() ? 1 : Math.min(window.devicePixelRatio, 1.5));
  return (
    <Canvas
      frameloop="demand"
      dpr={dpr}
      flat
      camera={{ fov: 58, near: 0.1, far: 420, position: [0, 0, 0] }}
      gl={{ antialias: false, alpha: false, stencil: false, powerPreference: "high-performance" }}
      aria-hidden
    >
      <Driver />
      <Watchdog setDpr={setDpr} />
      <CameraRig />
      <Suspense fallback={null}>
        <Dust />
        <Perimeter />
        <Breach />
        <DependencyGraph />
        <ParticleStorm />
        <SkillCluster />
        <RecordRings />
        <Serpent />
        {chapters.map((_, i) => (
          <Headline key={i} k={i + 1} />
        ))}
        <Ready />
      </Suspense>
      <Effects />
    </Canvas>
  );
}
