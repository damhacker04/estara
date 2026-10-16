'use client';

import { useRef, type RefObject } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { heroMotion, type GalleryMode } from './hero.motion-config';
import { createLensRenderer, type LensItem } from './lens-renderer';

interface Options {
  quiet?: boolean;
  contentKey: string;
  scope: RefObject<HTMLDivElement | null>;
  mode: GalleryMode;
  reducedMotion: boolean;
  onScrollSound: () => void;
}
interface Actions {
  step: (direction: number) => void;
  change: () => void;
  seek: (progress: number) => void;
}
const wrap = (value: number, width: number) => (((value % width) + width) % width) - width;

export function useGalleryMotion({
  quiet = false,
  scope,
  mode,
  reducedMotion,
  onScrollSound,
  contentKey,
}: Options) {
  const scrollSound = useRef(onScrollSound);
  useGSAP(
    () => {
      scrollSound.current = onScrollSound;
    },
    { dependencies: [onScrollSound] },
  );
  const position = useRef({ target: 0, current: 0 });
  const controls = useRef({ mode });
  const actions = useRef<Actions | null>(null);
  useGSAP(
    () => {
      const changed = controls.current.mode !== mode;
      controls.current = { mode };
      if (changed) actions.current?.change();
    },
    { dependencies: [mode] },
  );

  useGSAP(
    () => {
      const viewport = scope.current;
      if (quiet) return;
      const track = viewport?.querySelector<HTMLElement>('[data-gallery-track]');
      const group = viewport?.querySelector<HTMLElement>('[data-gallery-group]');
      if (!viewport || !track || !group) return;
      const root = viewport.closest('section')!;
      const mobile = window.matchMedia('(max-width: 600px)');
      const cards = [...track.querySelectorAll<HTMLElement>('[data-photo-card]')];
      if (!cards.length) return;
      position.current = { target: 0, current: 0 };
      const canvas = viewport.querySelector<HTMLCanvasElement>('[data-lens-canvas]');
      const ticks = [...root.querySelectorAll<HTMLElement>('[data-tick]')];
      const markers = [...root.querySelectorAll<HTMLButtonElement>('[data-gallery-marker]')];
      let activeMarker = -1;
      let groupWidth = group.getBoundingClientRect().width;
      const galleryTravel = () => groupWidth * (1 - 1 / (cards.length / 3));
      let dragging = false,
        focused = false,
        moved = 0,
        lastX = 0,
        startX = 0,
        startY = 0,
        axis: 'x' | 'y' | null = null,
        suppressClick = false;
      let tour: gsap.core.Timeline | null = null;
      const effect = { pulse: 0 };
      const pointer = { x: -1000, y: -1000, active: false };
      let previous = position.current.current;
      let inView = false;
      let resumeAt = 0;
      let autoDriving = false;
      let lastBend = 0;
      const visibilityObserver = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
      });
      visibilityObserver.observe(viewport);
      const items: LensItem[] = cards.map((card) => ({
        src: card.dataset.src!,
        x: card.offsetLeft,
        width: card.offsetWidth,
        height: card.offsetHeight,
        monochrome: card.dataset.mono === 'true',
        position: (card.dataset.position || '50% 50%')
          .split(' ')
          .map((v) => parseFloat(v) / 100) as [number, number],
        hover: { x: 0.5, y: 0.5, strength: 0 },
      }));
      let rendererReady = false;
      const renderer =
        canvas && !reducedMotion
          ? createLensRenderer(canvas, items, () => {
              rendererReady = true;
              viewport.dataset.webgl = 'true';
            })
          : null;
      const contextLost = () => {
        rendererReady = false;
        delete viewport.dataset.webgl;
      };
      canvas?.addEventListener('webglcontextlost', contextLost);
      const measure = () => {
        if (rendererReady) viewport.dataset.webgl = 'true';
        else delete viewport.dataset.webgl;
        groupWidth = group.getBoundingClientRect().width;
        cards.forEach((card, i) =>
          Object.assign(items[i], {
            x: card.offsetLeft,
            width: card.offsetWidth,
            height: card.offsetHeight,
          }),
        );
      };
      const observer = new ResizeObserver(measure);
      observer.observe(viewport);
      const xTo = gsap.quickSetter(track, 'x', 'px');
      const interrupt = () => {
        resumeAt = performance.now() + heroMotion.autoplayResumeDelay;
        autoDriving = false;
        tour?.kill();
        tour = null;
        effect.pulse = 0;
      };
      const change = () => {
        interrupt();
        focused = false;
        if (reducedMotion) return;
        const p = position.current;
        p.target = p.current;
        const destination = p.current - groupWidth;
        tour = gsap
          .timeline({
            onComplete: () => {
              tour = null;
            },
          })
          .to(p, { target: destination, duration: 1.05, ease: 'power2.inOut' }, 0)
          .to(effect, { pulse: 1, duration: 0.18, ease: 'power2.out' }, 0)
          .to(effect, { pulse: 0, duration: 1.05, ease: 'power2.inOut' }, 0.25);
      };
      const step = (direction: number) => {
        interrupt();
        position.current.target -= direction * (groupWidth / (cards.length / 3));
      };
      const seek = (progress: number) => {
        if (!groupWidth) return;
        interrupt();
        focused = false;
        pointer.active = false;
        const phase = Math.max(0, Math.min(1, progress)) * (galleryTravel() / groupWidth);
        const cycle = Math.round(-position.current.current / groupWidth - phase);
        position.current.target = -(cycle + phase) * groupWidth;
      };
      actions.current = { step, change, seek };
      const render = (_time: number, delta: number) => {
        if (!groupWidth) return;
        const p = position.current;
        // Keep the current frame while hidden; no DOM writes or WebGL draws are needed.
        if (
          !inView ||
          document.hidden ||
          root.dataset.started !== 'true' ||
          root.dataset.albumHidden === 'true'
        ) {
          if (autoDriving) p.target = p.current;
          autoDriving = false;
          previous = p.current;
          return;
        }
        const elapsed = Math.min(delta, 50);
        const dt = elapsed / 16.667;
        const currentX = focused ? p.current : wrap(p.current, groupWidth);
        const hoveringCard =
          pointer.active &&
          items.some((item) => {
            const localX = pointer.x - item.x - currentX;
            const edge = (pointer.x / viewport.clientWidth - 0.5) * 2;
            const height = item.height * Math.max(0.05, 1 + lastBend * edge * edge);
            return (
              localX >= 0 &&
              localX <= item.width &&
              Math.abs(pointer.y - root.clientHeight / 2) <= height / 2
            );
          });
        const canAutoplay =
          !reducedMotion &&
          inView &&
          !document.hidden &&
          root.dataset.started === 'true' &&
          !root.inert &&
          !dragging &&
          !focused &&
          !hoveringCard &&
          !tour &&
          !document.querySelector('dialog[open]') &&
          performance.now() >= resumeAt;
        if (canAutoplay) {
          p.target -= (heroMotion.autoplaySpeed * elapsed) / 1000;
        } else if (autoDriving) {
          // Stop the residual easing as soon as a photo is hovered or the gallery is hidden.
          p.target = p.current;
        }
        autoDriving = canAutoplay;
        p.current +=
          (p.target - p.current) *
          (reducedMotion
            ? 1
            : 1 - Math.pow(1 - (mobile.matches ? 0.24 : heroMotion.followEase), dt));
        // Finish the easing exactly so the first marker survives the loop boundary.
        if (Math.abs(p.target - p.current) < 0.01) p.current = p.target;
        const x = focused ? p.current : wrap(p.current, groupWidth);
        xTo(x);
        const velocity = (p.current - previous) / Math.max(dt, 0.1);
        previous = p.current;
        const speed = Math.min(Math.abs(velocity) / 45, 1);
        const intro = parseFloat(root.style.getPropertyValue('--lens-intro')) || 0;
        const strength = Math.min(speed + effect.pulse * 0.65, 1.3);
        // Mobile keeps the concave mode selected in the approved reference.
        const bend =
          (!mobile.matches && controls.current.mode === 'ribbon' ? -1 : 1) * strength + intro;
        lastBend = bend;
        items.forEach((item, i) => {
          const localX = pointer.x - item.x - x;
          const edge = (pointer.x / viewport.clientWidth - 0.5) * 2;
          const height = item.height * Math.max(0.05, 1 + bend * edge * edge);
          const localY = (pointer.y - root.clientHeight / 2) / height + 0.5;
          const hit =
            pointer.active && localX >= 0 && localX <= item.width && localY >= 0 && localY <= 1;
          item.hover.strength +=
            ((hit && !reducedMotion ? 1 : 0) - item.hover.strength) * (1 - Math.pow(0.8, dt));
          if (hit) {
            item.hover.x = localX / item.width;
            item.hover.y = localY;
          }
          // DOM fallback retains the pointer spotlight when WebGL is unavailable.
          cards[i].style.setProperty('--hover-light', String(item.hover.strength));
          cards[i].style.setProperty('--light-x', `${item.hover.x * 100}%`);
          cards[i].style.setProperty('--light-y', `${item.hover.y * 100}%`);
        });
        renderer?.draw(
          viewport.clientWidth,
          root.clientHeight,
          x,
          bend,
          Math.min((strength + Math.abs(intro)) * 0.06, 0.09),
          Math.min(strength + Math.abs(intro) * 0.5, 1.25),
        );
        const rawPhase = (((-p.current / groupWidth) % 1) + 1) % 1;
        const phase = rawPhase > 1 - 0.01 / groupWidth ? 0 : rawPhase;
        const progress =
          galleryTravel() > 0 ? Math.min(1, (phase * groupWidth) / galleryTravel()) : 0;
        const nextMarker = Math.round(progress * (markers.length - 1));
        if (nextMarker !== activeMarker) {
          markers[activeMarker]?.removeAttribute('aria-current');
          markers[nextMarker]?.setAttribute('aria-current', 'true');
          activeMarker = nextMarker;
        }
        ticks.forEach((tick, i) => {
          tick.style.height = `${4 + Math.max(0, 1 - Math.abs(i / (ticks.length - 1) - progress) * 6) * 12}px`;
        });
      };
      gsap.ticker.add(render);
      const down = (event: PointerEvent) => {
        if (event.button !== 0) return;
        interrupt();
        dragging = true;
        lastX = startX = event.clientX;
        startY = event.clientY;
        axis = event.pointerType === 'touch' ? null : 'x';
        moved = 0;
        suppressClick = false;
        viewport.dataset.dragging = 'true';
      };
      const move = (event: PointerEvent) => {
        const bounds = viewport.getBoundingClientRect();
        pointer.x = event.clientX - bounds.left;
        // The mobile strip sits at 45% of the hero, while desktop sits at 50%.
        pointer.y = event.clientY - (bounds.top + bounds.height / 2) + root.clientHeight / 2;
        pointer.active = event.pointerType !== 'touch' && root.contains(event.target as Node);
        if (!dragging) return;
        if (!axis) {
          const dx = Math.abs(event.clientX - startX),
            dy = Math.abs(event.clientY - startY);
          if (Math.max(dx, dy) < 5) return;
          axis = dx > dy ? 'x' : 'y';
        }
        if (axis !== 'x') return;
        const distance = event.clientX - lastX;
        lastX = event.clientX;
        moved += Math.abs(distance);
        position.current.target += distance * (event.pointerType === 'touch' ? 1.65 : 1);
        if (Math.abs(distance) > 2) scrollSound.current();
        if (moved > 6) suppressClick = true;
      };
      const up = () => {
        if (dragging) resumeAt = performance.now() + heroMotion.autoplayResumeDelay;
        dragging = false;
        delete viewport.dataset.dragging;
      };
      const leave = () => {
        pointer.active = false;
      };
      const click = (event: MouseEvent) => {
        if (suppressClick) {
          event.preventDefault();
          event.stopPropagation();
          suppressClick = false;
        }
      };
      const wheel = (event: WheelEvent) => {
        if (event.ctrlKey || (event.target instanceof Element && event.target.closest('dialog')))
          return;
        if (!event.shiftKey && Math.abs(event.deltaY) >= Math.abs(event.deltaX)) return;
        event.preventDefault();
        interrupt();
        focused = false;
        if (event.deltaX || event.deltaY) scrollSound.current();
        const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? root.clientHeight : 1;
        position.current.target -=
          (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY) *
          units *
          heroMotion.wheelMultiplier;
      };
      const focusIn = (event: FocusEvent) => {
        const card = event.target;
        if (!(card instanceof HTMLElement) || !card.matches('[data-photo-card]:focus-visible'))
          return;
        interrupt();
        focused = true;
        const x = wrap(position.current.current, groupWidth);
        position.current.current = x;
        position.current.target = viewport.clientWidth / 2 - card.offsetLeft - card.offsetWidth / 2;
      };
      const focusOut = (event: FocusEvent) => {
        if (!(event.relatedTarget instanceof Node) || !viewport.contains(event.relatedTarget))
          focused = false;
      };
      const preventDrag = (event: DragEvent) => event.preventDefault();
      const key = (event: KeyboardEvent) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          step(event.key === 'ArrowRight' ? 1 : -1);
        }
      };
      viewport.addEventListener('pointerdown', down);
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
      root.addEventListener('pointerleave', leave);
      viewport.addEventListener('click', click, true);
      viewport.addEventListener('wheel', wheel, { passive: false });
      viewport.addEventListener('focusin', focusIn);
      viewport.addEventListener('focusout', focusOut);
      viewport.addEventListener('dragstart', preventDrag);
      viewport.addEventListener('keydown', key);
      return () => {
        interrupt();
        observer.disconnect();
        visibilityObserver.disconnect();
        renderer?.destroy();
        delete viewport.dataset.webgl;
        canvas?.removeEventListener('webglcontextlost', contextLost);
        gsap.ticker.remove(render);
        viewport.removeEventListener('pointerdown', down);
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        root.removeEventListener('pointerleave', leave);
        viewport.removeEventListener('click', click, true);
        viewport.removeEventListener('wheel', wheel);
        viewport.removeEventListener('focusin', focusIn);
        viewport.removeEventListener('focusout', focusOut);
        viewport.removeEventListener('dragstart', preventDrag);
        viewport.removeEventListener('keydown', key);
        actions.current = null;
      };
    },
    { scope, dependencies: [reducedMotion, contentKey, quiet], revertOnUpdate: true },
  );
  return {
    step: (direction: number) => actions.current?.step(direction),
    seek: (progress: number) => actions.current?.seek(progress),
  };
}
