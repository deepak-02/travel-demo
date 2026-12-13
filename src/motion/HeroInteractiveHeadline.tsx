import { useEffect, useRef } from 'react';
import { useReducedMotion } from './runtime';

interface HeroInteractiveHeadlineProps {
  lines: string[];
  accent: string;
}

export function HeroInteractiveHeadline({ lines, accent }: HeroInteractiveHeadlineProps) {
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const h1 = h1Ref.current;
    if (!h1 || reduced) return;
    const fine = window.matchMedia('(pointer: fine) and (hover: hover)');
    if (!fine.matches) return;

    const chars = Array.from(h1.querySelectorAll<HTMLElement>('.hero-char'));
    if (!chars.length) return;

    interface CharState {
      el: HTMLElement;
      cx: number;
      cy: number;
      tx: number;
      ty: number;
      x: number;
      y: number;
      scale: number;
      tScale: number;
    }

    let states: CharState[] = [];

    const measure = () => {
      states = chars.map(el => {
        const prev = el.style.transform;
        el.style.transform = '';
        const r = el.getBoundingClientRect();
        el.style.transform = prev;
        return {
          el,
          cx: r.left + r.width / 2,
          cy: r.top + r.height / 2,
          tx: 0,
          ty: 0,
          x: 0,
          y: 0,
          scale: 1,
          tScale: 1,
        };
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(h1);
    window.addEventListener('scroll', measure, { passive: true });

    let pointerX = -9999;
    let pointerY = -9999;
    let active = false;
    let frame = 0;
    const RADIUS = 150;

    const tick = () => {
      frame = 0;
      let moving = false;

      for (let i = 0; i < states.length; i++) {
        const s = states[i];
        if (active) {
          const dx = s.cx - pointerX;
          const dy = s.cy - pointerY;
          const dist = Math.hypot(dx, dy);
          if (dist < RADIUS && dist > 0.1) {
            const power = 1 - dist / RADIUS;
            const eased = power * power;
            s.tx = (dx / dist) * eased * 18;
            s.ty = (dy / dist) * eased * 14 - eased * 6;
            s.tScale = 1 + eased * 0.11;
          } else {
            s.tx = 0;
            s.ty = 0;
            s.tScale = 1;
          }
        } else {
          s.tx = 0;
          s.ty = 0;
          s.tScale = 1;
        }

        s.x += (s.tx - s.x) * 0.16;
        s.y += (s.ty - s.y) * 0.16;
        s.scale += (s.tScale - s.scale) * 0.16;

        const distLeft = Math.abs(s.tx - s.x) + Math.abs(s.ty - s.y) + Math.abs(s.tScale - s.scale);
        if (distLeft > 0.015 || Math.abs(s.x) > 0.02 || Math.abs(s.y) > 0.02 || Math.abs(s.scale - 1) > 0.002) {
          moving = true;
          s.el.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) scale(${s.scale.toFixed(3)})`;
        } else if (s.el.style.transform) {
          s.x = 0;
          s.y = 0;
          s.scale = 1;
          s.el.style.transform = '';
        }
      }

      if (moving || active) {
        frame = requestAnimationFrame(tick);
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const rect = h1.getBoundingClientRect();
      pointerX = e.clientX;
      pointerY = e.clientY;
      h1.style.setProperty('--hx', `${((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100}%`);
      h1.style.setProperty('--hy', `${((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100}%`);
      active =
        e.clientX >= rect.left - 80 &&
        e.clientX <= rect.right + 80 &&
        e.clientY >= rect.top - 80 &&
        e.clientY <= rect.bottom + 80;
      if (active) {
        h1.classList.add('is-hovered');
      } else {
        h1.classList.remove('is-hovered');
      }
      schedule();
    };

    const onLeave = () => {
      active = false;
      h1.classList.remove('is-hovered');
      schedule();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener('scroll', measure);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      chars.forEach(el => {
        el.style.transform = '';
      });
    };
  }, [reduced]);

  const fullText = `${lines.join(' ')} ${accent}`;

  const renderWords = (text: string, isAccent = false) =>
    text.split(' ').map((word, wIdx, arr) => (
      <span key={`${word}-${wIdx}`} className="hero-word-group">
        <span className={`hero-word ${isAccent ? 'is-accent' : ''}`}>
          {Array.from(word).map((ch, cIdx) => (
            <span key={`${ch}-${cIdx}`} className="hero-char" aria-hidden="true">
              {ch}
            </span>
          ))}
        </span>
        {wIdx < arr.length - 1 ? ' ' : null}
      </span>
    ));

  return (
    <h1 ref={h1Ref} className="hero-headline-interactive hero-entry" aria-label={fullText}>
      <span className="hero-line" aria-hidden="true">
        {renderWords(lines[0])}
      </span>
      <span className="hero-line" aria-hidden="true">
        {renderWords(lines.slice(1).join(' '))} {renderWords(accent, true)}
      </span>
    </h1>
  );
}
