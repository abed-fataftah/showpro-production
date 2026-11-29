"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import styles from "./ServicesCarousel.module.css";

// Spec 0002. Server render (and the first client render) = the flat swipe track, so all four tiles
// are visible and scrollable without JS. After hydration, at 1024 px and up, it becomes the 3D stage
// with autoplay; below that it stays the track with ‹ › as the non drag path.

export type CarouselItem = {
  title: string;
  description: string;
  image: { jpg: string; avifSrcSet: string; webpSrcSet: string; alt: string };
};

const WIDE = "(min-width: 1024px)";
const REDUCE = "(prefers-reduced-motion: reduce)";
const TRACK_SIZES = "(min-width: 768px) 600px, max(85vw, 474px)";
const STAGE_SIZES = "560px";

function useMedia(query: string): boolean {
  const subscribe = useCallback(
    (cb: () => void) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}
const noopSubscribe = () => () => {};
const useHydrated = () => useSyncExternalStore(noopSubscribe, () => true, () => false);

// Stage position per offset from the front tile: [translateX px, translateZ px, rotateY deg, scale, opacity, z-index].
type Pos = readonly [number, number, number, number, number, number];
const FRONT: Pos = [0, 0, 0, 1, 1, 3];
const NEXT: Pos = [430, -160, -40, 0.8, 0.75, 2];
const PREV: Pos = [-430, -160, 40, 0.8, 0.75, 2];
const BACK: Pos = [0, -420, 0, 0.6, 0, 1];
function posFor(off: number, n: number): Pos {
  if (off === 0) return FRONT;
  if (off === 1) return NEXT;
  if (off === n - 1) return PREV;
  return BACK;
}

function Tile({ item, active, sizes }: { item: CarouselItem; active: boolean; sizes: string }) {
  // Two line name as on the board ("Dance / Shows"): first word, then the rest.
  const [first, ...rest] = item.title.split(" ");
  return (
    <div className={`${styles.tile} ${active ? styles.active : ""}`}>
      <picture>
        <source type="image/avif" srcSet={item.image.avifSrcSet} sizes={sizes} />
        <source type="image/webp" srcSet={item.image.webpSrcSet} sizes={sizes} />
        <img className={styles.img} src={item.image.jpg} alt={item.image.alt} width={1120} height={1040} loading="lazy" decoding="async" />
      </picture>
      <div className={styles.shade} aria-hidden="true" />
      <div className={styles.label}>
        <h3 className={styles.name}>
          {first}
          {rest.length > 0 ? (
            <>
              <br />
              {rest.join(" ")}
            </>
          ) : null}
        </h3>
        <span className={styles.tbar} aria-hidden="true" />
        <p className={styles.desc}>{item.description}</p>
      </div>
    </div>
  );
}

function Arrow({ dir, onClick }: { dir: -1 | 1; onClick: () => void }) {
  return (
    <button type="button" className={styles.arrow} onClick={onClick} aria-label={dir < 0 ? "Previous service" : "Next service"}>
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" aria-hidden="true">
        <path d={dir < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
      </svg>
    </button>
  );
}

export function ServicesCarousel({ heading, items }: { heading: ReactNode; items: readonly CarouselItem[] }) {
  const hydrated = useHydrated();
  const wide = useMedia(WIDE);
  const reduced = useMedia(REDUCE);
  const n = items.length;

  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const [took, setTook] = useState(false);
  const [inView, setInView] = useState(false);
  const [announce, setAnnounce] = useState("");

  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const stage = wide; // 3D stage (flat and instant under reduced motion)
  const autoOn = stage && !reduced && !took && n > 1;
  const running = autoOn && !paused && !hover && !focused && inView;

  // Autoplay only counts down while the carousel is on screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!autoOn || !el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setInView(Boolean(e?.isIntersecting)), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [autoOn]);

  const say = (k: number) => {
    const item = items[k];
    if (item) setAnnounce(`${k + 1} of ${n}: ${item.title}`);
  };

  const go = (target: number, manual: boolean) => {
    const k = (target + n) % n;
    setIdx(k);
    if (manual) {
      setTook(true);
      say(k);
    }
  };

  const scrollTrack = (dir: -1 | 1) => {
    const track = trackRef.current;
    const first = track?.firstElementChild as HTMLElement | null;
    if (!track || !first) return;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const step = first.offsetWidth + gap;
    const current = Math.round(track.scrollLeft / step);
    const k = Math.max(0, Math.min(n - 1, current + dir));
    track.scrollTo({ left: k * step, behavior: reduced ? "auto" : "smooth" });
    say(k);
  };

  const move = (dir: -1 | 1) => (stage ? go(idx + dir, true) : scrollTrack(dir));

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!stage || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault();
    go(idx + (e.key === "ArrowLeft" ? -1 : 1), true);
  };

  // Keyboard focus inside pauses autoplay; a mouse click on a control does not (hover covers that).
  const onFocus = (e: React.FocusEvent) => {
    if ((e.target as HTMLElement).matches(":focus-visible")) setFocused(true);
  };
  const onBlur = (e: React.FocusEvent) => {
    if (!rootRef.current?.contains(e.relatedTarget as Node | null)) setFocused(false);
  };

  return (
    <div
      ref={rootRef}
      className={styles.root}
      role="region"
      aria-roledescription="carousel"
      aria-label="Services"
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onBlur={onBlur}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      data-mode={stage ? (reduced ? "flat" : "stage") : "track"}
    >
      <div className="container">
        <div className={styles.head}>
          {heading}
          {hydrated && n > 1 ? (
            <div className={styles.controls}>
              {autoOn ? (
                <button
                  type="button"
                  className={styles.pause}
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? "Play the services slideshow" : "Pause the services slideshow"}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    {paused ? <path d="M7 4l13 8-13 8z" /> : <path d="M6 4h4v16H6zM14 4h4v16h-4z" />}
                  </svg>
                  {paused ? "Play" : "Pause"}
                </button>
              ) : null}
              <Arrow dir={-1} onClick={() => move(-1)} />
              <Arrow dir={1} onClick={() => move(1)} />
            </div>
          ) : null}
        </div>
      </div>

      {stage ? (
        <>
          <div className={styles.stage}>
            {items.map((item, k) => {
              const off = (k - idx + n) % n;
              const [x, z, ry, s, o, zi] = posFor(off, n);
              const side = off === 1 || off === n - 1;
              return (
                <div
                  key={item.title}
                  className={styles.slot}
                  style={
                    {
                      "--x": `${x}px`,
                      "--z": `${z}px`,
                      "--ry": `${reduced ? 0 : ry}deg`,
                      "--s": s,
                      opacity: o,
                      zIndex: zi,
                    } as React.CSSProperties
                  }
                >
                  <div className={styles.slotInner} inert={off !== 0} aria-hidden={off !== 0 ? true : undefined}>
                    <Tile item={item} active={off === 0} sizes={STAGE_SIZES} />
                  </div>
                  {side ? <div className={styles.hit} aria-hidden="true" onClick={() => go(k, true)} /> : null}
                </div>
              );
            })}
          </div>
          {n > 1 ? (
            <div className={styles.nav}>
              <div className={styles.dots}>
                {items.map((item, k) => (
                  <button
                    key={item.title}
                    type="button"
                    className={`${styles.dot} ${k === idx ? styles.dotOn : ""}`}
                    onClick={() => go(k, true)}
                    aria-label={`Show ${item.title}`}
                    aria-current={k === idx ? "true" : undefined}
                  >
                    <span />
                  </button>
                ))}
              </div>
              {autoOn ? (
                <div className={styles.progTrack} aria-hidden="true">
                  <div
                    key={idx}
                    className={styles.prog}
                    style={{ animationPlayState: running ? "running" : "paused" }}
                    onAnimationEnd={() => go(idx + 1, false)}
                  />
                </div>
              ) : null}
            </div>
          ) : null}
        </>
      ) : (
        <div ref={trackRef} className={styles.track} tabIndex={0} role="group" aria-label="Service tiles, scroll sideways">
          {items.map((item) => (
            <Tile key={item.title} item={item} active sizes={TRACK_SIZES} />
          ))}
        </div>
      )}

      <p className={styles.srOnly} aria-live="polite" aria-atomic="true">
        {announce}
      </p>
    </div>
  );
}
