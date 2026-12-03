"use client";

import dynamic from "next/dynamic";
import { useProgress } from "@react-three/drei";
import { useCallback, useEffect, useState } from "react";
import { UI, type Lang } from "@/lib/i18n";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

export default function SceneLayer({ lang }: { lang: Lang }) {
  const [ready, setReady] = useState(false);
  const [mobile, setMobile] = useState(false);
  const { progress } = useProgress();
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return (
    <>
      <div className="pointer-events-none fixed inset-0 z-0">
        <Scene onReady={onReady} mobile={mobile} />
      </div>
      <div
        role="status"
        aria-live="polite"
        className={`loader fixed inset-0 z-30 flex items-center justify-center bg-ground transition-opacity duration-700 ${
          ready ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <p className="font-display text-xl text-ink">
          {UI[lang].loading}{" "}
          <span className="text-accent tabular-nums">
            {Math.round(progress)}%
          </span>
        </p>
      </div>
    </>
  );
}
