import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { site } from '../../app/content';
import { Photo } from '../ui/Photo';
import { Reveal } from '../../motion/Reveal';
import { gsap, useReducedMotion } from '../../motion/runtime';

const speeds = [-26, 34, -22, 38, -28];

export function ExperienceCollage() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const experiences = site.home.experiences;

  useLayoutEffect(() => {
    const element = root.current;
    if (!element || reduced) return;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 769px)', () => {
      const items = element.querySelectorAll<HTMLElement>('.collage-card');
      items.forEach((card, i) => {
        const shift = speeds[i % speeds.length];
        gsap.fromTo(
          card,
          { y: -shift },
          {
            y: shift,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          },
        );
      });
    });

    const ctx = gsap.context(() => {
      const photos = element.querySelectorAll<HTMLElement>('.collage-photo-parallax');
      photos.forEach(photo => {
        gsap.fromTo(
          photo,
          { yPercent: -9 },
          {
            yPercent: 9,
            ease: 'none',
            scrollTrigger: {
              trigger: photo.parentElement,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.5,
            },
          },
        );
      });
    }, element);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [reduced]);

  return (
    <section className="section collage-section" ref={root} id="experiences">
      <Reveal className="collage-header">
        <p className="eyebrow">{experiences.eyebrow}</p>
        <h2>{experiences.title}</h2>
        <p className="lead">{experiences.description}</p>
      </Reveal>

      <div className="collage-grid">
        {experiences.items.map((item, idx) => (
          <Reveal key={item.id} delay={idx * 0.08} className={`collage-slot slot-${idx + 1}`}>
            <Link to={item.link} className="collage-card">
              <div className="collage-media">
                <div className="collage-photo-parallax">
                  <Photo path={item.image} alt={item.title} />
                </div>
                <div className="collage-shade" />
                <span className="collage-tag">
                  {item.index} · {item.tag}
                </span>
                <span className="glass-circle collage-arrow" aria-hidden="true">
                  <ArrowUpRight size={15} />
                </span>
              </div>
              <div className="collage-copy">
                <h3>{item.title}</h3>
                <p>{item.caption}</p>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
