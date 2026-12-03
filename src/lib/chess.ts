// Board geometry of luxury_chess.glb (metres, glTF Y-up): white sits on +z, a-file on -x.
export const SQUARE = 0.055;
export const BOARD_TOP = 0.0396;
export const SINK_DEPTH = 0.115;
const EDGE = 0.1925;

export function squareXZ(square: string): [number, number] {
  const file = square.charCodeAt(0) - 97;
  const rank = Number(square[1]) - 1;
  return [-EDGE + SQUARE * file, EDGE - SQUARE * rank];
}

/** "white_knight_g1" -> "g1" (where the piece starts the game). */
export const homeSquare = (piece: string) =>
  piece.slice(piece.lastIndexOf("_") + 1);

const BACK = [
  "rook",
  "knight",
  "bishop",
  "queen",
  "king",
  "bishop",
  "knight",
  "rook",
];
export const PIECES: string[] = [];
for (const [side, back, front] of [
  ["white", 1, 2],
  ["black", 8, 7],
] as const) {
  "abcdefgh".split("").forEach((f, i) => {
    PIECES.push(`${side}_${BACK[i]}_${f}${back}`, `${side}_pawn_${f}${front}`);
  });
}

export type Markers = {
  /** gold dots: squares the piece can move to */
  moves?: string[];
  /** red rings: captures, or squares under attack */
  captures?: string[];
  /** gold outlines: squares the text points at */
  focus?: string[];
};

export type Step = {
  /** the move in algebraic notation */
  san: string;
  moves?: { piece: string; to: string; arc?: number }[];
  /** pieces removed from the board in this step */
  capture?: string[];
  /** pawn that turns into another piece on its last move */
  promote?: { pawn: string; into: string; square: string };
  markers?: Markers;
};

export type Setup = "start" | Record<string, string>;

export type PieceState = { x: number; y: number; z: number; sink: number };

const ease = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const clamp01 = (t: number) => Math.min(Math.max(t, 0), 1);

/** Local progress of step i given continuous step progress q (pieces move in the middle of the window). */
export const stepLocal = (q: number, i: number) =>
  clamp01((q - i - 0.12) / 0.6);

/**
 * Where every piece should be for a lesson setup after `q` steps (continuous).
 * Pieces not in a custom setup sink into the board where they stand.
 */
export function layout(
  setup: Setup,
  steps: Step[] = [],
  q = 0,
): Map<string, PieceState> {
  const out = new Map<string, PieceState>();
  const at = new Map<string, string>();
  for (const p of PIECES) {
    const sq = setup === "start" ? homeSquare(p) : (setup[p] ?? homeSquare(p));
    const [x, z] = squareXZ(sq);
    at.set(p, sq);
    out.set(p, {
      x,
      y: BOARD_TOP,
      z,
      sink: setup === "start" || p in setup ? 0 : 1,
    });
  }
  // pieces that only appear through a promotion start hidden on their square
  for (const s of steps) {
    if (s.promote) {
      const [x, z] = squareXZ(s.promote.square);
      out.set(s.promote.into, { x, y: BOARD_TOP, z, sink: 1 });
    }
  }
  steps.forEach((step, i) => {
    if (q <= i) return;
    const local = stepLocal(q, i);
    const e = ease(local);
    for (const m of step.moves ?? []) {
      const [fx, fz] = squareXZ(at.get(m.piece)!);
      const [tx, tz] = squareXZ(m.to);
      const arc = m.arc ?? (m.piece.includes("knight") ? 0.05 : 0.016);
      out.set(m.piece, {
        x: fx + (tx - fx) * e,
        y: BOARD_TOP + arc * Math.sin(Math.PI * e),
        z: fz + (tz - fz) * e,
        sink: out.get(m.piece)!.sink,
      });
      at.set(m.piece, m.to);
    }
    for (const c of step.capture ?? []) {
      out.get(c)!.sink = clamp01((local - 0.6) / 0.35);
    }
    if (step.promote) {
      out.get(step.promote.pawn)!.sink = clamp01((local - 0.7) / 0.25);
      out.get(step.promote.into)!.sink = 1 - clamp01((local - 0.75) / 0.25);
      at.set(step.promote.into, step.promote.square);
    }
  });
  return out;
}

/* ------------------------------------------------------------------ move generation for the markers */
const fileOf = (sq: string) => sq.charCodeAt(0) - 97;
const rankOf = (sq: string) => Number(sq[1]) - 1;
const name = (f: number, r: number) =>
  f >= 0 && f < 8 && r >= 0 && r < 8
    ? String.fromCharCode(97 + f) + (r + 1)
    : null;

function walk(from: string, dirs: [number, number][], slide: boolean) {
  const res: string[] = [];
  for (const [df, dr] of dirs) {
    let f = fileOf(from) + df;
    let r = rankOf(from) + dr;
    let sq = name(f, r);
    while (sq) {
      res.push(sq);
      if (!slide) break;
      f += df;
      r += dr;
      sq = name(f, r);
    }
  }
  return res;
}

const ORTHO: [number, number][] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];
const DIAG: [number, number][] = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];
const KNIGHT: [number, number][] = [
  [1, 2],
  [2, 1],
  [2, -1],
  [1, -2],
  [-1, -2],
  [-2, -1],
  [-2, 1],
  [-1, 2],
];

/** Squares a lone piece reaches from `from` on an empty board. */
export function reach(
  kind: "king" | "queen" | "rook" | "bishop" | "knight",
  from: string,
) {
  switch (kind) {
    case "king":
      return walk(from, [...ORTHO, ...DIAG], false);
    case "queen":
      return walk(from, [...ORTHO, ...DIAG], true);
    case "rook":
      return walk(from, ORTHO, true);
    case "bishop":
      return walk(from, DIAG, true);
    case "knight":
      return walk(from, KNIGHT, false);
  }
}
