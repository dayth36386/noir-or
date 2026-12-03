// Shared, non-React state between the DOM (scroll) and the render loop (useFrame).
export type Shot = {
  /** camera position */
  pos: [number, number, number];
  /** point the camera looks at */
  look: [number, number, number];
  /** pans the camera so the subject sits right of centre on wide screens (metres) */
  shift: number;
  fov: number;
};

// Squares in scene units: d4 (-0.0275, 0.0275), e2 (0.0275, 0.1375), g1 (0.1375, 0.1925), a8 (-0.1925, -0.1925)
export const SHOTS = {
  hero: {
    pos: [0.62, 0.44, 0.84],
    look: [0, 0.04, -0.01],
    shift: 0.17,
    fov: 30,
  },
  board: { pos: [0.0, 1.22, 0.16], look: [0, 0.03, 0.0], shift: 0.2, fov: 30 },
  setup: {
    pos: [0.08, 0.6, 0.86],
    look: [0, 0.03, 0.02],
    shift: 0.18,
    fov: 30,
  },
  focusA: {
    pos: [0.36, 0.62, 0.62],
    look: [-0.03, 0.03, 0.0],
    shift: 0.16,
    fov: 30,
  },
  focusB: {
    pos: [-0.26, 0.64, 0.7],
    look: [-0.03, 0.03, 0.0],
    shift: 0.16,
    fov: 30,
  },
  pawn: {
    pos: [0.3, 0.3, 0.5],
    look: [0.02, 0.04, 0.09],
    shift: 0.09,
    fov: 30,
  },
  kingside: {
    pos: [0.46, 0.27, 0.56],
    look: [0.06, 0.04, 0.17],
    shift: 0.09,
    fov: 30,
  },
  promotion: {
    pos: [0.44, 0.28, 0.06],
    look: [0.02, 0.05, -0.12],
    shift: 0.08,
    fov: 30,
  },
  enPassant: {
    pos: [0.32, 0.38, 0.36],
    look: [-0.02, 0.04, -0.04],
    shift: 0.09,
    fov: 30,
  },
  mate: {
    pos: [-0.66, 0.58, 0.64],
    look: [0, 0.03, 0.0],
    shift: 0.16,
    fov: 30,
  },
  mateEnd: {
    pos: [0.24, 0.52, 0.2],
    look: [0.05, 0.04, -0.13],
    shift: 0.1,
    fov: 30,
  },
  stalemate: {
    pos: [0.14, 0.44, 0.24],
    look: [-0.15, 0.03, -0.15],
    shift: 0.09,
    fov: 30,
  },
  finale: {
    pos: [-0.3, 0.096, 0.42],
    look: [0.02, 0.07, -0.05],
    shift: 0.0,
    fov: 34,
  },
} satisfies Record<string, Shot>;

export type ShotName = keyof typeof SHOTS;

export const timeline = {
  scrollY: 0,
  viewport: 1,
  /** scroll positions where each shot is fully reached */
  anchors: [{ y: 0, shot: "hero" as ShotName }],
  /** lesson on screen (-1 = intro or closing, full starting position) */
  lesson: -1,
  /** continuous step progress inside a step-by-step lesson */
  q: 0,
  reducedMotion: false,
};

/** Lesson on screen and how many of its steps have been played (0..n); encoded as lesson * 100 + shown so the snapshot is a primitive. */
const listeners = new Set<() => void>();
let code = -100;
export const lessonStore = {
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  get: () => code,
  set(lesson: number, step: number) {
    const next = lesson * 100 + step;
    if (next === code) return;
    code = next;
    listeners.forEach((f) => f());
  },
};
export const decode = (c: number) => ({
  lesson: Math.floor(c / 100),
  step: ((c % 100) + 100) % 100,
});
