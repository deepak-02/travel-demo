import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger, useReducedMotion } from './runtime';
import 'lenis/dist/lenis.css';

export function SmoothScroll() {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    gsap.ticker.lagSmoothing(0);
    const lenis = new Lenis({
      lerp: 0.11,
      smoothWheel: true,
      syncTouch: false,
    });
    const update = () => ScrollTrigger.update();
    const tick = (seconds: number) => lenis.raf(seconds * 1000);
    lenis.on('scroll', update);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      lenis.off('scroll', update);
      lenis.destroy();
    };
  }, [reduced]);

  return null;
}
