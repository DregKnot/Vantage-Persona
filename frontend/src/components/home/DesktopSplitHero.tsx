"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./DesktopSplitHero.module.css";

export default function DesktopSplitHero() {
  const section = useRef<HTMLElement>(null);
  const [portrait, setPortrait] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [canRotate, setCanRotate] = useState(false);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 1024px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = true;
    function sync() {
      setCanRotate(mobile.matches && !reduced.matches && !document.hidden && inView);
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    if (section.current) observer.observe(section.current);
    mobile.addEventListener("change", sync);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      observer.disconnect();
      mobile.removeEventListener("change", sync);
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    if (!canRotate || !playing) return;
    const timer = window.setTimeout(() => setPortrait((current) => 1 - current), 7500);
    return () => window.clearTimeout(timer);
  }, [canRotate, playing, portrait]);

  function pick(index: number) {
    setPlaying(false);
    setPortrait(index);
  }

  return (
    <section ref={section} id="hero" className={styles.hero} aria-labelledby="split-hero-title" data-vp-split-hero data-portrait={portrait}>
      <svg className={styles.edgeFilter} aria-hidden="true" width="0" height="0">
        <defs>
          <filter id="vp-dark-edge" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
            <feMorphology in="SourceAlpha" operator="erode" radius="1.05" result="innerAlpha" />
            <feFlood floodColor="#0d0a08" result="umber" />
            <feComposite in="umber" in2="SourceAlpha" operator="in" result="darkEdge" />
            <feComposite in="SourceGraphic" in2="innerAlpha" operator="in" result="interior" />
            <feMerge><feMergeNode in="darkEdge" /><feMergeNode in="interior" /></feMerge>
          </filter>
        </defs>
      </svg>
      <div className={styles.light} aria-hidden="true" />
      <div className={styles.art} aria-hidden="true">
        <Image className={styles.man} src="/desktop-hero/Gemini_Generated_Image_c98cd0fcd1f6dd2d.webp" width={1752} height={2336} alt="" unoptimized loading="eager" fetchPriority="high" />
        <Image className={styles.woman} src="/desktop-hero/Gemini_Generated_Image_07f272500689fd2b.webp" width={1752} height={2336} alt="" unoptimized loading="eager" />
      </div>
      <div className={styles.copy}>
        <Image className={styles.monogram} src="/Vantage-Persona-Brand-Kit/Vantage-Persona-Monogram-Transparent.svg" width={560} height={570} alt="" unoptimized />
        <h1 id="split-hero-title" className={styles.headline} aria-label="Style Beyond Appearance">
          <span>Style Beyond</span>
          <span>Appearance</span>
        </h1>
        <p>Personal styling and photography, shaped around you.</p>
        <a className={styles.cta} href="#services-intro">Explore styling</a>
      </div>
      <div className={styles.controls} role="group" aria-label="Hero portraits">
        <button type="button" aria-label="Show camel portrait" aria-pressed={portrait === 0} onClick={() => pick(0)}>01</button>
        <button type="button" aria-label="Show espresso portrait" aria-pressed={portrait === 1} onClick={() => pick(1)}>02</button>
        <button type="button" className={styles.play} onClick={() => setPlaying((current) => !current)}>{playing ? "Pause" : "Play"}</button>
      </div>
    </section>
  );
}
