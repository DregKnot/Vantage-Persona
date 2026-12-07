"use client";

import { createElement, useEffect, useRef } from "react";
import styles from "./VisionSection.module.css";

const assets = "/atelier-20261207";
const element = "vp-atelier-20261207";

export default function AtelierExperience() {
  const section = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = section.current;
    if (!target || customElements.get(element)) return;
    let observer: IntersectionObserver | undefined;
    const load = () => {
      observer?.disconnect();
      if (document.getElementById("vp-atelier-loader")) return;
      const loader = document.createElement("script");
      loader.id = "vp-atelier-loader";
      loader.src = assets + "/experience.js";
      loader.async = true;
      loader.onerror = () => loader.remove();
      document.head.append(loader);
    };
    if (!("IntersectionObserver" in window)) load();
    else {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) load();
      }, { rootMargin: "550px 0px" });
      observer.observe(target);
    }
    return () => observer?.disconnect();
  }, []);

  return (
    <div className={styles.atelierExperience} id="making-of-a-presence" ref={section}>
      {createElement(element, null, (
        <div className={styles.atelierPlaceholder}>
          <div>
            <p>The Atelier</p>
            <h4>The Making<br />of a Presence.</h4>
            <p>Choose a shard to see how a look is made.</p>
          </div>
          {/* Exact frame also used by the animated experience. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={assets + "/poster.png"} alt="Five looks beneath a single cracked glass pane." width={675} height={675} loading="lazy" decoding="async" />
        </div>
      ))}
    </div>
  );
}
