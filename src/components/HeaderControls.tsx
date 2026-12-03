"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { UI, type Lang } from "@/lib/i18n";
import { applyTheme, themeStore } from "@/lib/theme";
import { SCROLL_KEY } from "./ScrollDirector";

/**
 * Language switch and theme toggle. The switch is a full page load (so the old language's 3D stage is not kept
 * alive in the background) and hands the scroll position to the next page, which puts the reader back in place.
 */
export default function HeaderControls({ lang }: { lang: Lang }) {
  const theme = useSyncExternalStore(
    themeStore.subscribe,
    themeStore.get,
    themeStore.getServer,
  );
  const t = UI[lang];
  const other: Lang = lang === "th" ? "en" : "th";
  const next = theme === "dark" ? "light" : "dark";

  // keep <html data-theme> in step with the store even if React re-renders the root element
  useLayoutEffect(applyTheme, [theme]);

  return (
    <div className="flex items-center gap-2">
      <a
        href={`/${other}`}
        onClick={() =>
          sessionStorage.setItem(SCROLL_KEY, String(Math.round(window.scrollY)))
        }
        hrefLang={other}
        lang={other}
        aria-label={t.otherLangLabel}
        className="control"
      >
        {t.otherLang}
      </a>
      <button
        type="button"
        className="control control-icon"
        aria-label={theme === "dark" ? t.toLight : t.toDark}
        onClick={() => themeStore.set(next)}
      >
        {theme === "dark" ? (
          // sun: shown in the dark theme, switches to light
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            aria-hidden
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          >
            <circle cx="12" cy="12" r="4.2" />
            <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
          </svg>
        ) : (
          // moon: shown in the light theme, switches to dark
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            aria-hidden
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          >
            <path d="M19.5 14.6A7.6 7.6 0 0 1 9.4 4.5a7.6 7.6 0 1 0 10.1 10.1Z" />
          </svg>
        )}
      </button>
    </div>
  );
}
