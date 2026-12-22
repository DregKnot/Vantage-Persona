"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import "./ServicesIntroSections.css";
import StylingOccasions from "./StylingOccasions";
import StudioPhotoWall from "./StudioPhotoWall";

const DomeGallery = dynamic(() => import("@/components/common/DomeGallery"), {
  ssr: false,
  loading: () => <div className="dome-gallery-placeholder" />
});

const RAW_CHILDREN_IMAGES = [
  {
    file: "pexels-aliyu-jooney-2151008543-32729774.webp",
    alt: "Young boy in vibrant green and gold embroidered traditional ceremonial attire",
    title: "Heritage Ceremonial Look",
  },
  {
    file: "pexels-dacostashotit-39421687.webp",
    alt: "Young girl styled in rich celebratory cultural clothing with headwrap",
    title: "Cultural Celebration",
  },
  {
    file: "pexels-alokkd1-36909925.webp",
    alt: "Child in vibrant festival attire with festive jewelry and celebratory poise",
    title: "Festive Traditions",
  },
  {
    file: "pexels-boko-shots-812604874-29668580.webp",
    alt: "Candid portrait of smiling child with natural bright expression",
    title: "Candid Radiance",
  },
  {
    file: "pexels-borishamer-40288436.webp",
    alt: "Solo child portrait in timeless warm knitwear for an everyday outing",
    title: "Everyday Outing",
  },
  {
    file: "pexels-bymuratisikofficial-32143367.webp",
    alt: "Refined portrait sitting showcasing tailored childrenswear",
    title: "Tailored Studio Sitting",
  },
  {
    file: "pexels-bymuratisikofficial-37491252.webp",
    alt: "Young girl in celebratory formal occasion dress with floral detailing",
    title: "Occasion & Birthday",
  },
  {
    file: "pexels-detty-images-2148597567-37968219.webp",
    alt: "Expressive solo child studio portrait capture",
    title: "Natural Expression",
  },
  {
    file: "pexels-kema-30993384.webp",
    alt: "Young child wearing traditional cultural regalia honoring ancestral roots",
    title: "Roots & Heritage",
  },
  {
    file: "pexels-hina-mohsin-872030042-19664810.webp",
    alt: "Child dressed for family celebration in intricate formal attire",
    title: "Family Celebration",
  },
  {
    file: "pexels-eren-ozdal-195343026-19696051.webp",
    alt: "Relaxed outdoor child outfit in natural sunlight",
    title: "Relaxed Everyday",
  },
  {
    file: "pexels-koolshooters-7330405.webp",
    alt: "Siblings sharing a natural joyful family celebration moment",
    title: "Sibling Moment",
  },
  {
    file: "pexels-livelovelife-and-travel-916292093-19940078.webp",
    alt: "Young girl in ornate traditional festive clothing",
    title: "Festive Attire",
  },
  {
    file: "pexels-mirzagraphy-28808420.webp",
    alt: "Child in majestic traditional ceremonial garments",
    title: "Ceremonial Poise",
  },
  {
    file: "pexels-ron-lach-9511985.webp",
    alt: "Playful candid child styling look for everyday adventures",
    title: "Everyday Outing",
  },
  {
    file: "pexels-yassinebk213-11720502.webp",
    alt: "Young boy in polished suit and bow tie for a formal event",
    title: "Formal Event Look",
  },
  {
    file: "pexels-spencphoto-35980455.webp",
    alt: "Child in cultural heritage attire with handwoven details",
    title: "Cultural Heritage",
  },
];

// Provide fast lightweight thumbnails for the 3D rotating tiles,
// preserving full-resolution assets for when user enlarges the image.
const CHILDREN_IMAGES = RAW_CHILDREN_IMAGES.map((img) => ({
  src: `/pictures/clothing_section/thumbs/${img.file}`,
  fullSrc: `/pictures/clothing_section/${img.file}`,
  alt: img.alt,
  title: img.title,
}));

