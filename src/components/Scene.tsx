"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  MeshReflectorMaterial,
  useGLTF,
} from "@react-three/drei";
import {
  Bloom,
  EffectComposer,
  Noise,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";
import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react";
import * as THREE from "three";
import {
  BOARD_TOP,
  layout,
  SINK_DEPTH,
  squareXZ,
  type Markers,
  type PieceState,
} from "@/lib/chess";
import { LESSONS } from "@/lib/lessons";
import { SHOTS, timeline, type Shot } from "@/lib/timeline";
import { themeStore, type Theme } from "@/lib/theme";

const MODEL = "/models/luxury_chess.glb";
/**
 * Stage colour per theme, in linear RGB, chosen so that after ACES tone mapping the canvas
 * lands exactly on the page colour (#121013 dark, #e6e0d6 light) and the reading band blends in.
 */
const STAGE: Record<Theme, [number, number, number]> = {
  dark: [0.018, 0.0161, 0.0189],
  light: [1.1304, 0.9246, 0.6792],
};

const smooth = (t: number) => t * t * (3 - 2 * t);
const outCubic = (t: number) =>
  1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);
const clamp01 = (t: number) => Math.min(Math.max(t, 0), 1);

/* ------------------------------------------------------------------ model */
type Animated = { obj: THREE.Object3D; base: THREE.Vector3; delay: number };
type Live = Animated & { cur: PieceState };
type SetRig = {
  squares: Animated[];
  pieces: Live[];
  introStart: number | null;
};

function rigChessSet(scene: THREE.Object3D): SetRig {
  const squares: Animated[] = [];
  const pieces: Live[] = [];
  scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh) {
      const isPiece =
        /^(white|black)_/.test(mesh.parent?.name ?? "") ||
        /^(white|black)_/.test(mesh.name);
      mesh.castShadow = isPiece || mesh.name.startsWith("board_frame");
      mesh.receiveShadow = true;
      const mat = mesh.material as THREE.MeshPhysicalMaterial;
      mat.side = THREE.FrontSide;
      if (mat.name.startsWith("gold")) mat.envMapIntensity = 1.35;
      if (mat.name === "marble_board" && mat.map) mat.map.anisotropy = 8;
    }
    if (o.name.startsWith("square_")) {
      const file = o.name.charCodeAt(7) - 97;
      const rank = Number(o.name[8]) - 1;
      squares.push({
        obj: o,
        base: o.position.clone(),
        delay: (file + rank) * 0.045,
      });
    }
  });
  scene.getObjectByName("pieces")?.children.forEach((o) => {
    const [side, kind, sq] = o.name.split("_");
    const file = sq.charCodeAt(0) - 97;
    const delay =
      0.95 +
      file * 0.05 +
      (side === "black" ? 0.32 : 0) +
      (kind === "pawn" ? 0.14 : 0);
    const p = o.position;
    pieces.push({
      obj: o,
      base: p.clone(),
      delay,
      cur: { x: p.x, y: p.y, z: p.z, sink: 0 },
    });
  });
  return { squares, pieces, introStart: null };
}

/** Target layout for whatever lesson is on screen. */
function currentLayout() {
  const lesson = LESSONS[timeline.lesson];
  return lesson
    ? layout(lesson.setup, lesson.steps, timeline.q)
    : layout("start");
}

/** Intro (squares rise, pieces land), then pieces glide/sink toward the lesson layout. */
function animateSet(rig: SetRig, elapsed: number, dt: number) {
  if (rig.introStart === null) rig.introStart = elapsed;
  const t = timeline.reducedMotion ? 99 : elapsed - rig.introStart;
  for (const s of rig.squares) {
    const k = outCubic((t - s.delay) / 0.7);
    s.obj.position.y = s.base.y - 0.016 * (1 - k);
  }
  const target = currentLayout();
  const k = timeline.reducedMotion ? 1 : 1 - Math.exp(-dt * 9);
  for (const p of rig.pieces) {
    const goal = target.get(p.obj.name)!;
    const c = p.cur;
    if (c.sink > 0.95 && goal.sink < 0.5) {
      // fully under the board: reappear directly on the new square
      c.x = goal.x;
      c.z = goal.z;
    } else if (goal.sink < 0.5) {
      c.x += (goal.x - c.x) * k;
      c.z += (goal.z - c.z) * k;
    }
    c.y += (goal.y - c.y) * k;
    c.sink +=
      (goal.sink - c.sink) *
      (timeline.reducedMotion ? 1 : 1 - Math.exp(-dt * 6));
    const drop = 0.1 * (1 - outCubic((t - p.delay) / 0.65));
    p.obj.position.set(c.x, c.y - c.sink * SINK_DEPTH + drop, c.z);
    p.obj.visible = t > p.delay - 0.05 && c.sink < 0.985;
  }
}

