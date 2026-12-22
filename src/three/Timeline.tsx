import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { C, hdr } from "./materials";
import { chapterFrame, DELTA, serpentCurve, uFromZ } from "./path";
import { S, cp } from "./scroll";
import { record } from "@/lib/content";

const K = 7;
const N = record.length;
const tang = hdr(C.tangerine, 2.4);

export const recordIndex = () => Math.min(N - 1, Math.floor(Math.min(0.999, Math.max(0, (cp(K) - 0.04) / 0.9)) * N));

/** Six rings threaded on the serpent — one per entry in the record. The active one ignites. */
export function RecordRings() {
  const frame = useMemo(() => chapterFrame(K), []);
  const root = useRef<THREE.Group>(null!);
  const ringRefs = useRef<(THREE.Mesh | null)[]>([]);

  const items = useMemo(() => {
    return record.map((r, i) => {
      const z = frame.pos.z - 22 - i * 9.5;
      const u = uFromZ(z);
      const p = serpentCurve.getPoint(u);
      const tan = serpentCurve.getTangent(u);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
      return { p, q, when: r.when, dist: 22 + i * 9.5 };
    });
  }, [frame]);

  const dark = useMemo(() => new THREE.MeshBasicMaterial({ color: C.ink }), []);
  const hot = useMemo(() => new THREE.MeshBasicMaterial({ color: tang, toneMapped: false }), []);

  useFrame(() => {
    const near = S.t > frame.t - 0.7 * DELTA && S.t < frame.t + 1.0 * DELTA;
    root.current.visible = near;
    if (!near) return;
    const active = S.k === K ? recordIndex() : S.k > K ? N : -1;
    ringRefs.current.forEach((m, i) => {
      if (!m) return;
      const on = i === active;
      m.material = on ? hot : dark;
      const target = on ? 1.35 : 1;
      m.scale.x += (target - m.scale.x) * 0.15;
      m.scale.y = m.scale.z = m.scale.x;
    });
  });

  return (
    <group ref={root} visible={false}>
      {items.map((it, i) => (
        <group key={i} position={it.p}>
          <mesh ref={(el) => (ringRefs.current[i] = el)} quaternion={it.q} material={dark}>
            <torusGeometry args={[2.3, 0.07 + it.dist * 0.0016, 8, 64]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
