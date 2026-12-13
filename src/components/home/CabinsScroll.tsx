import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { site } from '../../app/content';
import { Photo } from '../ui/Photo';
import { Reveal } from '../../motion/Reveal';
import { gsap, useReducedMotion } from '../../motion/runtime';

export function CabinsScroll() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const cabins = site.home.cabins;

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track || reduced) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 769px)', () => {
      const distance = () => Math.max(0, track.scrollWidth - section.clientWidth + 80);

      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          pin: true,
          scrub: 0.65,
          invalidateOnRefresh: true,
          end: () => `+=${Math.max(distance() * 1.1, 1200)}`,
          onUpdate: self => {
            if (progressRef.current) {
              progressRef.current.style.transform = `scaleX(${self.progress})`;
            }
          },
        },
      });

      const slides = track.querySelectorAll<HTMLElement>('.cabin-slide');
      slides.forEach((slide, idx) => {
        const frame = slide.querySelector<HTMLElement>('.cabin-frame');
        const photo = slide.querySelector<HTMLElement>('.cabin-photo-inner');
        if (frame && idx > 0) {
          gsap.fromTo(
            frame,
            { scale: 0.93 },
            {
              scale: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: slide,
                containerAnimation: tween,
                start: 'left 92%',
                end: 'left 50%',
                scrub: true,
              },
            },
          );
        }
        if (photo) {
          gsap.fromTo(
            photo,
            { xPercent: -7 },
            {
              xPercent: 7,
              ease: 'none',
              scrollTrigger: {
                trigger: slide,
                containerAnimation: tween,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            },
          );
        }
      });

      return () => {
        tween.kill();
      };
    });

    return () => mm.revert();
  }, [reduced]);

  return (
    <section className="cabins-pinned" id="cabins" ref={sectionRef}>
      <div className="cabins-header section">
        <Reveal>
          <p className="eyebrow">{cabins.eyebrow}</p>
          <h2>{cabins.title}</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="lead">{cabins.description}</p>
        </Reveal>
      </div>

      <div className="cabins-viewport">
        <div className="cabins-track" ref={trackRef}>
          {cabins.items.map((item, i) => (
            <Link
              key={item.index}
              to={item.link}
              className={`cabin-slide ${i % 2 === 1 ? 'is-offset' : ''}`}
            >
              <div className="cabin-frame">
                <div className="cabin-photo-inner">
                  <Photo path={item.image} alt={item.name} />
                </div>
                <div className="cabin-shade" />
                <span className="cabin-index glass">{item.index}</span>
                <span className="cabin-location glass">{item.location}</span>
              </div>
              <div className="cabin-caption">
                <div className="cabin-caption-head">
                  <h3>{item.name}</h3>
                  <span className="glass-circle cabin-arrow" aria-hidden="true">
                    <ArrowUpRight size={15} />
                  </span>
                </div>
                <p className="cabin-lead">{item.caption}</p>
                <p className="cabin-detail">{item.detail}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="cabins-progress-wrap">
        <span className="micro">SCROLL TO EXPLORE INDIA</span>
        <div className="cabins-progress-track">
          <div className="cabins-progress-bar" ref={progressRef} />
        </div>
        <span className="micro">01 — 0{cabins.items.length}</span>
      </div>
    </section>
  );
}
