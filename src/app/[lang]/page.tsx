import { notFound } from "next/navigation";
import StepPanel from "@/components/StepPanel";
import { hasLang, UI, type Lang } from "@/lib/i18n";
import { LESSONS, TIPS, VALUES, type Lesson } from "@/lib/lessons";

/** Explains the marks drawn on the board for this lesson. */
function Legend({ lesson, lang }: { lesson: Lesson; lang: Lang }) {
  const t = UI[lang];
  const m = lesson.markers ?? {};
  const stalemate = lesson.id === "stalemate";
  const items = [
    m.moves?.length && { key: "moves", label: t.legendMoves },
    m.captures?.length && {
      key: "captures",
      label: stalemate ? t.legendAttacked : t.legendCaptures,
    },
    m.focus?.length && !stalemate && { key: "focus", label: t.legendFocus },
  ].filter(Boolean) as { key: string; label: string }[];
  if (!items.length) return null;
  return (
    <ul className="legend mt-7" aria-label={t.legendLabel}>
      {items.map((it) => (
        <li key={it.key}>
          <span className={`mark mark-${it.key}`} aria-hidden />
          {it.label}
        </li>
      ))}
    </ul>
  );
}

function StaticLesson({
  lesson,
  index,
  lang,
}: {
  lesson: Lesson;
  index: number;
  lang: Lang;
}) {
  const t = UI[lang];
  return (
    <section
      id={lesson.id}
      data-lesson={index}
      aria-labelledby={`${lesson.id}-title`}
      className="flex min-h-svh items-end pb-[9vh] md:items-center md:pb-0"
    >
      <div className="page-grid">
        <div className="reading col-span-full md:col-span-6 lg:col-span-5">
          <p className="text-sm text-accent">
            {t.lessonOf(index + 1, LESSONS.length)}
          </p>
          <h2 id={`${lesson.id}-title`} className="display-2 mt-2">
            {lesson.title[lang]}
          </h2>
          {lesson.body.map((p) => (
            <p key={p.th} className="measure mt-4 text-ink/90">
              {p[lang]}
            </p>
          ))}
          {lesson.value && (
            <p className="value mt-7">
              <span className="text-muted">{t.pieceValue}</span>
              <span className="text-highlight">{lesson.value[lang]}</span>
            </p>
          )}
          <Legend lesson={lesson} lang={lang} />
        </div>
      </div>
    </section>
  );
}

function StepLesson({
  lesson,
  index,
  lang,
}: {
  lesson: Lesson;
  index: number;
  lang: Lang;
}) {
  const n = lesson.steps?.length ?? 0;
  return (
    <section
      id={lesson.id}
      data-lesson={index}
      aria-label={lesson.title[lang]}
      className="relative"
      style={{ height: `${n * 60 + 120}svh` }}
    >
      <div className="sticky top-0 flex h-svh items-end pb-[7vh] md:items-center-safe md:py-20 short:pt-20 short:pb-4">
        <div className="page-grid">
          <StepPanel index={index} lang={lang} />
        </div>
      </div>
    </section>
  );
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  const t = UI[lang];

  return (
    <main id="top" className="relative z-10">
      <section className="flex min-h-svh items-end pb-[12vh] md:items-center md:pb-0">
        <div className="page-grid">
          <div className="reading col-span-full md:col-span-7 lg:col-span-6">
            <h1 className="display-1">
              {/* break only between these phrases: Thai has no spaces between words */}
              {t.heroLines.map((line) => (
                <span key={line.join()} className="block">
                  {line.map((phrase, i) => (
                    <span key={phrase} className="phrase">
                      {phrase}
                      {i < line.length - 1 && t.phraseGap}
                    </span>
                  ))}
                </span>
              ))}
            </h1>
            <p className="mt-6 max-w-[34rem] text-lg text-ink/90">
              {t.heroBody}
            </p>
            <div className="mt-8">
              <a className="btn btn-accent" href="#board">
                {t.start}
              </a>
            </div>
          </div>
        </div>
      </section>

      {LESSONS.map((lesson, i) =>
        lesson.steps?.length ? (
          <StepLesson key={lesson.id} lesson={lesson} index={i} lang={lang} />
        ) : (
          <StaticLesson key={lesson.id} lesson={lesson} index={i} lang={lang} />
        ),
      )}

      <section
        id="next"
        data-shot="finale"
        aria-labelledby="next-title"
        className="flex min-h-svh items-end pt-24 pb-[10vh] md:items-center md:pb-0"
      >
        <div className="page-grid">
          <div className="reading col-span-full md:col-span-7 lg:col-span-6">
            <h2 id="next-title" className="display-2">
              {t.nextTitle}
            </h2>
            <p className="measure mt-4 text-ink/90">{t.nextBody}</p>
            <ul className="tips mt-5">
              {TIPS.map((tip) => (
                <li key={tip.th}>{tip[lang]}</li>
              ))}
            </ul>
            <h3 className="mt-9 text-ink">{t.valuesTitle}</h3>
            <p className="measure mt-1 text-sm text-muted">{t.valuesNote}</p>
            <dl className="values mt-4">
              {VALUES.map(([piece, points]) => (
                <div key={piece.th}>
                  <dt>{piece[lang]}</dt>
                  <dd>
                    {points}
                    <span className="sr-only"> {t.points}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-9 flex flex-wrap gap-3 pb-6">
              <a className="btn btn-accent" href="#board">
                {t.review}
              </a>
              <a
                className="btn btn-line"
                href="/models/luxury_chess.glb"
                download
              >
                {t.download}
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
