import { useEffect, type RefObject } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger, useReducedMotion } from './runtime';
import 'lenis/dist/lenis.css';

export function SmoothScroll({ scroll }: { scroll: RefObject<Lenis | null> }) {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    gsap.ticker.lagSmoothing(0);
    const lenis = new Lenis({
      lerp: 0.11,
      smoothWheel: true,
      syncTouch: false,
    });
    scroll.current = lenis;
    const update = () => ScrollTrigger.update();
    const tick = (seconds: number) => lenis.raf(seconds * 1000);
    lenis.on('scroll', update);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      lenis.off('scroll', update);
      scroll.current = null;
      lenis.destroy();
    };
  }, [reduced, scroll]);

  return null;
}
