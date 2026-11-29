"use client";

import { useEffect, useRef, useState } from "react";
import type { HeroLoopSources } from "../../../lib/media";
import styles from "./HeroVideo.module.css";

// Spec 0003. Nothing is server rendered. After the page and the hero still have loaded, and only
// if the visitor has not asked for less motion or less data and is not on a slow link, this mounts
// a muted loop over the still, fades it in once it plays, and shows a Pause / Play button.
// The still stays untouched underneath and is what shows whenever the loop is skipped or fails.

const PAUSE_WORD = "Pause";
const PLAY_WORD = "Play";
const PAUSE_NAME = "Pause background video";
const PLAY_NAME = "Play background video";

const STILL = "img[data-hero-still]";
const PHONE = "(max-width: 767px)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const SLOW_TYPES: ReadonlySet<string> = new Set(["slow-2g", "2g", "3g"]);
const VISIBLE_MIN = 0.25;
const LOAD_TIMEOUT_MS = 15000;

type Phase = "off" | "loading" | "shown" | "blocked" | "failed";
type NetworkInfo = { saveData?: boolean; effectiveType?: string };

/** True when the visitor should never get the loop (AC-3). */
function shouldSkip(): boolean {
  if (window.matchMedia(REDUCED_MOTION).matches) return true;
  const connection = (navigator as Navigator & { connection?: NetworkInfo }).connection;
  if (connection?.saveData === true) return true;
  return connection?.effectiveType !== undefined && SLOW_TYPES.has(connection.effectiveType);
}

export function HeroVideo({ sources }: { sources: HeroLoopSources }) {
  // `pick` is the one file chosen for this arrival; null until the island decides to load.
  const [pick, setPick] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("off");
  const [revealed, setRevealed] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const toggleRef = useRef<() => void>(() => {});

  // Step 1: wait for the page and the still, run the skip checks, pick a size once.
  useEffect(() => {
    const waits = new AbortController();
    const { signal } = waits;
    const pageLoaded = new Promise<void>((resolve) => {
      if (document.readyState === "complete") resolve();
      else window.addEventListener("load", () => resolve(), { once: true, signal });
    });
    const stillLoaded = new Promise<void>((resolve) => {
      const still = document.querySelector<HTMLImageElement>(STILL);
      if (!still || still.complete) return resolve();
      still.addEventListener("load", () => resolve(), { once: true, signal });
      still.addEventListener("error", () => resolve(), { once: true, signal });
    });
    void Promise.all([pageLoaded, stillLoaded]).then(() => {
      if (signal.aborted || shouldSkip()) return;
      setPick(window.matchMedia(PHONE).matches ? sources.sm : sources.lg);
      setPhase("loading");
    });
    return () => waits.abort();
  }, [sources.sm, sources.lg]);

  // Step 2: the video element now exists. One closure owns its whole life.
  useEffect(() => {
    const video = videoRef.current;
    if (!pick || !video) return;

    let current: Phase = "loading";
    let paused = false; // paused by the visitor (or by a blocked autoplay)
    let everShown = false;
    let inView = !("IntersectionObserver" in window);
    let timer: number | undefined;
    let timerUsed = false;
    let done = false;
    const listeners = new AbortController();
    const { signal } = listeners;
    const motion = window.matchMedia(REDUCED_MOTION);

    const visible = () => inView && document.visibilityState === "visible";
    const clearTimer = () => {
      if (timer !== undefined) window.clearTimeout(timer);
      timer = undefined;
    };

    // Stops observers, timers and the download. Shared by `fail` and by leaving Home.
    const teardown = () => {
      if (done) return;
      done = true;
      clearTimer();
      listeners.abort();
      io?.disconnect();
      video.pause();
      video.removeAttribute("src");
      video.load();
    };

    const fail = () => {
      if (done) return;
      teardown();
      current = "failed";
      if (buttonRef.current && document.activeElement === buttonRef.current) {
        document.querySelector(STILL)?.closest("section")?.focus();
      }
      setPhase("failed");
    };

    // Every play() goes through here, so no promise is ever left unhandled.
    const safePlay = () => {
      if (done) return;
      if (!timerUsed) {
        timerUsed = true;
        timer = window.setTimeout(() => {
          if (!everShown && current === "loading") fail();
        }, LOAD_TIMEOUT_MS);
      }
      let attempt: Promise<void> | undefined;
      try {
        attempt = video.play();
      } catch {
        fail();
        return;
      }
      if (!attempt) return;
      attempt.then(
        () => {
          if (done) return;
          clearTimer();
          everShown = true;
          current = "shown";
          setRevealed(true);
          setPhase("shown");
          setUserPaused(paused);
          // The answer can arrive after the hero left view or the visitor pressed Pause.
          if (paused || !visible()) video.pause();
        },
        (err: unknown) => {
          if (done) return;
          const name = err instanceof Error ? err.name : "";
          if (name === "AbortError") return;
          if (name === "NotAllowedError") {
            clearTimer();
            current = "blocked";
            paused = true;
            setPhase("blocked");
            setUserPaused(true);
            return;
          }
          fail();
        },
      );
    };

    // Play only while 25% of the hero is on screen in a visible tab (AC-7).
    const sync = () => {
      if (done) return;
      if (current === "loading") {
        if (visible()) safePlay();
        else video.pause();
      } else if (current === "shown" && !paused) {
        if (!visible()) video.pause();
        else if (video.paused) safePlay();
      }
    };

    toggleRef.current = () => {
      if (done) return;
      if (current === "blocked" || paused) {
        paused = false;
        setUserPaused(false);
        if (current === "blocked" || visible()) safePlay();
      } else if (current === "shown") {
        paused = true;
        setUserPaused(true);
        video.pause();
      }
    };

    video.muted = true;
    video.defaultMuted = true;
    video.addEventListener("error", fail, { signal });
    document.addEventListener("visibilitychange", sync, { signal });
    motion.addEventListener(
      "change",
      () => {
        if (done || !motion.matches) return;
        if (!everShown) return fail();
        paused = true;
        setUserPaused(true);
        video.pause();
      },
      { signal },
    );

    let io: IntersectionObserver | undefined;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          if (!entry) return;
          inView = entry.intersectionRatio >= VISIBLE_MIN;
          sync();
        },
        { threshold: [0, VISIBLE_MIN] },
      );
      io.observe(video);
    }

    if (video.error) fail();
    else if (!io) sync();

    return () => {
      toggleRef.current = () => {};
      teardown();
    };
  }, [pick]);

  if (!pick || phase === "off" || phase === "failed") return null;

  const showButton = phase === "shown" || phase === "blocked";
  return (
    <>
      <video
        ref={videoRef}
        src={pick}
        className={revealed ? `${styles.video} ${styles.on}` : styles.video}
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
        disablePictureInPicture
        disableRemotePlayback
      />
      {showButton ? (
        <button
          ref={buttonRef}
          type="button"
          className={styles.toggle}
          aria-label={userPaused ? PLAY_NAME : PAUSE_NAME}
          onClick={() => toggleRef.current()}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={userPaused ? "M7 4l13 8-13 8z" : "M6 4h4v16H6zM14 4h4v16h-4z"} />
          </svg>
          {userPaused ? PLAY_WORD : PAUSE_WORD}
        </button>
      ) : null}
    </>
  );
}
