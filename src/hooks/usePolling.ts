import { useEffect, useRef } from 'react';

/**
 * Polls `callback` immediately on mount and every `intervalMs` milliseconds.
 * Uses a ref so the latest callback is always invoked without resetting the interval.
 */
export function usePolling(callback: () => Promise<void> | void, intervalMs = 5000) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    savedCallback.current();
    const timer = setInterval(() => {
      savedCallback.current();
    }, intervalMs);

    return () => clearInterval(timer);
  }, [intervalMs]);
}
