"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./EditorialRotation.module.css";

const looks = {
  occasion: ["/pictures/clothing_section/pexels-begum-bodur-49915278-34188117.webp", "Woman in a black dress at an ornate doorway", "Occasion"],
  work: ["/pictures/Cooperate/khalid-boutchich-IG89ai-3Fc8-unsplash.webp", "Man in a tailored blue blazer", "Work"],
  everyday: ["/pictures/clothing_section/pexels-addy-bronzzz-264850064-14564831.webp", "Man in a brown coat and white scarf", "Everyday"],
  evening: ["/pictures/clothing_section/pexels-mahdibafande-11673061.webp", "Evening portrait in a pale shirt", "After Dark"],
} as const;

const spreads = [
  ["occasion", "work", "everyday"],
  ["work", "everyday", "evening"],
] as const;

export default function EditorialRotation() {
  const root = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [preload, setPreload] = useState(false);
  const [activeTab, setActiveTab] = useState(true);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(motion.matches);
    const syncTab = () => setActiveTab(!document.hidden);
    sync();
    syncTab();
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", syncTab);
    const observer = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => {
          setVisible(entry.isIntersecting);
          if (entry.isIntersecting) setPreload(true);
        }, { threshold: 0.5 })
      : null;
    if (root.current) observer?.observe(root.current);
    return () => {
      observer?.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", syncTab);
    };
  }, []);

  useEffect(() => {
    if (!visible || paused || reduced || !activeTab) return;
    const timer = window.setTimeout(() => setFrame(1 - frame), 8000);
    return () => window.clearTimeout(timer);
  }, [activeTab, frame, paused, reduced, visible]);

  return (
    <div ref={root} className={styles.editorial} data-editorial-frame={frame}>
      <div className={styles.spread}>
        {[0, 1, 2].map(slot => (
          <figure className={styles.slot} key={slot}>
            <div className={styles.mat}>
              {spreads.map((spread, i) => {
                const id = spread[slot];
                const [src, alt] = looks[id];
                return (
                  <div key={id} className={styles.plate} data-look={id}
                    data-current={frame === i} aria-hidden={frame !== i}>
                    {(i === 0 || preload || frame === i) &&
                      <img src={src} alt={alt} loading={i === 0 ? "lazy" : "eager"} decoding="async" />}
                  </div>
                );
              })}
            </div>
            <figcaption>{looks[spreads[frame][slot]][2]}</figcaption>
          </figure>
        ))}
      </div>
      <div className={styles.controls}>
        <button type="button" onClick={() => { setPaused(true); setFrame(1 - frame); }}>
          Change photographs <span aria-hidden="true">→</span>
        </button>
        {!reduced && <button type="button" onClick={() => setPaused(!paused)}>
          {paused ? "Resume" : "Pause"}
        </button>}
      </div>
    </div>
  );
}
