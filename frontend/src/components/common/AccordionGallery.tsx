'use client';

import React, { useLayoutEffect, useState, useRef, useSyncExternalStore } from 'react';
import Image from 'next/image';
import './AccordionGallery.css';

export interface AccordionGalleryItem {
  image: string;
  label?: string;
  link?: string;
  alt?: string;
  aspectRatio?: number;
}

export interface AccordionGalleryProps {
  items: AccordionGalleryItem[];
  defaultIndex?: number;
  accentColor?: string;
  overlayColor?: string;
  textColor?: string;
  height?: number | string;
  gap?: number;
  radius?: number;
  expandRatio?: number;
  orientation?: 'horizontal' | 'vertical';
  tilt?: number;
  trigger?: 'hover' | 'click';
  showLabels?: boolean;
  grayscale?: boolean;
  className?: string;
}

const mobileQuery = '(max-width: 768px)';
function subscribeToBreakpoint(update: () => void) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener('change', update);
  return () => media.removeEventListener('change', update);
}
const mobileSnapshot = () => window.matchMedia(mobileQuery).matches;
const desktopSnapshot = () => false;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const visibleCenter = () => window.visualViewport
  ? window.visualViewport.offsetTop + window.visualViewport.height / 2
  : window.innerHeight / 2;

function panelCenter(panel: Element) {
  const rect = panel.getBoundingClientRect();
  return rect.top + rect.height / 2;
}

