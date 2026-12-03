import { reach, type Markers, type Setup, type Step } from "./chess";
import type { Text } from "./i18n";
import type { ShotName } from "./timeline";

export type LessonStep = Step & { note: Text };

export type Lesson = {
  id: string;
  /** chapter this lesson belongs to, shown in the header */
  chapter: "board" | "pieces" | "rules" | "end";
  title: Text;
  body: Text[];
  /** points, for the piece lessons */
  value?: Text;
  shot: ShotName;
  setup: Setup;
  markers?: Markers;
  /** played out move by move as the reader scrolls */
  steps?: LessonStep[];
};

const lone = (piece: string, square: string): Setup => ({ [piece]: square });

export const LESSONS: Lesson[] = [
  {
    id: "board",
    chapter: "board",
    title: { th: "กระดาน 64 ช่อง", en: "The board" },
    body: [
      {
        th: "แถวแนวตั้งเรียกว่าไฟล์ (file) ใช้ตัวอักษร a ถึง h ส่วนแถวแนวนอนเรียกว่าแรงก์ (rank) ใช้เลข 1 ถึง 8 ทุกช่องจึงมีชื่อของตัวเอง เช่น e4",
        en: "Columns are called files, lettered a to h. Rows are called ranks, numbered 1 to 8. So each of the 64 squares has its own name, such as e4.",
      },
      {
        th: "ตั้งกระดานให้ช่องมุมขวาล่างฝั่งคุณเป็นช่องสีขาวเสมอ ในภาพคือช่อง h1",
        en: "Set the board so the corner square on your right is light. Here that is h1.",
      },
    ],
    shot: "board",
    setup: "start",
    markers: { focus: ["h1", "e4"] },
  },
  {
    id: "setup",
    chapter: "board",
    title: { th: "การจัดหมาก", en: "Setting up" },
    body: [
      {
        th: "แถวที่สองของแต่ละฝ่ายคือเบี้ย 8 ตัว แถวหลังเรียงจากมุมเข้าหากลาง: เรือ ม้า บิชอป แล้วควีนกับคิงยืนตรงกลาง",
        en: "Each side's second row holds eight pawns. The back row runs from the corners inward: rook, knight, bishop, then the queen and king in the middle.",
      },
      {
        th: "ควีนยืนบนช่องสีเดียวกับตัวเอง ควีนขาวอยู่ที่ d1 ควีนดำอยู่ที่ d8 และฝ่ายขาวเป็นฝ่ายเดินก่อนเสมอ",
        en: "The queen starts on her own colour: the white queen on d1, the black queen on d8. White always moves first.",
      },
    ],
    shot: "setup",
    setup: "start",
    markers: { focus: ["d1", "d8"] },
  },
  {
    id: "king",
    chapter: "pieces",
    title: { th: "คิง", en: "The king" },
    value: {
      th: "มีค่ามากกว่าทุกตัว เสียคิงคือแพ้",
      en: "Beyond price: lose it and you lose",
    },
    body: [
      {
        th: "เดินได้ครั้งละหนึ่งช่อง ไปทางไหนก็ได้",
        en: "Moves one square in any direction.",
      },
      {
        th: "เป้าหมายของเกมคือต้อนคิงฝ่ายตรงข้ามให้หนีไม่ได้ คิงจึงห้ามเดินเข้าช่องที่ถูกโจมตี และคิงสองฝ่ายยืนติดกันไม่ได้",
        en: "The goal of the game is to trap the enemy king. So a king may never step onto an attacked square, and the two kings can never stand side by side.",
      },
    ],
    shot: "focusA",
    setup: lone("white_king_e1", "d4"),
    markers: { moves: reach("king", "d4") },
  },
  {
    id: "queen",
    chapter: "pieces",
    title: { th: "ควีน", en: "The queen" },
    value: { th: "9 แต้ม", en: "9 points" },
    body: [
      {
        th: "เดินตรงหรือทแยงกี่ช่องก็ได้ จนกว่าจะชนขอบกระดานหรือหมากตัวอื่น",
        en: "Moves any number of squares straight or diagonally, until it meets the edge or another piece.",
      },
      {
        th: "เป็นตัวที่แข็งแรงที่สุดบนกระดาน แต่ถ้านำออกมาเร็วเกินไปมักถูกไล่ต้อนจนเสียจังหวะ",
        en: "The strongest piece on the board. Bring it out too early, though, and it gets chased around while you lose time.",
      },
    ],
    shot: "focusB",
    setup: lone("white_queen_d1", "d4"),
    markers: { moves: reach("queen", "d4") },
  },
  {
    id: "rook",
    chapter: "pieces",
    title: { th: "เรือ", en: "The rook" },
    value: { th: "5 แต้ม", en: "5 points" },
    body: [
      {
        th: "เดินตรงตามแถวตั้งหรือแถวนอนกี่ช่องก็ได้",
        en: "Moves any number of squares along a file or a rank.",
      },
      {
        th: "เรือแข็งแรงที่สุดบนแถวที่ไม่มีเบี้ยขวาง และยิ่งแข็งแรงเมื่อเรือสองลำช่วยกันในช่วงท้ายเกม",
        en: "Rooks are strongest on files with no pawns in the way, and stronger still working as a pair in the endgame.",
      },
    ],
    shot: "focusA",
    setup: lone("white_rook_a1", "d4"),
    markers: { moves: reach("rook", "d4") },
  },
  {
    id: "bishop",
    chapter: "pieces",
    title: { th: "บิชอป", en: "The bishop" },
    value: { th: "3 แต้ม", en: "3 points" },
    body: [
      {
        th: "เดินทแยงกี่ช่องก็ได้ จึงอยู่บนช่องสีเดิมตลอดทั้งเกม",
        en: "Moves any number of squares diagonally, so it stays on the same colour all game.",
      },
      {
        th: "แต่ละฝ่ายมีบิชอปช่องขาวหนึ่งตัวและช่องดำหนึ่งตัว สองตัวนี้ช่วยกันคุมได้ทั้งกระดาน",
        en: "Each side has one light-squared and one dark-squared bishop. Together they cover the whole board.",
      },
    ],
    shot: "focusB",
    setup: lone("white_bishop_c1", "d4"),
    markers: { moves: reach("bishop", "d4") },
  },
  {
    id: "knight",
    chapter: "pieces",
    title: { th: "ม้า", en: "The knight" },
    value: { th: "3 แต้ม", en: "3 points" },
    body: [
      {
        th: "เดินเป็นรูปตัว L คือตรงไปสองช่องแล้วหักออกข้างหนึ่งช่อง",
        en: "Moves in an L: two squares straight, then one square to the side.",
      },
      {
        th: "ม้าเป็นตัวเดียวที่กระโดดข้ามหมากตัวอื่นได้ และทุกครั้งที่เดินจะไปลงช่องสีตรงข้ามกับที่ยืนอยู่",
        en: "It is the only piece that can jump over others, and every move lands it on the opposite colour.",
      },
    ],
    shot: "focusA",
    setup: lone("white_knight_g1", "d4"),
    markers: { moves: reach("knight", "d4") },
  },
  {
    id: "pawn",
    chapter: "pieces",
    title: { th: "เบี้ย", en: "The pawn" },
    value: { th: "1 แต้ม", en: "1 point" },
    body: [
      {
        th: "เดินหน้าครั้งละหนึ่งช่อง ยกเว้นตาแรกของเบี้ยแต่ละตัวที่เลือกเดินสองช่องได้",
        en: "Moves forward one square. On its very first move, each pawn may go two.",
      },
      {
        th: "เบี้ยกินในแนวทแยงไปข้างหน้าหนึ่งช่อง (วงสีแดงในภาพ) และเดินถอยหลังไม่ได้",
        en: "Pawns capture one square diagonally forward (the red rings) and can never move backward.",
      },
    ],
    shot: "pawn",
    setup: { white_pawn_e2: "e2", black_pawn_d7: "d3", black_pawn_f7: "f3" },
    markers: { moves: ["e3", "e4"], captures: ["d3", "f3"] },
  },
  {
    id: "castling",
    chapter: "rules",
    title: { th: "การเข้าป้อม", en: "Castling" },
    body: [
      {
        th: "คิงเดินสองช่องไปทางเรือ แล้วเรือข้ามมายืนข้างคิง ทำได้ครั้งเดียวต่อเกม",
        en: "The king moves two squares toward a rook, and the rook hops over to stand beside it. You can castle once per game.",
      },
      {
        th: "ทำได้เมื่อคิงและเรือตัวนั้นยังไม่เคยเดิน ไม่มีหมากขวางระหว่างกัน คิงไม่ได้ถูกรุกอยู่ และไม่เดินผ่านหรือไปหยุดบนช่องที่ถูกโจมตี",
        en: "Only if neither the king nor that rook has moved, nothing stands between them, the king is not in check, and it does not pass through or land on an attacked square.",
      },
    ],
    shot: "kingside",
    setup: {
      white_king_e1: "e1",
      white_rook_h1: "h1",
      white_rook_a1: "a1",
      white_pawn_f2: "f2",
      white_pawn_g2: "g2",
      white_pawn_h2: "h2",
    },
    markers: { moves: ["g1"] },
    steps: [
      {
        san: "O-O",
        note: {
          th: "คิงไปที่ g1 เรือข้ามมาที่ f1 คิงปลอดภัยอยู่หลังกำแพงเบี้ย",
          en: "The king goes to g1 and the rook hops to f1. The king now sits safe behind a wall of pawns.",
        },
        moves: [
          { piece: "white_king_e1", to: "g1", arc: 0.03 },
          { piece: "white_rook_h1", to: "f1", arc: 0.012 },
        ],
        markers: { focus: ["g1", "f1"] },
      },
    ],
  },
  {
    id: "promotion",
    chapter: "rules",
    title: { th: "การเลื่อนขั้น", en: "Promotion" },
    body: [
      {
        th: "เบี้ยที่เดินไปถึงแถวสุดท้ายต้องเปลี่ยนเป็นควีน เรือ บิชอป หรือม้า",
        en: "A pawn that reaches the last rank must become a queen, rook, bishop or knight.",
      },
      {
        th: "ส่วนใหญ่จะเลือกควีน และในเกมเดียวมีควีนได้มากกว่าหนึ่งตัว",
        en: "Most players choose a queen, and you can have more than one queen in a game.",
      },
    ],
    shot: "promotion",
    setup: { white_pawn_e2: "e6" },
    markers: { moves: ["e7"] },
    steps: [
      {
        san: "e7",
        note: {
          th: "เบี้ยเดินหน้าไปทีละช่อง",
          en: "The pawn keeps marching, one square at a time.",
        },
        moves: [{ piece: "white_pawn_e2", to: "e7" }],
        markers: { moves: ["e8"] },
      },
      {
        san: "e8=Q",
        note: {
          th: "ถึงแถวสุดท้ายแล้ว เบี้ยเปลี่ยนเป็นควีนทันที",
          en: "It reaches the last rank and becomes a queen on the spot.",
        },
        moves: [{ piece: "white_pawn_e2", to: "e8" }],
        promote: {
          pawn: "white_pawn_e2",
          into: "white_queen_d1",
          square: "e8",
        },
        markers: { focus: ["e8"] },
      },
    ],
  },
  {
    id: "en-passant",
    chapter: "rules",
    title: { th: "การกินผ่าน", en: "En passant" },
    body: [
      {
        th: "ถ้าเบี้ยฝ่ายตรงข้ามเดินสองช่องจากจุดเริ่ม แล้วมาหยุดข้างเบี้ยของคุณ คุณกินมันได้เหมือนมันเดินมาแค่ช่องเดียว",
        en: "If an enemy pawn moves two squares from its start and lands right beside your pawn, you may capture it as if it had moved only one.",
      },
      {
        th: "ต้องกินทันทีในตาถัดไปเท่านั้น ถ้าปล่อยไปจะหมดสิทธิ์",
        en: "You must do it on the very next move, or the chance is gone.",
      },
    ],
    shot: "enPassant",
    setup: { white_pawn_e2: "e5", black_pawn_d7: "d7" },
    steps: [
      {
        san: "… d5",
        note: {
          th: "เบี้ยดำเดินสองช่อง มาหยุดข้างเบี้ยขาวที่ e5",
          en: "Black's pawn moves two squares and stops beside White's pawn on e5.",
        },
        moves: [{ piece: "black_pawn_d7", to: "d5" }],
        markers: { moves: ["d6"], captures: ["d5"] },
      },
      {
        san: "exd6",
        note: {
          th: "เบี้ยขาวลงที่ d6 และเบี้ยดำที่ d5 ถูกนำออกจากกระดาน",
          en: "White's pawn lands on d6, and Black's pawn on d5 is taken off the board.",
        },
        moves: [{ piece: "white_pawn_e2", to: "d6" }],
        capture: ["black_pawn_d7"],
        markers: { focus: ["d6"] },
      },
    ],
  },
  {
    id: "checkmate",
    chapter: "end",
    title: { th: "รุกและรุกจน", en: "Check and checkmate" },
    body: [
      {
        th: "เมื่อคิงถูกโจมตีเรียกว่ารุก (check) ฝ่ายที่ถูกรุกต้องแก้ทันที: พาคิงหนี เอาหมากมาบัง หรือกินตัวที่รุก",
        en: "A king under attack is in check. The player in check must answer at once: move the king, block the attack, or capture the attacker.",
      },
      {
        th: "ถ้าแก้ไม่ได้เลยคือรุกจน (checkmate) และเกมจบ ลองดูรุกจนใน 4 ตา ที่มือใหม่โดนบ่อยที่สุด",
        en: "If there is no way out, it is checkmate and the game is over. Here is the four-move mate that catches beginners most often.",
      },
    ],
    shot: "mate",
    setup: "start",
    steps: [
      {
        san: "e4",
        note: {
          th: "ขาวเปิดด้วยเบี้ยคิง คุมกลางกระดาน",
          en: "White opens with the king's pawn and claims the centre.",
        },
        moves: [{ piece: "white_pawn_e2", to: "e4" }],
      },
      {
        san: "e5",
        note: { th: "ดำตอบแบบเดียวกัน", en: "Black answers the same way." },
        moves: [{ piece: "black_pawn_e7", to: "e5" }],
      },
      {
        san: "Bc4",
        note: {
          th: "บิชอปเล็งไปที่ f7 ช่องที่มีแค่คิงดำคุ้มกันอยู่",
          en: "The bishop aims at f7, a square only Black's king defends.",
        },
        moves: [{ piece: "white_bishop_f1", to: "c4" }],
        markers: { captures: ["f7"] },
      },
      {
        san: "Nc6",
        note: {
          th: "ดำออกม้า แต่ยังไม่ได้ป้องกัน f7",
          en: "Black develops a knight but leaves f7 as it was.",
        },
        moves: [{ piece: "black_knight_b8", to: "c6" }],
      },
      {
        san: "Qh5",
        note: {
          th: "ควีนมาเล็ง f7 อีกตัว ขาวขู่จะรุกจนในตาหน้า",
          en: "The queen joins the attack on f7. White threatens mate next move.",
        },
        moves: [{ piece: "white_queen_d1", to: "h5" }],
        markers: { captures: ["f7"] },
      },
      {
        san: "Nf6",
        note: {
          th: "ดำไล่ควีนแต่พลาด ควรเดิน g6 หรือ Qe7 เพื่อป้องกัน f7",
          en: "Black attacks the queen but blunders. g6 or Qe7 would have defended f7.",
        },
        moves: [{ piece: "black_knight_g8", to: "f6" }],
        markers: { captures: ["f7"] },
      },
      {
        san: "Qxf7#",
        note: {
          th: "ควีนกินที่ f7 โดยมีบิชอปคุ้มกัน คิงดำถูกรุกและหนีไม่ได้ จบเกม",
          en: "The queen takes on f7, guarded by the bishop. Black's king is in check with nowhere to go. Game over.",
        },
        moves: [{ piece: "white_queen_d1", to: "f7" }],
        capture: ["black_pawn_f7"],
        markers: { captures: ["e8"] },
      },
    ],
  },
  {
    id: "stalemate",
    chapter: "end",
    title: { th: "เสมอ", en: "Draws" },
    body: [
      {
        th: "ถ้าฝ่ายที่ต้องเดินไม่ได้ถูกรุก แต่ไม่มีตาเดินที่ถูกกติกาเหลือเลย เรียกว่าอับ (stalemate) ผลคือเสมอ ในภาพคิงดำที่ a8 ไม่ได้ถูกรุก แต่ทุกช่องรอบตัวถูกโจมตี",
        en: "If the player to move is not in check but has no legal move, it is stalemate and the game is drawn. Here Black's king on a8 is not in check, yet every square around it is attacked.",
      },
      {
        th: "เกมยังเสมอได้อีกหลายทาง: ตกลงเสมอกัน ตำแหน่งเดิมเกิดซ้ำสามครั้ง ไม่มีการกินหรือเดินเบี้ยเลยใน 50 ตา หรือเหลือหมากไม่พอจะรุกจน",
        en: "A game is also drawn by agreement, when the same position comes up three times, after 50 moves with no capture or pawn move, or when neither side has enough pieces left to mate.",
      },
    ],
    shot: "stalemate",
    setup: { black_king_e8: "a8", white_queen_d1: "b6", white_king_e1: "c7" },
    markers: { captures: ["a7", "b7", "b8"], focus: ["a8"] },
  },
];

