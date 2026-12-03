"use client";

import { useSyncExternalStore } from "react";
import { LESSONS, type LessonStep } from "@/lib/lessons";
import { UI, type Lang } from "@/lib/i18n";
import { decode, lessonStore, timeline } from "@/lib/timeline";
import { scrollForStep } from "./ScrollDirector";

const serverCode = () => -100;

/** Rows of a scoresheet: white and black moves side by side when the lesson is a game from move one. */
function rows(steps: LessonStep[], paired: boolean) {
  if (!paired)
    return steps.map((s, i) => ({
      number: null as number | null,
      cells: [{ step: s, i }],
    }));
  const out: {
    number: number | null;
    cells: { step: LessonStep; i: number }[];
  }[] = [];
  steps.forEach((step, i) => {
    if (i % 2 === 0) out.push({ number: i / 2 + 1, cells: [] });
    out[out.length - 1].cells.push({ step, i });
  });
  return out;
}

/** Sticky text for a lesson that plays out move by move as the reader scrolls. */
export default function StepPanel({
  index,
  lang,
}: {
  index: number;
  lang: Lang;
}) {
  const code = useSyncExternalStore(
    lessonStore.subscribe,
    lessonStore.get,
    serverCode,
  );
  const lessonOnScreen = decode(code).lesson;
  const lesson = LESSONS[index];
  const t = UI[lang];
  const title = lesson.title[lang];
  const steps = lesson.steps ?? [];
  const n = steps.length;
  const shown =
    lessonOnScreen === index
      ? decode(code).step
      : lessonOnScreen > index
        ? n
        : 0;
  const current = shown > 0 ? steps[shown - 1] : null;

  const go = (i: number) =>
    window.scrollTo({
      top: scrollForStep(index, i),
      behavior: timeline.reducedMotion ? "auto" : "smooth",
    });

  return (
    <div className="reading col-span-full md:col-span-6 lg:col-span-5">
      <p className="text-sm text-accent">
        {t.lessonOf(index + 1, LESSONS.length)}
      </p>
      <h2 className="display-2 mt-2">{title}</h2>
      {lesson.body.map((p) => (
        <p
          key={p.th}
          className="measure mt-3 text-[0.9375rem] leading-[1.7] text-ink/90 md:mt-4 md:text-[1.0625rem] md:leading-[1.8] short:mt-3 short:text-[0.9375rem] short:leading-[1.7]"
        >
          {p[lang]}
        </p>
      ))}

      <div className="step-card mt-5 md:mt-8 short:mt-5" aria-live="polite">
        {current ? (
          <>
            <p className="text-sm text-muted">
              {n > 1 ? t.moveOf(shown, n) : t.theMove}
            </p>
            <p className="san mt-1">{current.san}</p>
            <p className="measure mt-2 min-h-[3.4em] text-ink md:mt-3 short:mt-1.5">
              {current.note[lang]}
            </p>
          </>
        ) : (
          <>
            <p className="text-sm text-muted">{t.moveCount(n)}</p>
            <p className="san san-idle mt-1">{t.scrollToPlay}</p>
            <p className="measure mt-2 min-h-[3.4em] text-ink/70 md:mt-3 short:mt-1.5">
              {t.scrollNote}
            </p>
          </>
        )}
      </div>

      {n > 1 && (
        <nav
          aria-label={t.movesIn(title)}
          className="scoresheet mt-6 hidden md:block short:mt-4"
        >
          <ol>
            {rows(steps, n > 3).map((row, r) => (
              <li key={r} className="flex items-baseline gap-5 short:gap-2">
                {row.number !== null && (
                  <span className="w-6 text-sm text-muted tabular-nums">
                    {row.number}.
                  </span>
                )}
                {row.cells.map(({ step, i }) => (
                  <button
                    key={i}
                    type="button"
                    className="move min-w-[5.5rem] text-left short:min-w-0"
                    aria-current={shown === i + 1 ? "step" : undefined}
                    onClick={() => go(i)}
                  >
                    {step.san}
                  </button>
                ))}
              </li>
            ))}
          </ol>
        </nav>
      )}
    </div>
  );
}
