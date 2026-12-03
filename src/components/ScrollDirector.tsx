"use client";

import { useEffect } from "react";
import { LESSONS } from "@/lib/lessons";
import { lessonStore, timeline, type ShotName } from "@/lib/timeline";

/** sessionStorage key: scroll position handed over by the language switch */
export const SCROLL_KEY = "chess:scroll";

type Span = { index: number; top: number; height: number };
let spans: Span[] = [];

const stepsOf = (i: number) => LESSONS[i]?.steps?.length ?? 0;

/** Step progress (0..n) for a scroll position inside a step-by-step lesson. */
function stepProgress(span: Span, y: number) {
  const n = stepsOf(span.index);
  if (!n) return 0;
  const local = (y - span.top) / Math.max(span.height - timeline.viewport, 1);
  return Math.min(Math.max(local * (n + 0.5) - 0.15, 0), n);
}

/** Scroll position where step i of lesson `index` has just finished. */
export function scrollForStep(index: number, i: number) {
  const span = spans.find((s) => s.index === index);
  if (!span) return 0;
  const n = stepsOf(index);
  return (
    span.top +
    ((i + 0.85 + 0.15) / (n + 0.5)) *
      Math.max(span.height - timeline.viewport, 1)
  );
}

/** Measures the lesson sections and feeds scroll position to the render loop. Renders nothing. */
export default function ScrollDirector() {
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => {
      const y = window.scrollY;
      timeline.scrollY = y;
      const mid = y + timeline.viewport * 0.5;
      const span = spans.find((s) => mid >= s.top && mid < s.top + s.height);
      timeline.lesson = span ? span.index : -1;
      timeline.q = span ? stepProgress(span, y) : 0;
      // steps shown so far: 0 before the first move starts, then 1..n
      const n = span ? stepsOf(span.index) : 0;
      const shown =
        n && timeline.q >= 0.12
          ? Math.min(Math.floor(timeline.q), n - 1) + 1
          : 0;
      lessonStore.set(timeline.lesson, shown);
    };

    const measure = () => {
      const vh = window.innerHeight;
      timeline.viewport = vh;
      const anchors: { y: number; shot: ShotName }[] = [{ y: 0, shot: "hero" }];
      spans = [];
      document.querySelectorAll<HTMLElement>("[data-lesson]").forEach((el) => {
        const index = Number(el.dataset.lesson);
        const top = el.getBoundingClientRect().top + window.scrollY;
        const height = el.offsetHeight;
        spans.push({ index, top, height });
        const lesson = LESSONS[index];
        anchors.push({ y: top, shot: lesson.shot });
        if (lesson.steps?.length) {
          anchors.push({
            y: top + height - vh,
            shot: lesson.id === "checkmate" ? "mateEnd" : lesson.shot,
          });
        }
      });
      document.querySelectorAll<HTMLElement>("[data-shot]").forEach((el) => {
        anchors.push({
          y: el.getBoundingClientRect().top + window.scrollY,
          shot: el.dataset.shot as ShotName,
        });
      });
      timeline.anchors = anchors.sort((a, b) => a.y - b.y);
      update();
    };

    const onMotion = () => {
      timeline.reducedMotion = motion.matches;
    };

    onMotion();
    measure();

    // arriving from the language switch: return to the same place (both languages share section heights)
    const handed = sessionStorage.getItem(SCROLL_KEY);
    if (handed !== null) {
      sessionStorage.removeItem(SCROLL_KEY);
      window.scrollTo({ top: Number(handed), behavior: "instant" });
      update();
    }
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    motion.addEventListener("change", onMotion);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
      motion.removeEventListener("change", onMotion);
    };
  }, []);

  return null;
}
