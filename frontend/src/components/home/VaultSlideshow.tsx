"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import styles from "./AccessoriesSection.module.css";

type Edit = {
  name: string;
  category: string;
  description: string;
  src: string;
  alt: string;
  position: string;
};

type Destination = { href: string; label: string };

type VaultSlideshowProps = {
  id: string;
  endId: string;
  title: string;
  kicker: string;
  intro: string;
  editorialLabel: string;
  edits: Edit[];
  collection?: Destination;
  back?: Destination;
  inspect?: boolean;
};

const number = (index: number) => String(index + 1).padStart(2, "0");

export default function VaultSlideshow({
  id, endId, title, kicker, intro, editorialLabel, edits, collection, back, inspect = false,
}: VaultSlideshowProps) {
  const runway = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [inspected, setInspected] = useState<Edit | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const openPhoto = (item: Edit) => {
    setInspected(item);
    if (!dialog.current?.open) dialog.current?.showModal();
  };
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
  }, [edits.length]);

  return (
    <section className={`${styles.section}${back ? ` ${styles.lookbook}` : ""}`} id={id} aria-labelledby={`${id}-heading`}>
      <header className={styles.header}>
        <p className={styles.kicker}>Vantage Persona <span aria-hidden="true">/</span> {kicker}</p>
        <h2 id={`${id}-heading`}>{title}</h2>
        <p className={styles.intro}>{intro}</p>
        {collection && <Link className={styles.collectionLink} href={collection.href} prefetch={false}>{collection.label} <span aria-hidden="true">↗</span></Link>}
        {back && <Link className={styles.collectionLink} href={back.href}> <span aria-hidden="true">←</span> {back.label}</Link>}
      </header>

      <div className={styles.runway} ref={runway} style={{ "--edit-count": edits.length } as CSSProperties}>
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
            {inspect && (
              <button type="button" className={styles.inspectFrame} onClick={() => openPhoto(edit)} aria-label={`View full photo: ${edit.name}`} aria-haspopup="dialog">
                <span>View photo <span aria-hidden="true">↗</span></span>
              </button>
            )}
          </div>

          <div className={styles.editorial}>
            <div className={styles.index}><span>{editorialLabel}</span><span>{number(active)} / {number(edits.length - 1)}</span></div>
            <div className={styles.caption}>
              <p className={styles.kicker}>{edit.category}</p>
              <h3>{edit.name}</h3>
              <p className={styles.description}>{edit.description}</p>
            </div>
            <div className={styles.footer}>
              <span><span aria-hidden="true">↕</span> Scroll to explore</span>
              <a href={`#${endId}`}>Skip slideshow</a>
            </div>
          </div>
        </div>
      </div>

      <ul className={styles.stillGallery} aria-label="The accessory edit">
        {edits.map((item) => (
          <li key={item.src}>
            {inspect ? (
              <button type="button" className={styles.inspectStill} onClick={() => openPhoto(item)} aria-label={`View full photo: ${item.name}`} aria-haspopup="dialog">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.src} alt="" loading="lazy" decoding="async" style={{ objectPosition: item.position }} />
              </button>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.src} alt={item.alt} loading="lazy" decoding="async" style={{ objectPosition: item.position }} />
            )}
            <h3>{item.name}</h3>
            <p>{item.description}</p>
          </li>
        ))}
      </ul>
      <div id={endId} className={styles.end} tabIndex={-1} aria-label={`End of ${title} slideshow`} />
      {inspect && (
        <dialog ref={dialog} className={styles.photoDialog} aria-labelledby={`${id}-dialog-title`} onClose={() => setInspected(null)}>
          <button type="button" className={styles.closePhoto} onClick={() => dialog.current?.close()}>Close <span aria-hidden="true">×</span></button>
          {inspected && (
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={inspected.src} alt={inspected.alt} />
              <figcaption id={`${id}-dialog-title`}>{inspected.name}</figcaption>
            </figure>
          )}
        </dialog>
      )}
    </section>
  );
}
