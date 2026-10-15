'use client';

import { useRef, type PointerEvent } from 'react';

export function useReviewSwipe(step: (direction: number) => void) {
  const gesture = useRef<{
    pointerId: number;
    x: number;
    y: number;
    axis: 'x' | 'y' | null;
  } | null>(null);

  const clear = () => {
    gesture.current = null;
  };

  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (!event.isPrimary) {
        clear();
        return;
      }
      if (
        event.button !== 0 ||
        !window.matchMedia('(max-width: 600px)').matches ||
        (event.target as Element).closest('button, a, input, textarea, select')
      )
        return;
      gesture.current = {
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        axis: null,
      };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const start = gesture.current;
      if (!start || start.pointerId !== event.pointerId || start.axis) return;
      const dx = Math.abs(event.clientX - start.x);
      const dy = Math.abs(event.clientY - start.y);
      if (Math.max(dx, dy) < 10) return;
      // Once vertical scrolling starts, this gesture must never change the review.
      start.axis = dx > dy * 1.25 ? 'x' : 'y';
    },
    onPointerUp(event: PointerEvent<HTMLElement>) {
      const start = gesture.current;
      clear();
      if (!start || start.pointerId !== event.pointerId || start.axis !== 'x') return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        step(dx < 0 ? 1 : -1);
      }
    },
    onPointerCancel: clear,
    onLostPointerCapture: clear,
  };
}
