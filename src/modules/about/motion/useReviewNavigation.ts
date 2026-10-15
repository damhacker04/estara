'use client';

import { useCallback, useRef, useState } from 'react';

export function useReviewNavigation(count: number) {
  const [slide, setSlide] = useState<{ active: number; previous: number | null }>({
    active: 0,
    previous: null,
  });
  const current = useRef(0);
  const busy = useRef(false);
  const pending = useRef<number | null>(null);

  const move = useCallback((index: number) => {
    if (busy.current) {
      pending.current = index;
      return;
    }
    if (index === current.current) return;
    busy.current = true;
    const previous = current.current;
    current.current = index;
    setSlide({ active: index, previous });
  }, []);

  const step = useCallback(
    (direction: number) => {
      const from = pending.current ?? current.current;
      move((from + direction + count) % count);
    },
    [count, move],
  );

  const settle = useCallback(() => {
    busy.current = false;
    const destination = pending.current;
    pending.current = null;
    if (destination !== null) move(destination);
  }, [move]);

  return { slide, move, step, settle };
}
