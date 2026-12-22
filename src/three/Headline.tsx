import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { chapters } from "@/lib/content";
import { CAP, SPACE, buildGlyph } from "./font";
import { chapterFrame, DELTA } from "./path";
import { S } from "./scroll";
import { C } from "./materials";

export const letterMat = new THREE.MeshStandardMaterial({
  color: C.sand,
  roughness: 0.55,
  metalness: 0.04,
});

const LH = 0.9; // line height in em
const D = 22; // distance in front of the camera
const sm = (x: number) => {
  x = Math.min(Math.max(x, 0), 1);
  return x * x * (3 - 2 * x);
};
const cl = (x: number) => Math.min(Math.max(x, 0), 1);

export function Headline({ k }: { k: number }) {
  const def = chapters[k - 1];
  const frame = useMemo(() => chapterFrame(k), [k]);
  const root = useRef<THREE.Group>(null!);
  const inner = useRef<THREE.Group>(null!);
  const meshes = useRef<(THREE.Mesh | null)[]>([]);

  const layout = useMemo(() => {
    const letters: { ch: string; x: number; y: number; w: number }[] = [];
    let maxW = 0;
    def.lines.forEach((line, li) => {
      let x = 0;
      for (const ch of line) {
        if (ch === " ") {
          x += SPACE;
          continue;
        }
        const g = buildGlyph(ch);
        letters.push({ ch, x: x + g.adv / 2, y: -li * LH - CAP / 2, w: g.adv });
        x += g.adv;
      }
      maxW = Math.max(maxW, x);
    });
    return { letters, maxW, height: (def.lines.length - 1) * LH + CAP };
  }, [def]);

  useFrame((state) => {
    const t = S.t;
    const tk = frame.t;
    const inRange = t > tk - 0.5 * DELTA && t < tk + 0.5 * DELTA;
    root.current.visible = inRange;
    if (!inRange) return;

    let arrive = sm((t - (tk - 0.42 * DELTA)) / (0.37 * DELTA));
    if (k === 1) arrive = sm(S.ignite * 1.15 - 0.1);
    const leave = sm((t - (tk + 0.08 * DELTA)) / (0.3 * DELTA));

    // size: em in world units so the headline is a fixed fraction of the viewport width
    const aspect = state.size.width / state.size.height;
    const visH = 2 * D * Math.tan(THREE.MathUtils.degToRad(def.fov) / 2);
    const visW = visH * aspect;
    const em = Math.min((def.emVw / 100) * visW, (0.86 * visW) / layout.maxW);
    const left = -visW / 2 + 0.06 * visW;
    const top = def.yc * visH + (layout.height * em) / 2;
    inner.current.position.set(left, top, -D);
    inner.current.scale.setScalar(em);

    const n = layout.letters.length;
    const stag = 0.55;
    for (let i = 0; i < n; i++) {
      const m = meshes.current[i];
      if (!m) continue;
      const d = (i / n) * stag;
      const pin = sm(cl((arrive - d) / (1 - stag)));
      const pout = sm(cl((leave - d) / (1 - stag)));
      const vis = pin * (1 - pout);
      m.visible = vis > 0.003;
      if (!m.visible) continue;
      const L = layout.letters[i];
      m.scale.setScalar(vis);
      m.position.set(L.x, L.y, (1 - pin) * -9 + pout * 7);
      m.rotation.set((1 - pin) * 1.4 - pout * 0.9, (1 - pin) * 0.7, (1 - pin) * 0.25);
    }
  });

  return (
    <group ref={root} position={frame.pos} quaternion={frame.quat} visible={false}>
      <group ref={inner}>
        {layout.letters.map((L, i) => (
          <mesh
            key={i}
            ref={(el) => {
              meshes.current[i] = el;
            }}
            geometry={buildGlyph(L.ch).geo}
            material={letterMat}
            position={[L.x, L.y, 0]}
            visible={false}
          />
        ))}
      </group>
    </group>
  );
}