export default function AccordionGallery({
  items,
  defaultIndex = 2,
  accentColor = '#D4AF37',
  overlayColor = '#0D0A08',
  textColor = '#FBF4E6',
  height = 680,
  gap = 12,
  radius = 20,
  expandRatio = 0.34,
  tilt = 5,
  trigger = 'click',
  showLabels = true,
  className = ''
}: AccordionGalleryProps) {
  const count = items.length;
  const isMobile = useSyncExternalStore(subscribeToBreakpoint, mobileSnapshot, desktopSnapshot);
  const initialIndex = isMobile ? -1 : Math.min(Math.max(defaultIndex, -1), count - 1);
  const [selection, setSelection] = useState<number | null>(null);
  const active = selection ?? initialIndex;
  const gallery = useRef<HTMLDivElement>(null);
  const before = useRef<DOMRect[] | null>(null);

  const [pending, setPending] = useState<{ index: number; startCenter: number } | null>(null);
  const centerAfterOpen = useRef(false);

  function select(index: number) {
    if (!gallery.current) return;
    if (isMobile && index >= 0) {
      if (pending?.index === index) {
        setPending(null);
        return;
      }
      const panel = gallery.current.children[index];
      setPending({ index, startCenter: panelCenter(panel) });
      setSelection(-1);
      return;
    }
    setPending(null);
    if (active === index) return;
    if (!reducedMotion()) {
      before.current = Array.from(gallery.current.children, panel => panel.getBoundingClientRect());
    }
    setSelection(index);
  }

  useLayoutEffect(() => {
    if (!pending || !gallery.current) return;
    if (!isMobile) {
      const frame = requestAnimationFrame(() => setPending(null));
      return () => cancelAnimationFrame(frame);
    }
    const container = gallery.current;
    const panel = container.children[pending.index];
    // If an earlier row just collapsed, keep the tapped thumbnail where the finger was.
    window.scrollBy({ top: panelCenter(panel) - pending.startCenter, behavior: 'instant' });
    const start = window.scrollY;
    const distance = panelCenter(panel) - visibleCenter();
    const duration = reducedMotion() || Math.abs(distance) < 2 ? 0 : 280;
    let started: number | undefined;
    let frame = 0;
    function move(now: number) {
      started ??= now;
      const t = duration ? Math.min(1, (now - started) / duration) : 1;
      window.scrollTo({ top: start + distance * (1 - (1 - t) ** 3), behavior: 'instant' });
      if (t < 1) {
        frame = requestAnimationFrame(move);
      } else {
        if (!reducedMotion()) {
          before.current = Array.from(container.children, child => child.getBoundingClientRect());
        }
        centerAfterOpen.current = true;
        setSelection(panelIndex);
        setPending(null);
      }
    }
    const panelIndex = pending.index;
    const cancel = () => { cancelAnimationFrame(frame); setPending(null); };
    frame = requestAnimationFrame(move);
    window.addEventListener('touchmove', cancel, { passive: true });
    window.addEventListener('wheel', cancel, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('touchmove', cancel);
      window.removeEventListener('wheel', cancel);
    };
  }, [pending, isMobile]);

  // Commit the final flex layout once. Only transforms run between the two layouts.
  useLayoutEffect(() => {
    if (centerAfterOpen.current && gallery.current && active >= 0) {
      centerAfterOpen.current = false;
      window.scrollBy({ top: panelCenter(gallery.current.children[active]) - visibleCenter(), behavior: 'instant' });
    }
    const previous = before.current;
    before.current = null;
    if (!previous || !gallery.current) return;
    const panels = Array.from(gallery.current.children) as HTMLElement[];
    const final = panels.map(panel => panel.getBoundingClientRect());
    const animations = panels.flatMap((panel, index) => {
      const from = previous[index];
      const to = final[index];
      if (!from || !to.width || !to.height) return [];
      const x = from.left - to.left + (from.width - to.width) / 2;
      const y = from.top - to.top + (from.height - to.height) / 2;
      const end = panel.style.transform || 'none';
      const tiltTransform = end === 'none' ? '' : end;
      return [panel.animate([
        { transform: `translate(${x}px, ${y}px) scale(${from.width / to.width}, ${from.height / to.height}) ${tiltTransform}` },
        { transform: end }
      ], { duration: 300, easing: 'cubic-bezier(.2,.7,.25,1)' })];
    });
    return () => {
      animations.forEach(animation => animation.cancel());
    };
  }, [active, items, isMobile]);

  const handleClick = (i: number, e: React.MouseEvent) => {
    e.preventDefault();
    select(active === i ? -1 : i);
  };

  const handleEnter = (i: number) => {
    if (trigger === 'hover' && !isMobile) {
      select(i);
    }
  };

  const handleKeyDown = (i: number, e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      select(active === i ? -1 : i);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      select((i + 1) % count);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      select((i - 1 + count) % count);
    } else if (e.key === 'Escape' && (active !== -1 || pending)) {
      e.preventDefault();
      select(-1);
    }
  };

  const r = Math.min(Math.max(expandRatio, 0.2), 0.9);
  const grow = count > 1 ? (r * (count - 1)) / (1 - r) : 1;
  const isNoneActive = active === -1;

  const getPanelStyle = (i: number) => {
    const isActive = active !== -1 && i === active;
    if (isMobile) {
      return {
        height: isActive ? 'clamp(480px, 75vh, 640px)' : '72px',
        borderRadius: `${radius}px`,
      };
    }

    const flexGrow = isNoneActive ? 1 : isActive ? grow : 1;
    const rotateY = isNoneActive ? 0 : isActive ? 0 : i < active ? tilt : -tilt;

    return {
      flexGrow,
      transform: `perspective(1200px) rotateY(${rotateY}deg)`,
      borderRadius: `${radius}px`,
    };
  };

  return (
    <div
      ref={gallery}
      className={`accordion-gallery${isMobile ? ' accordion-gallery--mobile' : ''}${className ? ` ${className}` : ''}`}
      style={{
        ['--ag-accent' as string]: accentColor,
        ['--ag-overlay' as string]: overlayColor,
        ['--ag-text' as string]: textColor,
        ['--ag-gap' as string]: `${gap}px`,
        ['--ag-radius' as string]: `${radius}px`,
        height: isMobile
          ? 'auto'
          : typeof height === 'number'
          ? `${height}px`
          : height,
      }}
      role="group"
      aria-label="Style Expressions Gallery"
    >
      {items.map((item, i) => {
        const isActive = active !== -1 && i === active;
        const panelStyle = getPanelStyle(i);
        const useDetailedPhoto = isMobile && (isActive || pending?.index === i);
        // Covering a tall frame can require a wider source than its CSS width.
        const photoRatio = item.aspectRatio ?? 2 / 3;
        const sizes = useDetailedPhoto
          ? `max(92vw, clamp(${480 * photoRatio}px, ${75 * photoRatio}vh, ${640 * photoRatio}px))`
          : '(max-width: 768px) 92vw, (max-width: 1608px) 32vw, 504px';

        const content = (
          <>
            <span className="ag-panel__frame">
              <span className="ag-panel__media">
                <Image
                  fill
                  sizes={sizes}
                  quality={useDetailedPhoto ? 85 : 75}
                  src={item.image}
                  alt={item.alt || item.label || ''}
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                />
              </span>
              <span
                className="ag-panel__overlay"
                style={{
                  opacity: isActive ? 0 : isNoneActive ? 0.15 : 0.42,
                }}
                aria-hidden="true"
              />
            </span>

            {showLabels && (
              <span
                className="ag-panel__label"
                style={{
                  opacity: isActive ? 1 : isNoneActive ? 0.85 : 0,
                  transform:
                    isActive || isNoneActive
                      ? 'translateX(0)'
                      : 'translateX(-12px)',
                }}
                aria-hidden="true"
              >
                <span className="ag-panel__bar" />
                <span className="ag-panel__text">{item.label}</span>
                {isMobile && (
                  <span className="ag-panel__mobile-badge">
                    {isActive ? '✕ Close' : '+ View Look'}
                  </span>
                )}
              </span>
            )}
          </>
        );

        const commonProps = {
          className: `ag-panel${isActive ? ' ag-panel--active' : ''}`,
          style: panelStyle,
          onClick: (e: React.MouseEvent) => handleClick(i, e),
          onMouseEnter: () => handleEnter(i),
          onFocus: (e: React.FocusEvent<HTMLElement>) => {
            if (trigger === 'hover' && !isMobile && e.currentTarget.matches(':focus-visible')) select(i);
          },
          onKeyDown: (e: React.KeyboardEvent) => handleKeyDown(i, e),
          role: 'button' as const,
          tabIndex: 0,
          'aria-expanded': isActive,
          'aria-label': item.label,
        };

        return item.link ? (
          <a key={item.image} href={item.link} {...commonProps}>
            {content}
          </a>
        ) : (
          <div key={item.image} {...commonProps}>
            {content}
          </div>
        );
      })}
    </div>
  );
}