function ChessSet({ onReady }: { onReady: () => void }) {
  const gltf = useGLTF(MODEL);
  // each mounted stage gets its own node tree (geometry and materials stay shared), so a remount (e.g. hot reload) never fights the old one over the same objects
  const scene = useMemo(() => gltf.scene.clone(true), [gltf.scene]);
  const rig = useRef<SetRig | null>(null);

  useEffect(() => {
    rig.current = rigChessSet(scene);
    onReady();
  }, [scene, onReady]);

  useFrame((state, dt) => {
    if (rig.current)
      animateSet(rig.current, state.clock.elapsedTime, Math.min(dt, 0.1));
  });

  return <primitive object={scene} />;
}

/* ------------------------------------------------------------------ square markers */
type MarkerKind = "moves" | "captures" | "focus";
const MARKER_KINDS: MarkerKind[] = ["moves", "captures", "focus"];
const SQUARES = Array.from(
  { length: 64 },
  (_, i) => String.fromCharCode(97 + (i % 8)) + (Math.floor(i / 8) + 1),
);

function currentMarkers(): Markers {
  const lesson = LESSONS[timeline.lesson];
  if (!lesson) return {};
  const steps = lesson.steps ?? [];
  if (!steps.length || timeline.q < 0.12) return lesson.markers ?? {};
  return (
    steps[Math.min(Math.floor(timeline.q), steps.length - 1)].markers ?? {}
  );
}

const markerMats = {
  moves: new THREE.MeshBasicMaterial({
    color: new THREE.Color("#f2a93b").multiplyScalar(1.15),
    toneMapped: false,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
  }),
  captures: new THREE.MeshBasicMaterial({
    color: new THREE.Color("#ff5a3c").multiplyScalar(1.5),
    toneMapped: false,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
  }),
  focus: new THREE.MeshBasicMaterial({
    color: new THREE.Color("#f2a93b").multiplyScalar(1.1),
    toneMapped: false,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  }),
};
const markerGeos = {
  moves: new THREE.CircleGeometry(0.0078, 32),
  captures: new THREE.RingGeometry(0.0185, 0.0222, 48),
  focus: new THREE.RingGeometry(0.0305, 0.0368, 4, 1, Math.PI / 4),
};

const scratch = new THREE.Object3D();

