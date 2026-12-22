import { useMemo } from "react";
import * as THREE from "three";
import { C, hdr } from "./materials";
import { serpentCurve, uFromZ } from "./path";

type Hole = (dx: number, dy: number) => number; // returns signed distance to hole edge (<0 = inside hole)

/** A flat lattice of line segments with a hole cut where the serpent passes. Segments near the hole edge are tangerine. */
export function buildPanel(z: number, w: number, h: number, step: number, hole: Hole, edgeBand: number) {
  const c = serpentCurve.getPoint(uFromZ(z));
  const teal: number[] = [];
  const hot: number[] = [];
  const push = (x0: number, y0: number, x1: number, y1: number) => {
    const d = hole((x0 + x1) / 2, (y0 + y1) / 2);
    if (d < 0) return;
    const arr = d < edgeBand ? hot : teal;
    arr.push(c.x + x0, c.y + y0, z, c.x + x1, c.y + y1, z);
  };
  const nx = Math.round(w / step);
  const ny = Math.round(h / step);
  for (let i = 0; i <= nx; i++) {
    const x = -w / 2 + i * step;
    for (let j = 0; j < ny; j++) push(x, -h / 2 + j * step, x, -h / 2 + (j + 1) * step);
  }
  for (let j = 0; j <= ny; j++) {
    const y = -h / 2 + j * step;
    for (let i = 0; i < nx; i++) push(-w / 2 + i * step, y, -w / 2 + (i + 1) * step, y);
  }
  return { teal: new Float32Array(teal), hot: new Float32Array(hot) };
}

export const tealLine = new THREE.LineBasicMaterial({ color: C.teal, transparent: true, opacity: 0.5 });
export const hotLine = new THREE.LineBasicMaterial({ color: hdr(C.tangerine, 2.2), toneMapped: false });

const geo = (a: Float32Array) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(a, 3));
  return g;
};

export function Panel({ data }: { data: { teal: Float32Array; hot: Float32Array } }) {
  const g1 = useMemo(() => geo(data.teal), [data]);
  const g2 = useMemo(() => geo(data.hot), [data]);
  return (
    <>
      <lineSegments geometry={g1} material={tealLine} frustumCulled={false} />
      <lineSegments geometry={g2} material={hotLine} frustumCulled={false} />
    </>
  );
}

/** Perimeter: two firewall lattices the serpent threads through + a ground plane receding into the dark. */
export function Perimeter() {
  const panels = useMemo(() => {
    const round = (r: number): Hole => (dx, dy) => Math.hypot(dx, dy) - r;
    return [buildPanel(-40, 64, 36, 2.8, round(4.4), 2.4), buildPanel(-108, 64, 36, 2.8, round(4.4), 2.4)];
  }, []);
  const floor = useMemo(() => {
    const a: number[] = [];
    const y = -11;
    for (let x = -60; x <= 60; x += 6) a.push(x, y, 40, x, y, -150);
    for (let z = 40; z >= -150; z -= 6) a.push(-60, y, z, 60, y, z);
    return geo(new Float32Array(a));
  }, []);
  const floorMat = useMemo(() => new THREE.LineBasicMaterial({ color: C.teal, transparent: true, opacity: 0.22 }), []);
  return (
    <>
      {panels.map((p, i) => (
        <Panel key={i} data={p} />
      ))}
      <lineSegments geometry={floor} material={floorMat} frustumCulled={false} />
    </>
  );
}
