'use client';
import { ContentImage } from '../ContentImage';
import { useLayoutEffect, useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import type { AlbumPhoto } from '../../types';
import styles from './PhotoZoom.module.css';

export interface ZoomSelection {
  photo: AlbumPhoto;
  rect: { left: number; top: number; width: number; height: number };
  monochrome: boolean;
  trigger: HTMLButtonElement;
}
export function PhotoZoom({
  selection,
  reduced,
  onClose,
  onSound,
  onScrollSound,
}: {
  selection: ZoomSelection;
  reduced: boolean;
  onClose: () => void;
  onSound: () => void;
  onScrollSound: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const image = useRef<HTMLDivElement>(null);
  const ready = useRef(false);
  const closing = useRef(false);
  const pan = useRef({ x: 0.5, y: 0.5 });
  const motion = useRef<{ move: (x: number, y: number) => void; close: () => void } | null>(null);
  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => {
      element.close();
      selection.trigger.focus({ preventScroll: true });
    };
  }, [selection.trigger]);
  useGSAP(
    () => {
      const element = image.current!;
      const origin = selection.rect;
      const target = () => {
        const ratio = origin.width / origin.height;
        const width = Math.max(window.innerWidth, window.innerHeight * ratio);
        const height = width / ratio;
        return {
          width,
          height,
          x: -(width - window.innerWidth) * pan.current.x,
          y: -(height - window.innerHeight) * pan.current.y,
        };
      };
      gsap.fromTo(
        element,
        { x: origin.left, y: origin.top, width: origin.width, height: origin.height },
        {
          ...target(),
          duration: reduced ? 0 : 0.95,
          ease: 'power3.inOut',
          onComplete: () => {
            ready.current = true;
          },
        },
      );
      const move = (x: number, y: number) => {
        pan.current = { x: Math.max(0, Math.min(1, x)), y: Math.max(0, Math.min(1, y)) };
        if (!ready.current || closing.current) return;
        gsap.to(element, {
          ...target(),
          duration: reduced ? 0 : 0.65,
          ease: 'power2.out',
          overwrite: true,
        });
      };
      motion.current = {
        move,
        close: () => {
          if (closing.current) return;
          closing.current = true;
          onSound();
          const bounds = selection.trigger.getBoundingClientRect();
          gsap.to(element, {
            x: bounds.left,
            y: bounds.top,
            width: bounds.width,
            height: bounds.height,
            duration: reduced ? 0 : 0.75,
            ease: 'power3.inOut',
            overwrite: true,
            onComplete: onClose,
          });
          gsap.to('[data-zoom-close]', { opacity: 0, duration: 0.15 });
        },
      };
      const resize = () => move(pan.current.x, pan.current.y);
      window.addEventListener('resize', resize);
      return () => {
        window.removeEventListener('resize', resize);
        gsap.killTweensOf(element);
        motion.current = null;
      };
    },
    { scope: dialog },
  );
  return (
    <dialog
      ref={dialog}
      className={styles.zoom}
      aria-label="Foto diperbesar"
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        motion.current?.close();
      }}
      onPointerMove={(event) =>
        motion.current?.move(event.clientX / window.innerWidth, event.clientY / window.innerHeight)
      }
      onWheel={(event) => {
        onScrollSound();
        motion.current?.move(pan.current.x, pan.current.y + event.deltaY / 1200);
      }}
    >
      <div ref={image} className={styles.image}>
        <ContentImage
          src={selection.photo.zoomSrc || selection.photo.src}
          alt={selection.photo.alt}
          fill
          sizes={`(min-aspect-ratio: ${Math.round(selection.rect.width)}/${Math.round(selection.rect.height)}) 100vw, ${(selection.rect.width / selection.rect.height) * 100}vh`}
          priority
          style={{
            objectFit: 'cover',
            objectPosition: selection.photo.position,
            filter: selection.monochrome ? 'grayscale(1)' : 'none',
          }}
        />
      </div>
      <button data-zoom-close className={styles.close} onClick={() => motion.current?.close()}>
        CLOSE
      </button>
    </dialog>
  );
}
