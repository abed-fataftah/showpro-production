"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { formatDuration, posterSources, webpSrcSet } from "../../../lib/media";
import styles from "./PortfolioVideo.module.css";

// Spec 0001. Server render = native <video controls preload="none"> (works without JS).
// After hydration: poster + play badge; tap plays in place with sound; one clip at a time;
// pauses itself when under 25% of the tile is visible; failure keeps the poster.
// Feature 8 (portfolio.md): fills its grid cell, shows "Video · m:ss", and the first tile's
// poster is the page's LCP image (`priority`: eager, high priority, the JPG the server preloads).

const PLAY_LABEL = "Play video: ";
const FAILED_LABEL = "Video unavailable";
const META_LABEL = "Video · ";
const VISIBLE_MIN = 0.25;
// Video tiles span 8 of 12 columns above 1024, the full width at 1024 and below.
const SIZES = "(min-width: 1025px) 66vw, 100vw";

type Props = { src: string; poster: string; alt: string; duration: number; priority?: boolean };

// Mounted portfolio videos on the page; starting one pauses the rest.
const registry = new Set<HTMLVideoElement>();

const noopSubscribe = () => () => {};
const useHydrated = () => useSyncExternalStore(noopSubscribe, () => true, () => false);

type Mode = "idle" | "active" | "failed";

export function PortfolioVideo({ src, poster, alt, duration, priority = false }: Props) {
  const length = formatDuration(duration);
  const hydrated = useHydrated();
  const [mode, setMode] = useState<Mode>("idle");
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const focusOnActive = useRef(false);
  const sources = posterSources(poster);

  useEffect(() => {
    const video = videoRef.current;
    const root = rootRef.current;
    if (!video || !root) return;

    registry.add(video);
    const onPlay = () => {
      registry.forEach((other) => {
        if (other !== video && !other.paused) other.pause();
      });
      setMode((m) => (m === "failed" ? m : "active"));
    };
    const onError = () => setMode("failed");
    video.addEventListener("play", onPlay);
    video.addEventListener("error", onError);
    // Started from native controls (or failed) before the island loaded.
    if (video.error) onError();
    else if (!video.paused) onPlay();

    let io: IntersectionObserver | undefined;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry && entry.intersectionRatio < VISIBLE_MIN && !video.paused) video.pause();
        },
        { threshold: [0, VISIBLE_MIN] },
      );
      io.observe(root);
    }

    return () => {
      registry.delete(video);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("error", onError);
      io?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (mode === "active" && focusOnActive.current) {
      focusOnActive.current = false;
      videoRef.current?.focus();
    }
  }, [mode]);

  const start = () => {
    const video = videoRef.current;
    if (!video) return;
    focusOnActive.current = true;
    setMode("active");
    video.muted = false;
    // play() is called inside the tap handler so the browser counts it as user started.
    video.play().catch((err: unknown) => {
      const name = err instanceof DOMException ? err.name : "";
      if (name === "NotAllowedError") {
        // Some power saving states block sound even after a tap: play muted, native controls can unmute.
        video.muted = true;
        return video.play().catch(() => setMode("failed"));
      }
      // AbortError = interrupted by pause() (another clip started, or scrolled away): not a failure.
      if (name !== "AbortError") setMode("failed");
    });
  };

  const native = !hydrated;
  const showControls = native || mode === "active";

  return (
    <div ref={rootRef} className={styles.root}>
      <video
        ref={videoRef}
        className={styles.video}
        src={src}
        poster={sources.jpg}
        preload="none"
        playsInline
        controls={showControls}
        aria-label={alt}
        aria-hidden={showControls ? undefined : true}
        tabIndex={showControls ? undefined : -1}
        hidden={mode === "failed" && !native}
      />
      {!native && mode !== "active" && (
        <>
          <picture className={styles.facade}>
            {/* The LCP tile reuses the preloaded JPG (also the native poster) so it downloads once. */}
            {sources.webp && !priority && <source type="image/webp" srcSet={webpSrcSet(sources)} sizes={SIZES} />}
            <img
              className={styles.poster}
              src={sources.jpg}
              alt=""
              width={1280}
              height={720}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : undefined}
              decoding="async"
            />
          </picture>
          {mode === "idle" ? (
            <>
              <button
                type="button"
                className={styles.play}
                onClick={start}
                aria-label={`${PLAY_LABEL}${alt}, ${length}`}
              >
                <span className={styles.badge} aria-hidden="true">
                  <svg viewBox="0 0 24 24" focusable="false">
                    <path d="M7 4l13 8-13 8z" fill="currentColor" />
                  </svg>
                </span>
              </button>
              <span className={styles.meta} aria-hidden="true">{META_LABEL}{length}</span>
            </>
          ) : (
            <p className={styles.failed} role="status">
              <span className={styles.chip}>{FAILED_LABEL}</span>
            </p>
          )}
        </>
      )}
    </div>
  );
}
