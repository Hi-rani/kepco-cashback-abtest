import { useEffect, useRef, useState } from 'react';

export function useCountUp(targetValue: number, durationMs = 420): number {
  const [displayValue, setDisplayValue] = useState<number>(targetValue);
  const previousRef = useRef<number>(targetValue);

  useEffect(() => {
    const startValue = previousRef.current;
    const delta = targetValue - startValue;

    if (Math.abs(delta) < 0.0001) {
      setDisplayValue(targetValue);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startValue + delta * eased;
      setDisplayValue(current);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        previousRef.current = targetValue;
        setDisplayValue(targetValue);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      previousRef.current = targetValue;
    };
  }, [targetValue, durationMs]);

  return displayValue;
}
