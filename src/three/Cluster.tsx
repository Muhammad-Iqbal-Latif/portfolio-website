import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { C, hdr } from "./materials";
import { chapterFrame, DELTA } from "./path";
import { S } from "./scroll";
import { arsenal } from "@/lib/content";
import { MONO_URL } from "./assets";

const K = 6;
const tang = hdr(C.tangerine, 2.2);

interface Node {
  label: string;
  cat: 0 | 1 | 2;
  pos: THREE.Vector3;
  size: number;
}

/** 24 real skills/tools as a node cluster. Positions are spread over the viewport (Vogel disc) at varied depths so the camera flies through it. */
export function SkillCluster() {
  const frame = useMemo(() => chapterFrame(K), []);
  const root = useRef<THREE.Group>(null!);
  const camera = useThree((s) => s.camera);
  const inv = useMemo(() => frame.quat.clone().invert(), [frame]);
  const groups = useRef<(THREE.Group | null)[]>([]);

  const { nodes, lineGeo } = useMemo(() => {
    const all: { label: string; cat: 0 | 1 | 2 }[] = [
      ...arsenal.offensive.map((label) => ({ label, cat: 0 as const })),
      ...arsenal.defensive.map((label) => ({ label, cat: 1 as const })),
      ...arsenal.tools.map((label) => ({ label, cat: 2 as const })),
    ];
    // interleave so categories mix across the screen
    const order = all.map((_, i) => (i * 11) % all.length);
    const n = all.length;
    const nodes: Node[] = order.map((idx, i) => {
      const a = i * 2.39996;
      const rad = Math.sqrt((i + 0.5) / n);
      const d = 24 + ((i * 7) % n) * (44 / n);
      const fov = THREE.MathUtils.degToRad(62);
      const halfH = Math.tan(fov / 2) * d;
      const halfW = halfH * 1.78;
      const x = Math.cos(a) * rad * halfW * 0.8;
      const y = -halfH * 0.3 + Math.sin(a) * rad * halfH * 0.58;
      return { ...all[idx], pos: new THREE.Vector3(x, y, -d), size: d };
    });
    // edges: chain within each category, plus nearest neighbour
    const e: number[] = [];
    for (let c = 0; c < 3; c++) {
      const sub = nodes.filter((nn) => nn.cat === c);
      sub.sort((p, q) => p.pos.x - q.pos.x);
      for (let i = 0; i < sub.length - 1; i++) e.push(...sub[i].pos.toArray(), ...sub[i + 1].pos.toArray());
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(e), 3));
    return { nodes, lineGeo: g };
  }, []);

  const lineMat = useMemo(() => new THREE.LineBasicMaterial({ color: C.teal, transparent: true, opacity: 0.4 }), []);

  useFrame(() => {
    const near = S.t > frame.t - 0.7 * DELTA && S.t < frame.t + 1.0 * DELTA;
    root.current.visible = near;
    if (!near) return;
    groups.current.forEach((g) => g && g.quaternion.copy(inv).multiply(camera.quaternion));
  });

  return (
    <group ref={root} position={frame.pos} quaternion={frame.quat} visible={false}>
      <lineSegments geometry={lineGeo} material={lineMat} frustumCulled={false} />
      {nodes.map((n, i) => {
        const col = n.cat === 0 ? tang : n.cat === 1 ? hdr(C.teal, 1.8) : C.sand;
        const fs = n.size * 0.026;
        return (
          <group key={n.label} position={n.pos}>
            <group ref={(el) => (groups.current[i] = el)}>
              <mesh>
                <circleGeometry args={[n.size * 0.0065, 20]} />
                <meshBasicMaterial color={col} toneMapped={false} />
              </mesh>
              <Text
                font={MONO_URL}
                fontSize={fs}
                color={n.cat === 0 ? C.tangerine : n.cat === 1 ? C.teal : C.sand}
                anchorX="left"
                anchorY="middle"
                position={[n.size * 0.013, 0, 0]}
                letterSpacing={0.01}
              >
                {n.label.toUpperCase()}
              </Text>
            </group>
          </group>
        );
      })}
    </group>
  );
}