export default function ServicesIntroSection() {
  const [isGridMode, setIsGridMode] = useState(false);
  const [isDomeActive, setIsDomeActive] = useState(false);
  const [selectedGridImg, setSelectedGridImg] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const domeTriggerRef = useRef<HTMLDivElement>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [shouldRenderDome, setShouldRenderDome] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIsGridMode(true);
    }
  }, []);

  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const panels = sectionRef.current?.querySelectorAll<HTMLElement>("[data-cover-pin]");
    if (!panels?.length) return;

    const measure = (panel: HTMLElement) => {
      panel.style.setProperty("--vp-panel-height", `${panel.getBoundingClientRect().height}px`);
    };
    const observer = new ResizeObserver((entries) => {
      for (const { target } of entries) measure(target as HTMLElement);
    });
    panels.forEach((panel) => {
      measure(panel);
      observer.observe(panel);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (shouldRenderDome) return;
    const el = domeTriggerRef.current || sectionRef.current;
    if (!el) return;

    if (!("IntersectionObserver" in window)) {
      setShouldRenderDome(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setShouldRenderDome(true);
          observer.disconnect();
        }
      },
      { rootMargin: "450px 0px" } // Preload 450px before Card 3 reaches view
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldRenderDome]);

  return (
    <section
      ref={sectionRef}
      className="services-intro-section"
      id="services-intro"
      aria-label="Personal Styling, Photography, and Children's Services"
    >
      <div className="vp-service-sections">
          <StylingOccasions />

          <StudioPhotoWall />

          {/* =====================================================================
             CARD 3: CHILDREN'S STYLING & PHOTOGRAPHY
             - Full-card panoramic 3D Dome Gallery
             - Writeup placed outside/above the dome canvas for perfect mobile responsiveness
             - Obsidian Black #000000 Atmosphere matching the 3D dome geometry
             ===================================================================== */}
          <section className="vp-service-card vp-children-card">
            {/* Top Writeup Header & Controls: Placed outside the dome canvas */}
            <div className="children-card-top-writeup">
              <div className="children-floating-header">
                <div className="children-floating-title-block">
                  <div className="children-label-wrap">
                    <span className="children-label-accent" aria-hidden="true" />
                    <span className="children-intro-label">
                      CHILDREN’S STYLING &amp; PHOTOGRAPHY
                    </span>
                  </div>
                  <h2 className="children-headline">
                    Little personalities.<br />
                    Beautiful memories.
                  </h2>
                </div>

                <div className="children-floating-para-block">
                  <p className="children-lead-text">
                    For the birthday, the family outing, the special occasion—or a
                    celebration of their roots. We bring together looks that reflect
                    your child’s personality, from relaxed everyday outfits to
                    occasion wear and cultural clothing that honours their
                    heritage.
                  </p>
                </div>
              </div>

              {/* Gallery Controls Bar */}
              <div className="children-floating-controls">
                {!isGridMode ? (
                <button
                  type="button"
                  className="view-grid-toggle-btn"
                  aria-pressed={isDomeActive}
                  aria-describedby="children-dome-instructions"
                  onClick={() => setIsDomeActive(value => !value)}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
                  </svg>
                  <span>{isDomeActive ? "Exit dome" : "Explore dome"}</span>
                </button>
                ) : (
                  <span className="gallery-instruction-pill">Select a photograph to view it.</span>
                )}
                {!isGridMode && (
                  <span id="children-dome-instructions" className="gallery-instruction-pill">
                    Drag side to side. Tap a photo to see it in colour.
                  </span>
                )}

                <button
                  type="button"
                  className="view-grid-toggle-btn"
                  onClick={() => {
                    setIsDomeActive(false);
                    setIsGridMode(!isGridMode);
                  }}
                  aria-pressed={isGridMode}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    {isGridMode ? (
                      <>
                        <circle cx="12" cy="12" r="10" />
                        <path d="m4.93 4.93 4.24 4.24" />
                        <path d="m14.83 9.17 4.24-4.24" />
                        <path d="m14.83 14.83 4.24 4.24" />
                        <path d="m9.17 14.83-4.24 4.24" />
                      </>
                    ) : (
                      <>
                        <rect width="7" height="7" x="3" y="3" rx="1" />
                        <rect width="7" height="7" x="14" y="3" rx="1" />
                        <rect width="7" height="7" x="14" y="14" rx="1" />
                        <rect width="7" height="7" x="3" y="14" rx="1" />
                      </>
                    )}
                  </svg>
                  <span>{isGridMode ? "View in 3D dome" : "View as grid"}</span>
                </button>
              </div>
            </div>

            {/* Dedicated 3D Dome Stage: Completely unobstructed by text */}
            <div ref={domeTriggerRef} className="children-card-dome-stage" data-view={isGridMode ? "grid" : "dome"}>
              {!isGridMode && (
                <a className="children-dome-skip" href="#children-booking" onClick={() => setIsDomeActive(false)}>Skip gallery ↓</a>
              )}
              {!isGridMode ? (
                <div
                  className="children-dome-full-canvas"
                  aria-hidden={isGridMode}
                  suppressHydrationWarning
                >
                  {isMounted && shouldRenderDome ? (
                    <DomeGallery
                      images={CHILDREN_IMAGES}
                      active={isDomeActive}
                      onActivate={() => setIsDomeActive(true)}
                      onExit={() => setIsDomeActive(false)}
                      openedImageWidth="min(400px, 86vw, 72dvh)"
                      openedImageHeight="min(400px, 86vw, 72dvh)"
                    />
                  ) : (
                    <div className="dome-gallery-placeholder" />
                  )}
                </div>
              ) : (
                /* Grid Fallback Mode */
                <div className="children-grid-full-canvas">
                  <div className="children-grid-view">
                    {CHILDREN_IMAGES.map((img, idx) => (
                      <div
                        key={idx}
                        className="children-grid-card"
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedGridImg(img.fullSrc || img.src)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            setSelectedGridImg(img.fullSrc || img.src);
                          }
                        }}
                        aria-label={`View ${img.title || "children photograph"}`}
                      >
                        <img src={img.src} alt={img.alt} loading="lazy" decoding="async" />
                        <span className="children-grid-title">{img.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Glass Footer with Supporting Copy & Both Actions */}
            <div id="children-booking" tabIndex={-1} className="children-floating-footer">
              <div className="children-support-col">
                <p className="children-support-text">
                  Just want beautiful photographs of your child? You’re welcome
                  here, too. Book a photoshoot on its own, choose styling for an
                  occasion, or bring both together. Come just for them, or make
                  it a family moment.
                </p>
              </div>

              <div className="children-actions-col">
                <Link
                  href="/appointment?service=children-photoshoot"
                  className="children-action-btn primary-children-btn"
                  aria-label="Book a Children's Photoshoot"
                >
                  <span className="btn-text">Book a Children’s Photoshoot</span>
                  <span className="btn-icon" aria-hidden="true">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </span>
                </Link>

                <Link
                  href="/appointment?service=children-styling"
                  className="children-action-btn secondary-children-btn"
                  aria-label="Explore Children's Styling"
                >
                  <span className="btn-text">Explore Children’s Styling</span>
                  <span className="btn-icon" aria-hidden="true">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </span>
                </Link>
              </div>
            </div>

            {/* Grid Lightbox Modal */}
            {selectedGridImg && (
              <div
                className="children-lightbox-modal"
                role="dialog"
                aria-modal="true"
                onClick={() => setSelectedGridImg(null)}
              >
                <div
                  className="children-lightbox-content"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    className="children-lightbox-close"
                    onClick={() => setSelectedGridImg(null)}
                    aria-label="Close enlarged photograph"
                  >
                    ✕
                  </button>
                  <img src={selectedGridImg} alt="Enlarged children portrait" />
                </div>
              </div>
            )}
          </section>
      </div>
    </section>
  );
}
