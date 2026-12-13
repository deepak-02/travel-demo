import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { gsap, useReducedMotion } from './runtime';
import { site } from '../app/content';

export function Parallax({ children, className = '', depth = 5 }: {
  children: ReactNode;
  className?: string;
  depth?: number;
}) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    const element = root.current;
    if (!element || reduced || !site.motion.parallax) return;

    const media = gsap.matchMedia();
    media.add('(pointer: fine) and (hover: hover)', () => {
      const tilt = element.querySelector<HTMLElement>('.parallax-tilt');
      const photo = element.querySelector<HTMLElement>('.parallax-depth');
      if (!tilt || !photo) return;

      const rx = gsap.quickTo(tilt, 'rotationX', { duration: 0.45, ease: 'power2.out' });
      const ry = gsap.quickTo(tilt, 'rotationY', { duration: 0.45, ease: 'power2.out' });
      const px = gsap.quickTo(photo, 'x', { duration: 0.55, ease: 'power2.out' });
      const py = gsap.quickTo(photo, 'y', { duration: 0.55, ease: 'power2.out' });

      const move = (event: PointerEvent) => {
        const rect = element.getBoundingClientRect();
        const x = gsap.utils.clamp(-1, 1, ((event.clientX - rect.left) / rect.width) * 2 - 1);
        const y = gsap.utils.clamp(-1, 1, ((event.clientY - rect.top) / rect.height) * 2 - 1);
        rx(-y * 4);
        ry(x * 5);
        px(-x * 12);
        py(-y * 10);
        element.style.setProperty('--pointer-x', `${(x + 1) * 50}%`);
        element.style.setProperty('--pointer-y', `${(y + 1) * 50}%`);
      };
      const reset = () => {
        rx(0);
        ry(0);
        px(0);
        py(0);
      };
      element.addEventListener('pointermove', move, { passive: true });
      element.addEventListener('pointerleave', reset);
      return () => {
        element.removeEventListener('pointermove', move);
        element.removeEventListener('pointerleave', reset);
        gsap.killTweensOf([tilt, photo]);
        gsap.set([tilt, photo], { clearProps: 'transform' });
      };
    });

    const scroll = element.querySelector<HTMLElement>('.parallax-scroll');
    const context = gsap.context(() => {
      if (scroll) {
        gsap.fromTo(
          scroll,
          { yPercent: -depth },
          {
            yPercent: depth,
            ease: 'none',
            scrollTrigger: { trigger: element, start: 'top bottom', end: 'bottom top', scrub: 0.45 },
          },
        );
      }
    }, element);

    return () => {
      media.revert();
      context.revert();
    };
  }, [reduced, depth]);

  return (
    <div ref={root} className={`parallax ${className}`}>
      <div className="parallax-tilt">
        {children}
        <span className="pointer-glow" aria-hidden="true" />
      </div>
    </div>
  );
}
