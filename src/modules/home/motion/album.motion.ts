import gsap from 'gsap';

/** Mobile reference: a narrow vertical photo stack expands into the album. */
export function animateMobileAlbumOpening(
  timeline: gsap.core.Timeline,
  root: HTMLDialogElement,
  figures: HTMLElement[],
  origin: { left: number; top: number; width: number; height: number },
) {
  const stackLeft = (window.innerWidth - origin.width) / 2;
  figures.forEach((figure, index) => {
    const bounds = figure.getBoundingClientRect();
    const photo = figure.querySelector('button')!.getBoundingClientRect();
    timeline.fromTo(
      figure,
      {
        x: origin.left - bounds.left,
        y: origin.top - bounds.top,
        scaleX: origin.width / bounds.width,
        scaleY: origin.height / photo.height,
        transformOrigin: 'top left',
        opacity: index === 0 ? 1 : 0,
        zIndex: figures.length - index,
      },
      {
        x: stackLeft - bounds.left,
        y: origin.top - bounds.top + index * 13,
        opacity: 1,
        duration: 0.4,
        ease: 'power2.inOut',
      },
      index * 0.012,
    );
    timeline.to(
      figure,
      { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 1, ease: 'power3.inOut' },
      0.42 + index * 0.018,
    );
  });
  timeline.from(root.querySelectorAll('figcaption'), { opacity: 0, duration: 0.3 }, 1.15);
  timeline.from(
    root.querySelectorAll('[data-album-title]'),
    { opacity: 0, y: 10, duration: 0.5, ease: 'power2.out' },
    0.55,
  );
  const words = root.querySelectorAll('[data-album-word]');
  if (words.length)
    timeline.from(
      words,
      { opacity: 0, y: 5, duration: 0.45, stagger: 0.025, ease: 'power2.out' },
      0.65,
    );
  const info = root.querySelectorAll('[data-album-info]');
  if (info.length)
    timeline.from(
      info,
      { opacity: 0, y: 8, duration: 0.45, stagger: 0.07, ease: 'power2.out' },
      0.75,
    );
}
