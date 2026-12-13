import { useLayoutEffect, useRef } from 'react';
import { site } from '../../app/content';
import { Photo } from '../ui/Photo';
import { Reveal } from '../../motion/Reveal';
import { gsap, useReducedMotion } from '../../motion/runtime';

export function QuoteSection() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const quote = site.home.quote;

  useLayoutEffect(() => {
    const element = root.current;
    if (!element || reduced) return;
    const context = gsap.context(() => {
      gsap.fromTo(
        '.quote-bg img',
        { scale: 1.12, yPercent: -6 },
        {
          scale: 1,
          yPercent: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: element,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.9,
          },
        },
      );
    }, element);
    return () => context.revert();
  }, [reduced]);

  return (
    <section className="quote-section" ref={root}>
      <div className="quote-bg" aria-hidden="true">
        <Photo path={quote.image} alt="" />
        <div className="quote-shade" />
      </div>
      <div className="section quote-inner">
        <Reveal>
          <p className="eyebrow">{quote.eyebrow}</p>
          <blockquote className="quote-text">“{quote.text}”</blockquote>
          <div className="quote-attribution glass">
            <strong>{quote.author}</strong>
            <span className="micro">{quote.meta}</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
