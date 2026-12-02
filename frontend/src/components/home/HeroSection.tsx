"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import edits from "./styling-edits.json";
import styles from "./HeroSection.module.css";

const total = edits.length;
const half = Math.floor(total / 2);
const slideTime = 680;
const wrap = (value: number) => ((value % total) + total) % total;
const slot = (center: number, index: number) => wrap(center - index + half) - half;

export default function HeroSection() {
  const stage = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(0);
  const [spotlight, setSpotlight] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(false);
  const [inView, setInView] = useState(true);
  const [announcement, setAnnouncement] = useState("");
  const active = edits[spotlight];

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    function preferenceChanged() {
      setReduced(media.matches);
      setPaused(media.matches);
    }
    function visibilityChanged() {
      setVisible(!document.hidden);
    }
    preferenceChanged();
    visibilityChanged();
    media.addEventListener("change", preferenceChanged);
    document.addEventListener("visibilitychange", visibilityChanged);
    const observer = typeof IntersectionObserver === "function"
      ? new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
      : null;
    if (stage.current) observer?.observe(stage.current);
    return () => {
      observer?.disconnect();
      media.removeEventListener("change", preferenceChanged);
      document.removeEventListener("visibilitychange", visibilityChanged);
    };
  }, []);

  useEffect(() => {
    if (paused || !inView || !visible) return;
    const timer = window.setTimeout(() => setPosition(wrap(position + 1)), 4000);
    return () => window.clearTimeout(timer);
  }, [paused, inView, visible, position]);

  useEffect(() => {
    const timer = window.setTimeout(() => setSpotlight(position), reduced ? 0 : slideTime / 2);
    return () => window.clearTimeout(timer);
  }, [position, reduced]);

  function select(direction: number) {
    const next = wrap(position + direction);
    setPosition(next);
    setAnnouncement(`The ${edits[next].name} Edit. ${edits[next].description}`);
  }

  return (
    <section id="hero" className={styles.hero} aria-labelledby="styling-headline">
      <div className={styles.backdrop} aria-hidden="true">
        <div className={styles.atrium} />
        <div className={styles.vignette} />
        <svg className={styles.orbits} viewBox="0 0 1600 900" fill="none">
          <circle cx="800" cy="450" r="540" stroke="rgba(255,235,205,.22)" strokeDasharray="4 8" />
          <circle cx="800" cy="450" r="420" stroke="rgba(214,192,151,.28)" strokeWidth="1.2" />
          <ellipse cx="800" cy="450" rx="660" ry="310" transform="rotate(-12 800 450)" stroke="rgba(255,255,255,.15)" />
          <path d="M800 40v820" stroke="rgba(255,255,255,.08)" />
        </svg>
      </div>
      <div className={styles.glass}>
        <div ref={stage} className={styles.stage} aria-hidden="true">
          <div className={styles.wordmark}>Vantage Persona</div>
          {edits.map((edit, index) => {
            const offset = slot(position, index);
            const depth = Math.abs(slot(spotlight, index));
            const src = `/styling-edits/${edit.file}`;
            return (
              <div key={edit.file} className={styles.figure} data-depth={depth}
                data-hidden={Math.abs(offset) > 3}
                style={{ "--x": `${offset * 100 - 50}%`, "--portrait": `url('${src}')` } as CSSProperties}>
                <div className={styles.bust}>
                  <Image src={src} width={edit.width} height={edit.height} alt="" draggable={false}
                    unoptimized loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : "auto"} />
                </div>
              </div>
            );
          })}
        </div>
        <div className={styles.edition}>
          <div className={styles.caption}>
            <span className={styles.counter}>{String(spotlight + 1).padStart(2, "0")} / {total}</span>
            <h2>The <i>{active.name}</i> Edit</h2>
            <span className={styles.sr}>{active.description}</span>
          </div>
          <div className={styles.controls}>
            <button type="button" onClick={() => select(-1)} aria-label="Previous edit"><svg viewBox="0 0 20 20"><path d="m12.5 4-6 6 6 6" /></svg></button>
            <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Play automatic switching" : "Pause automatic switching"}><svg viewBox="0 0 20 20"><path d={paused ? "M6 3.5 15 10 6 16.5Z" : "M7 4v12M13 4v12"} /></svg></button>
            <button type="button" onClick={() => select(1)} aria-label="Next edit"><svg viewBox="0 0 20 20"><path d="m7.5 4 6 6-6 6" /></svg></button>
          </div>
          <span className={styles.sr} role="status">{announcement}</span>
        </div>
        <div className={styles.brief}>
          <h1 id="styling-headline">Beyond <i>the outfit.</i></h1>
          <div>
            <p>Style is personal. So are we.</p>
            <p className={styles.promise}>Personal styling for who you are and who you want to become.</p>
            <Link href="/appointment">Discover Your Persona</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
