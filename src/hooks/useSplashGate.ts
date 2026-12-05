import { useEffect, useState } from "react";

const MIN_SPLASH_MS = 2500;

/**
 * Keeps splash visible until initial data load finishes and minimum time elapses.
 */
export function useSplashGate(dataLoading: boolean) {
  const [minTimeDone, setMinTimeDone] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setMinTimeDone(true), MIN_SPLASH_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const started = performance.now();
    let frame = 0;

    const tick = () => {
      const elapsed = performance.now() - started;
      const timeRatio = Math.min(1, elapsed / MIN_SPLASH_MS);
      if (dataLoading) {
        setProgress(Math.min(90, 8 + timeRatio * 82));
      } else {
        setProgress(100);
      }
      if (dataLoading || elapsed < MIN_SPLASH_MS) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [dataLoading]);

  const showSplash = dataLoading || !minTimeDone;

  return { showSplash, progress };
}