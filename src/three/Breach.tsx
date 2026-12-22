import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { C } from "./materials";
import { Panel, buildPanel } from "./Grid";
import { serpentCurve, uFromZ, DELTA, tChapter } from "./path";
import { S } from "./scroll";

const WALL_Z = -184;
const N = 170;
const dummy = new THREE.Object3D();

/** The fractured access point: a lattice blown open around the serpent, shards hanging in the blast. */
export function Breach() {
  const wall = useMemo(() => {
    const ragged = (dx: number, dy: number) => {
      const a = Math.atan2(dy, dx);
      const r = 8 + 2.4 * Math.sin(a * 3 + 1) + 1.6 * Math.sin(a * 7) + 1.1 * Math.sin(a * 13 + 2);
      return Math.hypot(dx, dy) - r;
    };
    return buildPanel(WALL_Z, 72, 42, 2.8, ragged, 2.6);
  }, []);

  const mesh = useRef<THREE.InstancedMesh>(null!);
  const shards = useMemo(() => {
    const c = serpentCurve.getPoint(uFromZ(WALL_Z));
    const arr = [];
    const cols = [C.teal, C.sand, C.navy, C.teal, C.sand, C.tangerine];
    for (let i = 0; i < N; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 6.5 + Math.pow(Math.random(), 1.6) * 16;
      arr.push({
        base: new THREE.Vector3(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r * 0.85, WALL_Z + (Math.random() - 0.5) * 16),
        dir: new THREE.Vector3(Math.cos(a), Math.sin(a), (Math.random() - 0.5) * 0.4),
        spin: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.5),
        rot: new THREE.Vector3(Math.random() * 6, Math.random() * 6, Math.random() * 6),
        s: 0.7 + Math.random() * 2.1,
        col: cols[Math.floor(Math.random() * cols.length)],
        ph: Math.random() * 6.28,
      });
    }
    return arr;
  }, []);

  const geo = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0.9);
    sh.lineTo(-0.55, -0.6);
    sh.lineTo(0.7, -0.35);
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: false });
    return g;
  }, []);

  const colored = useRef(false);
  const tk = tChapter(3);

  useFrame((state) => {
    const m = mesh.current;
    if (!m) return;
    const near = Math.abs(S.t - tk) < 0.8 * DELTA;
    m.visible = near;
    if (!near) return;
    if (!colored.current) {
      shards.forEach((s, i) => m.setColorAt(i, s.col));
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      colored.current = true;
    }
    const time = state.clock.elapsedTime;
    // the blast "settles" as chapter 3 progresses, then hangs
    const k = S.k === 3 ? S.dom : S.k > 3 ? 1 : 0;
    const spread = 0.65 + 0.35 * Math.min(1, k * 1.6);
    shards.forEach((s, i) => {
      const drift = Math.sin(time * 0.3 + s.ph) * 0.6;
      dummy.position.copy(s.base).addScaledVector(s.dir, (spread - 1) * 6 + drift);
      dummy.rotation.set(s.rot.x + time * s.spin.x, s.rot.y + time * s.spin.y, s.rot.z + time * s.spin.z);
      dummy.scale.setScalar(s.s);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <Panel data={wall} />
      <instancedMesh ref={mesh} args={[geo, undefined, N]} frustumCulled={false}>
        <meshStandardMaterial roughness={0.5} metalness={0.25} flatShading side={THREE.DoubleSide} />
      </instancedMesh>
    </>
  );
}
