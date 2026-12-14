import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { packages, site } from '../../app/content';
import { BookingButtons } from '../../features/booking/Booking';
import { Photo } from '../ui/Photo';
import { gsap, useReducedMotion } from '../../motion/runtime';

const slides = site.enquiry.slides.map((slide) => ({
  ...slide,
  trip: packages.find((trip) => trip.id === slide.id)!,
}));

export function Enquiry() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const slide = slides[index];
  const playing = visible && !paused && !hovered && !reduced;
  const step = (direction: number) => {
    setPaused(true);
    setIndex((i) => (i + direction + slides.length) % slides.length);
  };

  useEffect(() => {
    let onScreen = false;
    const update = () => setVisible(onScreen && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.intersectionRatio >= 0.25;
        update();
      },
      { threshold: 0.25 },
    );
    observer.observe(root.current!);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), 6500);
    return () => window.clearInterval(timer);
  }, [playing]);

  useLayoutEffect(() => {
    const element = root.current;
    if (!element || reduced) return;
    const context = gsap.context(() => {
      gsap.fromTo(
        '.enquiry-photo-parallax',
        { yPercent: -7 },
        {
          yPercent: 7,
          ease: 'none',
          scrollTrigger: { trigger: element, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
        },
      );
    }, element);
    return () => context.revert();
  }, [reduced]);

  return (
    <section
      className="enquiry section"
      id="enquiry"
      ref={root}
      aria-roledescription="carousel"
      aria-label="Plan a journey"
      onFocus={(e) => {
        if (e.target.matches(':focus-visible')) setPaused(true);
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') step(-1);
        if (e.key === 'ArrowRight') step(1);
      }}
      onTouchStart={(e) => {
        const finger = e.touches[0];
        start.current = e.touches.length === 1 ? { x: finger.clientX, y: finger.clientY } : null;
      }}
      onTouchCancel={() => {
        start.current = null;
      }}
      onTouchEnd={(e) => {
        if (!start.current) return;
        const finger = e.changedTouches[0],
          dx = finger.clientX - start.current.x,
          dy = finger.clientY - start.current.y;
        start.current = null;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
      }}
    >
      <div className="enquiry-scene" aria-hidden="true">
        <div className="enquiry-photo-parallax">
          {slides.map((item, i) => (
            <Photo
              key={item.id}
              className={i === index ? 'is-current' : ''}
              path={item.image}
              alt=""
            />
          ))}
        </div>
        <div className="enquiry-overlay" />
      </div>
      <div className="enquiry-content">
        <p className="eyebrow">{site.enquiry.eyebrow}</p>
        <div aria-live={playing ? 'off' : 'polite'} aria-atomic="true" className="enquiry-captions">
          {slides.map((item, i) => (
            <div key={item.id} aria-hidden={i !== index}>
              <h2>{item.title}</h2>
              <p className="lead">{item.description}</p>
            </div>
          ))}
        </div>
        <div
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onClick={() => setPaused(true)}
        >
          <BookingButtons trip={slide.trip} />
        </div>
      </div>
      <div className="enquiry-controls">
        <span className="eyebrow" aria-hidden="true">
          0{index + 1}{' '}
          <i>
            <b style={{ width: ((index + 1) / slides.length) * 100 + '%' }} />
          </i>{' '}
          0{slides.length}
        </span>
        <div>
          {!reduced && (
            <button
              className="icon-button"
              aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
              onClick={() => setPaused((value) => !value)}
            >
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          )}
          <button
            className="icon-button"
            aria-label="Previous destination"
            onClick={() => step(-1)}
          >
            <ArrowLeft size={20} />
          </button>
          <button className="icon-button" aria-label="Next destination" onClick={() => step(1)}>
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </section>
  );
}
