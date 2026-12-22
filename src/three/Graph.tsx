import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { C, hdr } from "./materials";
import { chapterFrame, DELTA } from "./path";
import { cp, S } from "./scroll";
import { deepguard } from "@/lib/content";
import { MONO_URL } from "./assets";

const K = 4;
const N = 120;
const dummy = new THREE.Object3D();

// the attack chain: six real DeepGuard capabilities, laid out in the camera's frame
const CHAIN: [number, number, number][] = [
  [-34, -2, -38],
  [-19, -8, -50],
  [-5, -1, -42],
  [10, -9, -56],
  [25, -2, -46],
  [38, -8, -60],
];

export function DependencyGraph() {
  const frame = useMemo(() => chapterFrame(K), []);
  const root = useRef<THREE.Group>(null!);
  const nodes = useRef<THREE.InstancedMesh>(null!);
  const chainSpheres = useRef<(THREE.Mesh | null)[]>([]);
  const labels = useRef<any[]>([]);
  const camera = useThree((s) => s.camera);

  const { pts, edges } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < N; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.pow(Math.random(), 0.7);
      pts.push(new THREE.Vector3(Math.cos(a) * r * 46, -3 + (Math.random() - 0.5) * 24, -36 - Math.random() * 42 + Math.sin(a) * r * 8));
    }
    const e: number[] = [];
    pts.forEach((p, i) => {
      const d = pts
        .map((q, j) => ({ j, d: p.distanceToSquared(q) }))
        .filter((o) => o.j !== i)
        .sort((x, y) => x.d - y.d)
        .slice(0, 2);
      d.forEach((o) => e.push(p.x, p.y, p.z, pts[o.j].x, pts[o.j].y, pts[o.j].z));
    });
    return { pts, edges: new Float32Array(e) };
  }, []);

  const edgeGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(edges, 3));
    return g;
  }, [edges]);

  const curve = useMemo(() => new THREE.CatmullRomCurve3(CHAIN.map((p) => new THREE.Vector3(...p))), []);
  const chainGeo = useMemo(() => {
    const g = new THREE.BufferGeometry().setFromPoints(curve.getPoints(180));
    return g;
  }, [curve]);
  const chainMat = useMemo(() => new THREE.LineBasicMaterial({ color: hdr(C.tangerine, 2.6), toneMapped: false }), []);
  const chainObj = useMemo(() => {
    const l = new THREE.Line(chainGeo, chainMat);
    l.frustumCulled = false;
    return l;
  }, [chainGeo, chainMat]);
  const inv = useMemo(() => frame.quat.clone().invert(), [frame]);
  const dimMat = useMemo(() => new THREE.LineBasicMaterial({ color: C.teal, transparent: true, opacity: 0.35 }), []);

  const placed = useRef(false);

  useFrame((state) => {
    const g = root.current;
    const near = Math.abs(S.t - frame.t) < 0.8 * DELTA;
    g.visible = near;
    if (!near) return;
    const time = state.clock.elapsedTime;

    if (!placed.current && nodes.current) {
      pts.forEach((p, i) => {
        dummy.position.copy(p);
        dummy.scale.setScalar(0.5 + Math.random() * 0.8);
        dummy.updateMatrix();
        nodes.current.setMatrixAt(i, dummy.matrix);
        nodes.current.setColorAt(i, Math.random() < 0.12 ? C.sand : C.teal);
      });
      nodes.current.instanceMatrix.needsUpdate = true;
      if (nodes.current.instanceColor) nodes.current.instanceColor.needsUpdate = true;
      placed.current = true;
    }

    const p = Math.min(1, cp(K) * 1.25);
    // chain draws with the camera's progress through DeepGuard; 6 nodes light up as it reaches them
    const total = 180;
    chainGeo.setDrawRange(0, Math.floor(Math.max(0, Math.min(1, p / 0.9)) * total));
    CHAIN.forEach((_, i) => {
      const reach = i / (CHAIN.length - 1) * 0.9;
      const lit = p >= reach - 0.001 ? 1 : 0;
      const m = chainSpheres.current[i];
      if (m) {
        const s = 1 + lit * 0.5 + Math.sin(time * 3 + i) * 0.08 * lit;
        m.scale.setScalar(s);
        (m.material as THREE.MeshBasicMaterial).color.copy(lit ? hdr(C.tangerine, 2.6) : C.teal);
      }
      const t = labels.current[i];
      if (t) t.fillOpacity = lit ? 1 : 0.38;
    });
    // billboard labels
    labels.current.forEach((t) => t && t.quaternion.copy(inv).multiply(camera.quaternion));
  });

  return (
    <group ref={root} position={frame.pos} quaternion={frame.quat} visible={false}>
      <instancedMesh ref={nodes} args={[undefined, undefined, N]} frustumCulled={false}>
        <sphereGeometry args={[0.5, 10, 8]} />
        <meshBasicMaterial />
      </instancedMesh>
      <lineSegments geometry={edgeGeo} material={dimMat} frustumCulled={false} />
      <primitive object={chainObj} />
      {CHAIN.map((p, i) => (
        <group key={i} position={p}>
          <mesh ref={(el) => (chainSpheres.current[i] = el)}>
            <sphereGeometry args={[0.95, 16, 12]} />
            <meshBasicMaterial color={C.teal} toneMapped={false} />
          </mesh>
          <Text
            ref={(el: any) => (labels.current[i] = el)}
            font={MONO_URL}
            fontSize={Math.abs(p[2]) * 0.036}
            maxWidth={Math.abs(p[2]) * 0.55}
            anchorX="center"
            anchorY="bottom"
            position={[0, 2.4 + Math.abs(p[2]) * 0.02, 0]}
            color={C.sand}
            textAlign="center"
            letterSpacing={0.02}
          >
            {deepguard.nodes[i]}
          </Text>
        </group>
      ))}
    </group>
  );
}
