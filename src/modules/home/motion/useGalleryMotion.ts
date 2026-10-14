'use client';

import { useRef, type RefObject } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { heroMotion, type GalleryMode } from './hero.motion-config';
import { createLensRenderer, type LensItem } from './lens-renderer';

interface Options {
  scope: RefObject<HTMLDivElement | null>;
  mode: GalleryMode;
  paused: boolean;
  reducedMotion: boolean;
}

export function useGalleryMotion({ scope, mode, paused, reducedMotion }: Options) {
  const position = useRef({ target: 0, current: 0 });
  const stepRef = useRef<(direction: number) => void>(() => {});

  useGSAP(
    () => {
      const viewport = scope.current;
      const track = viewport?.querySelector<HTMLElement>('[data-gallery-track]');
      const group = viewport?.querySelector<HTMLElement>('[data-gallery-group]');
      if (!viewport || !track || !group) return;
      const cards = [...track.querySelectorAll<HTMLElement>('[data-photo-card]')];
      let groupWidth = group.getBoundingClientRect().width;
      let dragging = false;
      let impulse = paused || reducedMotion ? 0 : 1.0;
      let previous = position.current.current;
      const canvas = viewport.querySelector<HTMLCanvasElement>('[data-lens-canvas]');
      const items: LensItem[] = cards.map((card) => ({
        src: card.dataset.src!,
        x: card.offsetLeft,
        width: card.offsetWidth,
        height: card.offsetHeight,
        monochrome: card.dataset.mono === 'true',
        position: (card.dataset.position || '50% 50%')
          .split(' ')
          .map((v) => parseFloat(v) / 100) as [number, number],
      }));
      const renderer =
        canvas && !reducedMotion
          ? createLensRenderer(canvas, items, () => {
              viewport.dataset.webgl = 'true';
            })
          : null;
      const contextLost = () => {
        delete viewport.dataset.webgl;
      };
      canvas?.addEventListener('webglcontextlost', contextLost);
      let focused = false;
      let lastX = 0;
      let moved = 0;
      let suppressClick = false;
      const root = viewport.closest('section')!;
      const ticks = root.querySelectorAll<HTMLElement>('[data-tick]');
      const measure = () => {
        groupWidth = group.getBoundingClientRect().width;
        cards.forEach((card, index) => {
          Object.assign(items[index], {
            x: card.offsetLeft,
            width: card.offsetWidth,
            height: card.offsetHeight,
          });
        });
      };
      const observer = new ResizeObserver(measure);
      observer.observe(viewport);
      const xTo = gsap.quickSetter(track, 'x', 'px');

      const render = (_time: number, delta: number) => {
        if (!groupWidth) return;
        const p = position.current;
        if (!paused && !reducedMotion && !dragging && !focused && !document.hidden) {
          p.target -= (heroMotion.pixelsPerSecond * Math.min(delta, 50)) / 1000;
        }
        p.current += (p.target - p.current) * (reducedMotion ? 1 : heroMotion.followEase);
        const x = focused
          ? p.current
          : (((p.current % groupWidth) + groupWidth) % groupWidth) - groupWidth;
        xTo(x);
        const velocity = p.current - previous;
        previous = p.current;
        impulse *= Math.pow(0.93, Math.min(delta, 50) / 16.67);
        const strength = Math.min(Math.abs(velocity) / 42, 0.9) + impulse;
        const intro = parseFloat(root.style.getPropertyValue('--lens-intro')) || 0;
        const bend = (mode === 'ribbon' ? -1 : 1) * strength + intro;
        renderer?.draw(
          viewport.clientWidth,
          root.clientHeight,
          x,
          bend,
          Math.min((strength + Math.abs(intro)) * 0.045, 0.065),
        );

        const phase = (((-p.current / groupWidth) % 1) + 1) % 1;
        ticks?.forEach((tick, i) => {
          tick.style.height = `${4 + Math.max(0, 1 - Math.abs(i / (ticks.length - 1) - phase) * 5) * 12}px`;
        });
      };
      gsap.ticker.add(render);
      stepRef.current = (direction) => {
        position.current.target -= direction * (cards[0].offsetWidth + 16);
      };
      const down = (event: PointerEvent) => {
        if (event.button !== 0) return;
        dragging = true;
        lastX = event.clientX;
        moved = 0;
        suppressClick = false;
        viewport.dataset.dragging = 'true';
      };
      const move = (event: PointerEvent) => {
        if (!dragging) return;
        const difference = event.clientX - lastX;
        moved += Math.abs(difference);
        lastX = event.clientX;
        position.current.target += difference;
        if (moved > 6) suppressClick = true;
      };
      const up = () => {
        dragging = false;
        delete viewport.dataset.dragging;
      };
      const click = (event: MouseEvent) => {
        if (suppressClick) {
          event.preventDefault();
          event.stopPropagation();
          suppressClick = false;
        }
      };
      const wheel = (event: WheelEvent) => {
        if (event.ctrlKey) return;
        event.preventDefault();
        position.current.target -=
          (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY) *
          heroMotion.wheelMultiplier;
      };

      const focusIn = (event: FocusEvent) => {
        if (!focused) {
          const x =
            (((position.current.current % groupWidth) + groupWidth) % groupWidth) - groupWidth;
          position.current = { current: x, target: x };
        }
        focused = true;
        const card = event.target;
        if (card instanceof HTMLElement && card.matches('[data-photo-card]:focus-visible')) {
          // Keep the actual keyboard-focused copy visible, including at loop boundaries.
          viewport.scrollLeft = 0;
          position.current.target =
            viewport.clientWidth / 2 - card.offsetLeft - card.offsetWidth / 2;
        }
      };
      const focusOut = (event: FocusEvent) => {
        if (event.relatedTarget instanceof Node && viewport.contains(event.relatedTarget)) return;
        focused = false;
      };
      const preventDrag = (event: DragEvent) => event.preventDefault();
      const key = (event: KeyboardEvent) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          stepRef.current(event.key === 'ArrowRight' ? 1 : -1);
        }
      };
      viewport.addEventListener('pointerdown', down);
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
      viewport.addEventListener('click', click, true);
      viewport.addEventListener('wheel', wheel, { passive: false });
      viewport.addEventListener('focusin', focusIn);
      viewport.addEventListener('focusout', focusOut);
      viewport.addEventListener('dragstart', preventDrag);
      viewport.addEventListener('keydown', key);
      return () => {
        observer.disconnect();
        renderer?.destroy();
        delete viewport.dataset.webgl;
        canvas?.removeEventListener('webglcontextlost', contextLost);
        gsap.ticker.remove(render);
        viewport.removeEventListener('pointerdown', down);
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        viewport.removeEventListener('click', click, true);
        viewport.removeEventListener('wheel', wheel);
        viewport.removeEventListener('focusin', focusIn);
        viewport.removeEventListener('focusout', focusOut);
        viewport.removeEventListener('dragstart', preventDrag);
        viewport.removeEventListener('keydown', key);
        gsap.set(cards, { clearProps: 'transform' });
        stepRef.current = () => {};
      };
    },
    { scope, dependencies: [mode, paused, reducedMotion], revertOnUpdate: true },
  );

  return { step: (direction: number) => stepRef.current(direction) };
}