export const CHAPTERS: { id: string; label: Text }[] = [
  { id: "board", label: { th: "กระดาน", en: "Board" } },
  { id: "king", label: { th: "ตัวหมาก", en: "Pieces" } },
  { id: "castling", label: { th: "กติกาพิเศษ", en: "Special rules" } },
  { id: "checkmate", label: { th: "จบเกม", en: "Ending" } },
];

export const VALUES: [Text, string][] = [
  [{ th: "เบี้ย", en: "Pawn" }, "1"],
  [{ th: "ม้า", en: "Knight" }, "3"],
  [{ th: "บิชอป", en: "Bishop" }, "3"],
  [{ th: "เรือ", en: "Rook" }, "5"],
  [{ th: "ควีน", en: "Queen" }, "9"],
];

export const TIPS: Text[] = [
  {
    th: "คุมกลางกระดานด้วยเบี้ย e และ d ตั้งแต่ตาแรกๆ",
    en: "Claim the centre early with your e- and d-pawns.",
  },
  {
    th: "นำม้ากับบิชอปออกก่อน แล้วค่อยใช้ควีน",
    en: "Bring out knights and bishops before the queen.",
  },
  {
    th: "เข้าป้อมให้เร็ว ก่อนที่กลางกระดานจะเปิด",
    en: "Castle early, before the centre opens up.",
  },
  {
    th: "ก่อนเดินทุกตา ถามตัวเองว่าคู่ต่อสู้ขู่จะทำอะไร",
    en: "Before every move, ask what your opponent is threatening.",
  },
];
