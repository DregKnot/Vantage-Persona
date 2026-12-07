"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./AccessoriesSection.module.css";

const edits = [
  { name: "Precision Timepieces", category: "Horology & Calibers", description: "Automatic movements, sapphire crystals & chronographs.", src: "/pictures/Jewelries/Watches/nikola-gladovic-IdbFOMaGZAU-unsplash.webp", alt: "Steel wristwatch on dark timber", position: "50% 68%" },
  { name: "Architectural Bags", category: "Haute Leathercraft", description: "Full-grain calfskin, structured silhouettes & weekender carry.", src: "/pictures/Bags/pexels-media-4830930.webp", alt: "Structured purple handbag surrounded by flowers", position: "50% 58%" },
  { name: "Signet & Band Rings", category: "Precious Metals", description: "Hand-cast sterling, sovereign crests & sculpted gold.", src: "/pictures/Jewelries/pexels-media-5737277.webp", alt: "Stacked gold bands in warm light", position: "50% 50%" },
  { name: "Nappa Leather Gloves", category: "Sartorial Leather", description: "Hand-stitched seams, cashmere lining & bespoke driving cuts.", src: "/pictures/Assesories/Gloves/bec5be3f-dea9-49b8-8454-ad7ca62433b1.webp", alt: "Gloves from the Vantage Persona accessories edit", position: "50% 50%" },
  { name: "Bracelets & Chains", category: "Fine Jewelry", description: "Cuban links, textured silver & minimalist chokers.", src: "/pictures/Jewelries/pexels-media-7541806.webp", alt: "Jewelry from the bracelets and chains edit", position: "50% 50%" },
  { name: "Headwear & Sculpted Eyewear", category: "Bespoke Optics & Crowns", description: "Hand-finished acetate, UV lenses & structured brimwear.", src: "/pictures/Assesories/Headwear&Eyewear/hameen-reynolds-uRjR7_nI50A-unsplash.webp", alt: "Eyewear from the Vantage Persona accessories edit", position: "50% 50%" },
];

const number = (index: number) => String(index + 1).padStart(2, "0");

export default function AccessoriesSection() {
  const runway = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const edit = edits[active];

  useEffect(() => {
    const region = runway.current;
    const pin = stage.current;
    const rail = track.current;
    if (!region || !pin || !rail) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let lastIndex = 0;
    let lastX = -1;

    const update = () => {
      frame = 0;
      if (reduced.matches) {
        rail.style.removeProperty("transform");
        lastX = -1;
        return;
      }
      const inset = parseFloat(getComputedStyle(pin).top) || 0;
      const distance = region.offsetHeight - pin.offsetHeight;
      if (distance <= 0) return;
      const fraction = Math.max(0, Math.min(1, (inset - region.getBoundingClientRect().top) / distance));
      const position = fraction * edits.length;
      // Track is one frame wide. The closing image repeats the first edit.
      // No CSS transition or timer: the page's scroll position owns the motion.
      const x = position * 100;
      if (x !== lastX) {
        rail.style.transform = `translate3d(-${x}%, 0, 0)`;
        lastX = x;
      }
      const index = Math.round(position) % edits.length;
      if (index !== lastIndex) {
        lastIndex = index;
        setActive(index);
      }
    };

    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const resize = new ResizeObserver(queue);
    resize.observe(region);
    resize.observe(pin);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    reduced.addEventListener("change", queue);
    queue();

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      reduced.removeEventListener("change", queue);
    };
  }, []);

  return (
    <section className={styles.section} id="section-3" aria-labelledby="section-3-heading">
      <header className={styles.header}>
        <p className={styles.kicker}>Vantage Persona <span aria-hidden="true">/</span> Vault &amp; Ornamentation</p>
        <h2 id="section-3-heading">The Curated Vault</h2>
        <p className={styles.intro}>An ensemble is conceived in fabric, but immortalized in detail.</p>
      </header>

      <div className={styles.runway} ref={runway} style={{ "--edit-count": edits.length } as React.CSSProperties}>
        <div className={styles.stage} ref={stage}>
          <div className={styles.frame}>
            <div className={styles.track} ref={track}>
              {[...edits, edits[0]].map((item, index) => (
                <figure className={styles.slide} key={index} aria-hidden={index === edits.length || index !== active}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.src} alt={index === edits.length ? "" : item.alt} loading="lazy" decoding="async" style={{ objectPosition: item.position }} />
                </figure>
              ))}
            </div>
          </div>

          <div className={styles.editorial}>
            <div className={styles.index}><span>THE ACCESSORY EDIT</span><span>{number(active)} / {number(edits.length - 1)}</span></div>
            <div className={styles.caption}>
              <p className={styles.kicker}>{edit.category}</p>
              <h3>{edit.name}</h3>
              <p className={styles.description}>{edit.description}</p>
            </div>
            <div className={styles.footer}>
              <span><span aria-hidden="true">↕</span> Scroll to explore</span>
              <a href="#vault-end">Skip slideshow</a>
            </div>
          </div>
        </div>
      </div>

      <ul className={styles.stillGallery} aria-label="The accessory edit">
        {edits.map((item) => (
          <li key={item.src}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.src} alt={item.alt} loading="lazy" decoding="async" style={{ objectPosition: item.position }} />
            <h3>{item.name}</h3>
            <p>{item.description}</p>
          </li>
        ))}
      </ul>
      <div id="vault-end" className={styles.end} tabIndex={-1} aria-label="End of accessories slideshow" />
    </section>
  );
}
