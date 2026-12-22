"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import stories from "./studio-stories.json";
import "./StudioPhotoWall.css";

type Print = {
  title: string;
  text: string;
  art?: { file: string; width: number; height: number; box: string };
  src?: string;
  tall?: boolean;
  wide?: boolean;
  detail?: boolean;
};

const collections: { name: string; series: string; photos: Print[] }[] = stories;
const defaultCollection = 1;

function PhotoPrint({ photo, thumb = false }: { photo: Print; thumb?: boolean }) {
  if (photo.src) {
    return <img className="full-photo" alt={thumb ? "" : photo.title} src={photo.src} loading={thumb ? "lazy" : "eager"} decoding="async" />;
  }
  if (!photo.art) return null;
  const { file, width, height, box } = photo.art;
  return (
    <svg viewBox={box}
      preserveAspectRatio={thumb && !photo.detail && file.endsWith("/story.webp") ? "xMidYMin slice" : "xMidYMid slice"}
      aria-hidden={thumb ? true : undefined} role={thumb ? undefined : "img"}
      aria-label={thumb ? undefined : photo.title}>
      <image href={file} width={width} height={height} preserveAspectRatio="none" />
    </svg>
  );
}

export default function StudioPhotoWall() {
  const section = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const [ready, setReady] = useState(false);
  const [setIndex, setSetIndex] = useState(defaultCollection);
  const [hasChanged, setHasChanged] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const collection = collections[setIndex];
  const photo = selected === null ? null : collection.photos[selected];
  const isOpen = photo !== null;

  useEffect(() => {
    const node = section.current;
    if (!node || typeof IntersectionObserver !== "function") {
      const timer = window.setTimeout(() => setReady(true), 0);
      return () => window.clearTimeout(timer);
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setReady(true);
        observer.disconnect();
      }
    }, { rootMargin: "650px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const node = dialog.current;
    if (!isOpen || !node) return;
    if (!node.open) node.showModal();
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = oldOverflow;
      if (node.open) node.close();
    };
  }, [isOpen]);

  function step(by: number) {
    const count = collection.photos.length;
    setSelected((current) => current === null ? null : (current + by + count) % count);
  }

  function frame(item: Print, i: number) {
    return (
      <button key={item.title} className={item.wide ? "frame panorama" : "frame"} type="button"
        aria-label={`Open photo story: ${item.title}`}
        onClick={(event) => {
          trigger.current = event.currentTarget;
          setReady(true);
          setSelected(i);
        }}>
        <span className="tile">{ready ? <PhotoPrint photo={item} thumb /> : null}</span>
      </button>
    );
  }

  return (
    <section ref={section} id="studio-location" className="vp-angled-studio"
      data-room-ready={ready} aria-labelledby="vp-studio-title">
      <div className="room">
        <div className="wall" role="group" aria-label={`${collection.name} photo wall`} data-set={setIndex}>
          {frame(collection.photos[0], 0)}
          <div className={setIndex === defaultCollection ? "wall-side" : "wall-side short"}>
            {collection.photos.slice(1).map((item, i) => frame(item, i + 1))}
          </div>
        </div>
        <div className="studio-copy">
          <p className="eyebrow">Studio &amp; Location</p>
          <h2 id="vp-studio-title">Something you’d like to capture?</h2>
          <p className="studio-lead">
            We also offer photoshoots for individuals, couples, and families. Book a session
            on its own, or include styling if you’d like us to help with your look.
          </p>
          <div className="filters" role="group" aria-label="Photo collections">
            {collections.map(({ name }, i) => (
              <button key={name} type="button" aria-pressed={i === setIndex}
                onClick={() => {
                  setReady(true);
                  setSetIndex(i);
                  setHasChanged(true);
                }}>{name}</button>
            ))}
          </div>
          <Link href="/gallery" className="gallery" aria-label="Explore Vantage Persona Photoshoots gallery">Explore Photoshoots</Link>
          <div className="wall-status" role="status">
            {hasChanged ? `${collection.name} collection. ${collection.photos.length} framed photos.` : ""}
          </div>
        </div>
      </div>
      <dialog ref={dialog} className="story-dialog" data-wide={!!photo?.wide} data-tall={!!photo?.tall}
        data-lenis-prevent aria-labelledby="vp-studio-story-title"
        onClose={() => {
          setSelected(null);
          trigger.current?.focus({ preventScroll: true });
        }}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          if (event.clientX < bounds.left || event.clientX > bounds.right ||
              event.clientY < bounds.top || event.clientY > bounds.bottom) event.currentTarget.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            step(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}>
        {photo && (
          <>
            <div className="story-top">
              <small>Illustrative photo story · {(selected ?? 0) + 1} / {collection.photos.length}</small>
              <button type="button" autoFocus aria-label="Close photo story" onClick={() => dialog.current?.close()}>Close ×</button>
            </div>
            <div className="story-inner">
              <div className="story-picture"><span className="tile"><PhotoPrint photo={photo} /></span></div>
              <div>
                <p className="eyebrow">{collection.series}</p>
                <h3 className="story-title" id="vp-studio-story-title" aria-live="polite">{photo.title}</h3>
                <p className="story-text">{photo.text}</p>
                <div className="story-nav">
                  <button type="button" onClick={() => step(-1)}>Previous photo</button>
                  <button type="button" onClick={() => step(1)}>Next photo</button>
                </div>
              </div>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
