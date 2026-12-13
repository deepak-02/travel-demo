import { lazy, Suspense, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUpRight, Compass, Mountain, Sparkles } from 'lucide-react';
import { packages, site } from '../../app/content';
import { Photo } from '../ui/Photo';
import { HeroInteractiveHeadline } from '../../motion/HeroInteractiveHeadline';
import { gsap, useReducedMotion } from '../../motion/runtime';

const Aurora = lazy(() => import('../../motion/Aurora'));
const barIcons = [Sparkles, Compass, Mountain];

export function HeroSection() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const hero = site.hero;
  const horizonBar = hero.horizonBar;

  useLayoutEffect(() => {
    if (!root.current || reduced) return;
    const element = root.current;
    const context = gsap.context(() => {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.hero-photo', { scale: 1.08, duration: 1.9 }, 0)
        .from('.hero-entry', { y: 28, opacity: 0, stagger: 0.11, duration: 0.85, clearProps: 'transform,opacity' }, 0.06)
        .from('.hero-panel', { y: 18, opacity: 0, duration: 0.85, clearProps: 'transform,opacity' }, 0.35)
        .from('.horizon-dock', { y: 22, opacity: 0, duration: 0.85, clearProps: 'transform,opacity' }, 0.45);

      gsap.to('.hero-photo', {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: { trigger: element, start: 'top top', end: 'bottom top', scrub: 0.5 },
      });
      gsap.to('.hero-copy', {
        y: -48,
        opacity: 0.4,
        ease: 'none',
        scrollTrigger: { trigger: element, start: 'top top', end: 'bottom top', scrub: 0.5 },
      });
    }, element);
    return () => context.revert();
  }, [reduced]);

  return (
    <section className="hero" ref={root}>
      <div className="hero-photo">
        <Photo path={hero.image} alt={hero.imageAlt} eager />
      </div>
      {site.motion.webgl && !reduced && (
        <Suspense fallback={null}>
          <Aurora />
        </Suspense>
      )}
      <div className="hero-stars" aria-hidden="true" />
      <div className="hero-shade" />

      <div className="hero-copy">
        <p className="season glass hero-entry">
          <span className="status-dot" />
          {hero.eyebrow}
        </p>
        <HeroInteractiveHeadline lines={hero.headline} accent={hero.accent} />
        <p className="hero-description hero-entry">{hero.description}</p>
      </div>

      <Link className="hero-panel glass" to="/explore">
        <span className="micro">{hero.panelLabel}</span>
        <p>
          <strong>{packages.length}</strong> {hero.panelCaption}
        </p>
        <div className="panel-meter" />
        <span className="micro accent-text">{hero.panelFooter}</span>
      </Link>

      <div className="hero-bottom">
        <p className="hero-coordinate">
          {hero.footerLeft.map(line => (
            <span key={line}>{line}</span>
          ))}
        </p>

        <div className="horizon-dock" aria-label="Sanctuary and sky status">
          <div className="horizon-metrics">
            {horizonBar.items.map((item, idx) => {
              const Icon = barIcons[idx % barIcons.length];
              return (
                <div className="horizon-metric" key={item.label}>
                  <span className="micro">
                    {idx === 1 ? <span className="status-dot" /> : <Icon size={11} />}
                    {item.label}
                  </span>
                  <strong>{item.value}</strong>
                </div>
              );
            })}
          </div>
          <div className="horizon-actions">
            <Link className="button primary" to="/explore" viewTransition>
              {horizonBar.cta}
              <ArrowUpRight size={15} />
            </Link>
            <a className="icon-button" href="#cabins" aria-label="Scroll to glass cabins">
              <ArrowDown size={16} />
            </a>
          </div>
        </div>

        <p className="hero-coordinate right">
          {hero.footerRight.map(line => (
            <span key={line}>{line}</span>
          ))}
        </p>
      </div>
    </section>
  );
}
