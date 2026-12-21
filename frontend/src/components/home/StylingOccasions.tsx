"use client";

import { useEffect, useId, useRef } from "react";
import Link from "next/link";
import "./StylingOccasions.css";

const photos = [
  ["gala", "A woman in a black evening gown greets a guest beside an open car door."],
  ["birthday", "Three friends laugh together over birthday gifts at a waterfront table."],
  ["presentation", "A man in a blue suit discusses his portfolio with a colleague in an office lobby."],
  ["gallery", "Two guests discuss a textile artwork at a gallery opening."],
] as const;

export default function StylingOccasions() {
  const root = useRef<HTMLElement>(null);
  const entry = useRef<HTMLSpanElement>(null);
  const filter = useId();
  const title = useId();

  useEffect(() => {
    const el = root.current;
    const marker = entry.current;
    if (!el || !marker || !("IntersectionObserver" in window) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        marker.getBoundingClientRect().bottom < 0) return;
    const onReturn = () => {
      if (marker.getBoundingClientRect().bottom < 0) reveal();
    };
    const reveal = () => {
      el.dataset.reveal = "shown";
      onViewport.disconnect();
      window.removeEventListener("scroll", onReturn);
      window.removeEventListener("pageshow", onReturn);
    };
    el.dataset.reveal = "waiting";
    const onViewport = new IntersectionObserver(([record]) => {
      if (record.isIntersecting) reveal();
    }, { rootMargin: "0px 0px -7% 0px" });
    onViewport.observe(marker);
    // Fast scrolling and history restoration must not strand hidden art.
    window.addEventListener("scroll", onReturn, { passive: true });
    window.addEventListener("pageshow", onReturn);
    return () => {
      onViewport.disconnect();
      window.removeEventListener("scroll", onReturn);
      window.removeEventListener("pageshow", onReturn);
    };
  }, []);

  return (
    <section ref={root} className="vp-occasions" aria-labelledby={title}>
      <span className="vp-occasions__entry" ref={entry} aria-hidden="true" />
      {photos.map(([key, alt]) => (
        <div key={key} className={`vp-occasions__tile vp-occasions__tile--${key}`}>
          <picture>
            <source media="(max-width: 720px)" srcSet={`/Clothingsection/occasions/${key}-mobile.webp`} />
            <img src={`/Clothingsection/occasions/${key}-desktop.webp`} alt={alt} loading="lazy" decoding="async" />
          </picture>
        </div>
      ))}
      <svg className="vp-occasions__rays" viewBox="0 0 1000 666" preserveAspectRatio="none" aria-hidden="true">
        <defs><filter id={filter} x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="14" /></filter></defs>
        <path filter={`url(#${filter})`} d="M416 -70H584C577 184 649 286 1040 334C649 380 577 493 584 736H416C423 493 351 380 -40 334C351 286 423 184 416 -70Z" />
      </svg>
      <div className="vp-occasions__copy">
        <p className="vp-occasions__label">PERSONAL STYLING</p>
        <h2 id={title}>For wherever<br className="vp-occasions__desktop-break" /> life takes you.</h2>
        <p className="vp-occasions__lead">A look for where you’re going and how you want to feel.</p>
        <Link href="/appointment" className="vp-occasions__cta" aria-label="Explore Personal Styling appointments and sessions">
          Explore Personal Styling <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
