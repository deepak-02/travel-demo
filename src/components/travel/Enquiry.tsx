import { useLayoutEffect, useRef } from 'react';
import { site } from '../../app/content';
import { BookingButtons } from '../../features/booking/Booking';
import { Photo } from '../ui/Photo';
import { Reveal } from '../../motion/Reveal';
import { gsap, useReducedMotion } from '../../motion/runtime';

export function Enquiry() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const data = site.enquiry;

  useLayoutEffect(() => {
    const element = root.current;
    if (!element || reduced) return;
    const context = gsap.context(() => {
      gsap.fromTo(
        '.enquiry-photo-parallax',
        { yPercent: -10 },
        {
          yPercent: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: element,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.5,
          },
        },
      );
    }, element);
    return () => context.revert();
  }, [reduced]);

  return (
    <section className="enquiry section" id="enquiry" ref={root}>
      <div className="enquiry-scene">
        <div className="enquiry-photo-parallax">
          <Photo path={data.image} alt="" />
        </div>
        <div className="enquiry-overlay" />
      </div>
      <Reveal className="enquiry-content">
        <p className="eyebrow">{data.eyebrow}</p>
        <h2>{data.title}</h2>
        <p className="lead">{data.description}</p>
        <BookingButtons />
      </Reveal>
    </section>
  );
}