function animateMarkers(
  meshes: Record<MarkerKind, THREE.InstancedMesh | null>,
  scales: Record<MarkerKind, Float32Array>,
  dt: number,
) {
  const want = currentMarkers();
  const k = timeline.reducedMotion ? 1 : 1 - Math.exp(-dt * 10);
  for (const kind of MARKER_KINDS) {
    const mesh = meshes[kind];
    if (!mesh) continue;
    const on = new Set(want[kind] ?? []);
    SQUARES.forEach((sq, i) => {
      scales[kind][i] += ((on.has(sq) ? 1 : 0) - scales[kind][i]) * k;
      const [x, z] = squareXZ(sq);
      scratch.position.set(
        x,
        BOARD_TOP + 0.0007 + (kind === "focus" ? 0.0002 : 0),
        z,
      );
      scratch.rotation.set(-Math.PI / 2, 0, 0);
      scratch.scale.setScalar(Math.max(scales[kind][i], 0.0001));
      scratch.updateMatrix();
      mesh.setMatrixAt(i, scratch.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }
}

function SquareMarkers() {
  const moves = useRef<THREE.InstancedMesh>(null);
  const captures = useRef<THREE.InstancedMesh>(null);
  const focus = useRef<THREE.InstancedMesh>(null);
  const scales = useRef({
    moves: new Float32Array(64),
    captures: new Float32Array(64),
    focus: new Float32Array(64),
  });
  useFrame((_, dt) => {
    animateMarkers(
      {
        moves: moves.current,
        captures: captures.current,
        focus: focus.current,
      },
      scales.current,
      Math.min(dt, 0.1),
    );
  });
  return (
    <>
      <instancedMesh
        ref={moves}
        args={[markerGeos.moves, markerMats.moves, 64]}
        frustumCulled={false}
        renderOrder={2}
      />
      <instancedMesh
        ref={captures}
        args={[markerGeos.captures, markerMats.captures, 64]}
        frustumCulled={false}
        renderOrder={2}
      />
      <instancedMesh
        ref={focus}
        args={[markerGeos.focus, markerMats.focus, 64]}
        frustumCulled={false}
        renderOrder={2}
      />
    </>
  );
}

/* ------------------------------------------------------------------ camera */
const tmp = {
  pos: new THREE.Vector3(),
  look: new THREE.Vector3(),
  a: new THREE.Vector3(),
  b: new THREE.Vector3(),
  right: new THREE.Vector3(),
  up: new THREE.Vector3(0, 1, 0),
};

function shotAt(y: number) {
  const A = timeline.anchors;
  let i = 0;
  while (i < A.length - 1 && y >= A[i + 1].y) i++;
  const from: Shot = SHOTS[A[i].shot];
  const to: Shot = SHOTS[A[Math.min(i + 1, A.length - 1)].shot];
  const span = i < A.length - 1 ? A[i + 1].y - A[i].y : 1;
  const t =
    i < A.length - 1 ? smooth(clamp01((y - A[i].y) / Math.max(span, 1))) : 0;
  tmp.pos.fromArray(from.pos).lerp(tmp.a.fromArray(to.pos), t);
  tmp.look.fromArray(from.look).lerp(tmp.b.fromArray(to.look), t);
  return {
    shift: from.shift + (to.shift - from.shift) * t,
    fov: from.fov + (to.fov - from.fov) * t,
  };
}

type CamState = { pos: THREE.Vector3; look: THREE.Vector3; fov: number };

function driveCamera(
  camera: THREE.PerspectiveCamera,
  aspect: number,
  elapsed: number,
  dt: number,
  holder: { cur: CamState | null },
) {
  const { shift, fov } = shotAt(timeline.scrollY);
  const pos = tmp.pos.clone();
  const look = tmp.look.clone();

  // portrait screens: pull back and centre the subject
  const portrait = aspect < 1;
  const pullBack = portrait
    ? 1 + (1 - aspect) * 1.25
    : 1 + Math.max(0, 1.75 - aspect) * 0.32;
  pos.sub(look).multiplyScalar(pullBack).add(look);
  const pan = portrait ? 0 : shift * Math.min(1, aspect / 1.6);

  // a slow breathing drift while resting on the hero shot
  if (!timeline.reducedMotion) {
    const rest = 1 - clamp01(timeline.scrollY / (timeline.viewport * 0.6));
    const ang = Math.sin(elapsed * 0.12) * 0.05 * rest;
    pos.sub(look).applyAxisAngle(tmp.up, ang).add(look);
  }

  tmp.right.subVectors(look, pos).cross(tmp.up).normalize();
  pos.addScaledVector(tmp.right, -pan);
  look.addScaledVector(tmp.right, -pan);

  // portrait screens: text fills the lower half, so lift the subject into the upper half
  if (portrait) {
    const forward = tmp.a.subVectors(look, pos);
    const halfHeight =
      forward.length() * Math.tan(THREE.MathUtils.degToRad(fov / 2));
    const camUp = tmp.b.crossVectors(tmp.right, forward).normalize();
    const lift = 0.5 * halfHeight * Math.min(1, (1 - aspect) / 0.5);
    pos.addScaledVector(camUp, -lift);
    look.addScaledVector(camUp, -lift);
  }

  if (!holder.cur) {
    // start further out and higher, then glide in
    const start = timeline.reducedMotion
      ? pos.clone()
      : pos
          .clone()
          .sub(look)
          .multiplyScalar(1.7)
          .add(look)
          .add(new THREE.Vector3(0, 0.35, 0));
    holder.cur = { pos: start, look: look.clone(), fov };
  }
  const c = holder.cur;
  const k = timeline.reducedMotion ? 1 : 1 - Math.exp(-dt * 3.2);
  c.pos.lerp(pos, k);
  c.look.lerp(look, k);
  c.fov += (fov - c.fov) * k;
  camera.position.copy(c.pos);
  camera.lookAt(c.look);
  if (Math.abs(camera.fov - c.fov) > 1e-3) {
    camera.fov = c.fov;
    camera.updateProjectionMatrix();
  }
}

function CameraRig() {
  const holder = useRef<{ cur: CamState | null }>({ cur: null });
  useFrame((state, dt) => {
    driveCamera(
      state.camera as THREE.PerspectiveCamera,
      state.size.width / state.size.height,
      state.clock.elapsedTime,
      Math.min(dt, 0.1),
      holder.current,
    );
  });
  return null;
}

/* ------------------------------------------------------------------ studio */
function Studio({ mobile, theme }: { mobile: boolean; theme: Theme }) {
  const bg = STAGE[theme];
  return (
    <>
      <color attach="background" args={bg} />
      <fog attach="fog" args={[new THREE.Color(...bg), 1.8, 4.6]} />
      <Environment resolution={512} frames={1}>
        <color attach="background" args={["#050405"]} />
        {/* key softbox, high on the camera side: lights the pieces, never mirrored by the board */}
        <Lightformer
          form="rect"
          intensity={4.5}
          color="#fff2dc"
          position={[4, 5, 5]}
          scale={[7, 3.5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#ffffff"
          position={[0, 1, 9]}
          scale={[14, 1.2, 1]}
          target={[0, 0, 0]}
        />
        {/* narrow cool strip, left */}
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#dbe6ff"
          position={[-7, 3, 2]}
          scale={[1.2, 8, 1]}
          target={[0, 0, 0]}
        />
        {/* small warm rim, high behind the black army */}
        <Lightformer
          form="rect"
          intensity={3}
          color="#ffd291"
          position={[-1, 6.5, -5]}
          scale={[5, 0.8, 1]}
          target={[0, 0, 0]}
        />
        {/* ring above: round highlights on pawn heads and a halo on the board from the top */}
        <Lightformer
          form="ring"
          intensity={2.5}
          color="#ffffff"
          position={[0, 7, 0]}
          rotation-x={Math.PI / 2}
          scale={2.5}
        />
      </Environment>
      <directionalLight
        castShadow
        position={[1.3, 2.6, 1.7]}
        intensity={2.4}
        color="#ffe9cf"
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.002}
        shadow-camera-left={-0.42}
        shadow-camera-right={0.42}
        shadow-camera-top={0.42}
        shadow-camera-bottom={-0.42}
        shadow-camera-near={1}
        shadow-camera-far={5}
      />
      <mesh rotation-x={-Math.PI / 2} position-y={-0.0005} receiveShadow>
        <planeGeometry args={[12, 12]} />
        {theme === "light" ? (
          // light theme: the floor is the page itself, only the set's shadow falls on it
          <shadowMaterial color="#3b2f22" opacity={0.28} />
        ) : mobile ? (
          <meshStandardMaterial
            color="#0c0b0d"
            roughness={0.6}
            metalness={0.2}
          />
        ) : (
          <MeshReflectorMaterial
            blur={[380, 120]}
            resolution={1024}
            mixBlur={1}
            mixStrength={2.2}
            roughness={0.9}
            depthScale={0.6}
            minDepthThreshold={0.3}
            maxDepthThreshold={1.3}
            color="#0d0c0e"
            metalness={0.45}
            mirror={0.55}
          />
        )}
      </mesh>
    </>
  );
}

/* ------------------------------------------------------------------ canvas */
export default function Scene({
  onReady,
  mobile,
}: {
  onReady: () => void;
  mobile: boolean;
}) {
  const theme = useSyncExternalStore(
    themeStore.subscribe,
    themeStore.get,
    themeStore.getServer,
  );
  const light = theme === "light";
  return (
    <Canvas
      shadows
      dpr={[1, mobile ? 1.5 : 1.75]}
      gl={{ antialias: false, powerPreference: "high-performance" }}
      camera={{ fov: 30, near: 0.01, far: 20, position: [1, 0.8, 1.4] }}
      aria-hidden
    >
      <Suspense fallback={null}>
        <Studio mobile={mobile} theme={theme} />
        <ChessSet onReady={onReady} />
        <SquareMarkers />
        <CameraRig />
        <EffectComposer multisampling={mobile ? 0 : 4}>
          {/* on the light stage the background itself is above the bloom threshold, so bloom and vignette rest */}
          <Bloom
            mipmapBlur
            luminanceThreshold={light ? 4 : 0.92}
            luminanceSmoothing={0.25}
            intensity={light ? 0 : 0.5}
          />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <Vignette offset={0.32} darkness={light ? 0 : 0.62} />
          <Noise
            premultiply
            blendFunction={BlendFunction.SOFT_LIGHT}
            opacity={light ? 0.12 : 0.22}
          />
        </EffectComposer>
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(MODEL);
