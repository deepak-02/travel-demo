import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { gsap, useReducedMotion } from './runtime';

export function Reveal({ children, className = '', delay = 0 }: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    if (reduced || !ref.current) return;
    const element = ref.current;
    const context = gsap.context(() => {
      gsap.from(element, {
        y: 34,
        scale: 0.98,
        opacity: 0,
        duration: 0.8,
        delay: Math.min(delay, 0.18),
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: element, start: 'top 94%', once: true },
      });
    }, element);
    return () => context.revert();
  }, [reduced, delay]);

  return <div ref={ref} className={className}>{children}</div>;
}
