export const LANGS = ["th", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "th";

export const hasLang = (value: string): value is Lang =>
  (LANGS as readonly string[]).includes(value);

/** A string in every language the site speaks. */
export type Text = Record<Lang, string>;

/** Interface copy that is not part of a lesson. */
export const UI = {
  th: {
    title: "เรียนหมากรุกสากล ตั้งแต่ตาแรกจนรุกจน",
    description:
      "บทเรียนหมากรุกสากลสำหรับมือใหม่บนกระดาน 3 มิติ: ชื่อช่อง วิธีเดินของหมากทุกตัว การเข้าป้อม การเลื่อนขั้น การกินผ่าน รุกจน และการเสมอ",
    /** headline lines, each split into phrases that must not break apart */
    heroLines: [
      ["เรียนหมากรุก", "สากล"],
      ["ตั้งแต่ตาแรก", "จนรุกจน"],
    ],
    phraseGap: "",
    heroBody:
      "สิบสามบทสั้นๆ บนกระดานจริง เลื่อนลงทีละบทแล้วดูหมากเดินให้เห็นตรงหน้า ตั้งแต่ชื่อช่อง วิธีเดินของหมากทั้งหกชนิด กติกาพิเศษสามข้อ ไปจนถึงวิธีที่เกมจบ",
    start: "เริ่มบทแรก",
    lessonOf: (i: number, n: number) => `บทที่ ${i} จาก ${n}`,
    pieceValue: "ค่าของหมาก",
    legendLabel: "สัญลักษณ์บนกระดาน",
    legendMoves: "ช่องที่เดินไปได้",
    legendCaptures: "ช่องที่กินได้",
    legendAttacked: "ช่องที่ถูกโจมตี",
    legendFocus: "ช่องที่พูดถึง",
    moveOf: (i: number, n: number) => `ตาที่ ${i} จาก ${n}`,
    theMove: "ดูการเดิน",
    moveCount: (n: number) => `${n} ตา`,
    scrollToPlay: "เลื่อนลงเพื่อเดิน",
    scrollNote: "หมากจะเดินบนกระดานตามจังหวะที่คุณเลื่อนหน้าจอ",
    movesIn: (title: string) => `ตาเดินในบท${title}`,
    nextTitle: "พร้อมลงเล่นเกมแรกแล้ว",
    nextBody: "ข้อแนะนำสี่ข้อที่ช่วยมือใหม่ได้มากที่สุดในช่วงเปิดเกม",
    valuesTitle: "ค่าของหมากโดยประมาณ",
    valuesNote: "หน่วยเป็นแต้ม ใช้ชั่งใจก่อนแลกหมาก เช่น ม้าหนึ่งตัวแลกเบี้ยสามตัวถือว่าพอๆ กัน",
    points: "แต้ม",
    review: "ทบทวนตั้งแต่บทแรก",
    download: "ดาวน์โหลดโมเดล 3D",
    lessonsNav: "บทเรียน",
    loading: "กำลังจัดกระดาน",
    toLight: "เปลี่ยนเป็นธีมสว่าง",
    toDark: "เปลี่ยนเป็นธีมมืด",
    otherLang: "EN",
    otherLangLabel: "Read in English",
  },
  en: {
    title: "Learn chess, from the first move to checkmate",
    description:
      "Chess for beginners on a 3D board: square names, how every piece moves, castling, promotion, en passant, checkmate and draws.",
    heroLines: [["Learn chess,"], ["from the first move", "to checkmate"]],
    phraseGap: " ",
    heroBody:
      "Thirteen short lessons on a real board. Scroll through them one at a time and watch the pieces move in front of you: square names, how all six pieces move, three special rules, and how a game ends.",
    start: "Start lesson one",
    lessonOf: (i: number, n: number) => `Lesson ${i} of ${n}`,
    pieceValue: "Value",
    legendLabel: "Board markings",
    legendMoves: "Squares it can move to",
    legendCaptures: "Squares it can capture on",
    legendAttacked: "Attacked squares",
    legendFocus: "Squares in the text",
    moveOf: (i: number, n: number) => `Move ${i} of ${n}`,
    theMove: "The move",
    moveCount: (n: number) => (n === 1 ? "1 move" : `${n} moves`),
    scrollToPlay: "Scroll to play",
    scrollNote: "The pieces move on the board as you scroll.",
    movesIn: (title: string) => `Moves in ${title}`,
    nextTitle: "Ready for your first game",
    nextBody: "Four habits that help beginners most in the opening.",
    valuesTitle: "Rough piece values",
    valuesNote:
      "In points. Use them to judge a trade: a knight for three pawns is about even.",
    points: "points",
    review: "Review from lesson one",
    download: "Download the 3D model",
    lessonsNav: "Lessons",
    loading: "Setting the board",
    toLight: "Switch to light theme",
    toDark: "Switch to dark theme",
    otherLang: "ไทย",
    otherLangLabel: "อ่านเป็นภาษาไทย",
  },
} satisfies Record<Lang, unknown>;

export type Copy = (typeof UI)[Lang];
