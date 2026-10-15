'use client';

import { useEffect, useRef, type MouseEvent, type PointerEvent, type RefObject } from 'react';

export function useReviewSwipe(
  scope: RefObject<HTMLElement | null>,
  step: (direction: number) => void,
) {
  const suppressClick = useRef(false);
  const gesture = useRef<{
    pointerId: number;
    x: number;
    y: number;
    axis: 'x' | 'y' | null;
  } | null>(null);

  const clear = () => {
    gesture.current = null;
  };

  useEffect(() => {
    const element = scope.current;
    if (!element) return;
    let distance = 0;
    let consumed = false;
    let idle: ReturnType<typeof setTimeout> | undefined;
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      const horizontal = event.shiftKey ? event.deltaX || event.deltaY : event.deltaX;
      if (!horizontal || (!event.shiftKey && Math.abs(horizontal) <= Math.abs(event.deltaY)))
        return;
      event.preventDefault();
      clearTimeout(idle);
      idle = setTimeout(() => {
        distance = 0;
        consumed = false;
      }, 180);
      if (consumed) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientWidth : 1;
      distance += horizontal * unit;
      if (Math.abs(distance) >= 48) {
        consumed = true;
        step(distance > 0 ? 1 : -1);
      }
    };
    element.addEventListener('wheel', wheel, { passive: false });
    return () => {
      clearTimeout(idle);
      element.removeEventListener('wheel', wheel);
    };
  }, [scope, step]);

  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      suppressClick.current = false;
      if (!event.isPrimary) {
        clear();
        return;
      }
      const control = (event.target as Element).closest('button, a, input, textarea, select');
      if (event.button !== 0 || (control && !control.hasAttribute('data-review-surface'))) return;
      gesture.current = {
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        axis: null,
      };
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const start = gesture.current;
      if (!start || start.pointerId !== event.pointerId || start.axis) return;
      const dx = Math.abs(event.clientX - start.x);
      const dy = Math.abs(event.clientY - start.y);
      if (Math.max(dx, dy) < 10) return;
      // Once vertical scrolling starts, this gesture must never change the review.
      start.axis = dx > dy * 1.25 ? 'x' : 'y';
      if (start.axis === 'x') {
        suppressClick.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
      }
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
    onClickCapture(event: MouseEvent<HTMLElement>) {
      // A drag must not also activate the full-size desktop next button.
      if (!suppressClick.current || event.detail === 0) return;
      suppressClick.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
  };
}
