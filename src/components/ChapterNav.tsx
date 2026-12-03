"use client";

import { useSyncExternalStore } from "react";
import { CHAPTERS, LESSONS } from "@/lib/lessons";
import { decode, lessonStore } from "@/lib/timeline";
import { UI, type Lang } from "@/lib/i18n";

const serverCode = () => -100;
const chapterOf = (id: string) => LESSONS.find((l) => l.id === id)?.chapter;

export default function ChapterNav({ lang }: { lang: Lang }) {
  const code = useSyncExternalStore(
    lessonStore.subscribe,
    lessonStore.get,
    serverCode,
  );
  const active = LESSONS[decode(code).lesson]?.chapter;

  return (
    <nav aria-label={UI[lang].lessonsNav}>
      <ul className="flex gap-4 text-sm sm:gap-7 sm:text-base">
        {CHAPTERS.map((c) => {
          const on = chapterOf(c.id) === active;
          return (
            <li key={c.id}>
              <a
                href={`#${c.id}`}
                aria-current={on ? "location" : undefined}
                className={`chapter-link ${on ? "text-highlight" : "text-muted hover:text-ink"}`}
              >
                {c.label[lang]}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
