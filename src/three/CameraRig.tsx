import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { S, update } from "./scroll";
import { master } from "./master";
import { camPos, fovAt, lookTarget, DELTA } from "./path";
import { C, bgFor, uPointScale, uSand } from "./materials";
import { letterMat } from "./Headline";
import { useStore } from "@/lib/store";
import { N_CH } from "./path";

const _t = new THREE.Vector3();
const bgCol = new THREE.Color();
const tmp = new THREE.Color();
const sm = (x: number) => {
  x = Math.min(Math.max(x, 0), 1);
  return x * x * (3 - 2 * x);
};

export function CameraRig() {
  const { scene, gl } = useThree();
  const lights = useRef<THREE.Group>(null!);
  const sun = useMemo(() => new THREE.DirectionalLight(C.sand, 5), []);
  const prevT = useRef(0);
  const lastFov = useRef(0);
  const lastSize = useRef("");

  useEffect(() => {
    scene.background = new THREE.Color(C.ink);
    scene.fog = new THREE.Fog(C.ink, 36, 200);
    lights.current.add(sun.target);
    sun.target.position.set(0, 0, 0);
  }, [scene, sun]);

  useFrame((state, dt) => {
    const cam = state.camera as THREE.PerspectiveCamera;
    const reduced = S.reduced;
    update(reduced ? window.scrollY : master.scroll, reduced);

    useStore.getState().setActive(S.k);

    // ignition after loader completes
    if (useStore.getState().ready) S.ignite = Math.min(1, S.ignite + dt / 2.8);

    camPos(S.t, cam.position);
    lookTarget(S.t, _t);
    cam.lookAt(_t);
    if (!reduced) {
      const v = Math.abs(S.t - prevT.current) / Math.max(dt, 0.001);
      S.vel += (Math.min(v / 0.06, 1) - S.vel) * Math.min(1, dt * 6);
      cam.rotateZ(Math.sin(state.clock.elapsedTime * 0.35) * 0.012);
    } else S.vel = 0;
    prevT.current = S.t;

    const fov = fovAt(S.t);
    const sizeKey = state.size.width + "x" + state.size.height;
    if (Math.abs(fov - lastFov.current) > 0.01 || sizeKey !== lastSize.current) {
      lastFov.current = fov;
      lastSize.current = sizeKey;
      cam.fov = fov;
      // push the optical centre up so headline + serpent live in the upper half, copy sits below
      cam.setViewOffset(state.size.width, state.size.height, 0, state.size.height * 0.1, state.size.width, state.size.height);
      cam.updateProjectionMatrix();
      uPointScale.value = (state.size.height * gl.getPixelRatio()) / (2 * Math.tan(THREE.MathUtils.degToRad(fov) / 2));
    }

    // world colour: Ink / Navy alternate, Record chapter is Sand
    const c = Math.min(Math.max(S.t / DELTA, 0), N_CH - 1);
    const i = Math.floor(c);
    const f = sm((c - i - 0.25) / 0.6);
    const a = bgFor(i);
    const b = bgFor(Math.min(i + 1, N_CH - 1));
    bgCol.copy(a).lerp(b, i >= N_CH - 1 ? 0 : f);
    const sandA = i === 6 ? 1 : 0;
    const sandB = i + 1 === 6 ? 1 : 0;
    S.bg = i >= N_CH - 1 ? 0 : sandA + (sandB - sandA) * f;
    uSand.value = S.bg;
    (scene.background as THREE.Color).copy(bgCol);
    (scene.fog as THREE.Fog).color.copy(bgCol);
    letterMat.color.copy(C.sand).lerp(tmp.copy(C.ink), S.bg);

    // lights ride with the camera
    lights.current.position.copy(cam.position);
    lights.current.quaternion.copy(cam.quaternion);
  }, -10);

  return (
    <group ref={lights}>
      <hemisphereLight args={[C.sand, C.navy, 2.2]} />
      <primitive object={sun} position={[-6, 9, 6]} />
      <pointLight color={C.tangerine} intensity={90} distance={60} decay={2} position={[5, -2, -10]} />
    </group>
  );
}
