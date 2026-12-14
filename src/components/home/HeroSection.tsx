import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUpRight,
  MapPin,
  Pause,
  Play,
  Landmark,
  Mountain,
  Sprout,
  Ship,
  House,
  Utensils,
  Trees,
  Waves,
} from 'lucide-react';
import { gsap, useReducedMotion } from '../../motion/runtime';
import { packages, site, money } from '../../app/content';

const scenes = site.hero.scenes;
const trips = scenes.map((scene) => packages.find((trip) => trip.id === scene.id)!);
const art = (id: string) => '/assets/hero/' + id + '.webp';

const munnarHighlights = ['Tea Museum', 'Tea gardens', 'Vattavada farms'];
const trailSets: Record<string, (typeof MapPin)[]> = {
  munnar: [Landmark, Mountain, Sprout],
  alappuzha: [Ship, House, Utensils],
  wayanad: [Trees, Waves, Landmark],
};

export function HeroSection() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const compact = useRef(matchMedia('(max-height:609px)'));
  const [short, setShort] = useState(compact.current.matches);
  useEffect(() => {
    const query = compact.current;
    const update = () => setShort(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const reduced = useReducedMotion();
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const last = useRef(0);
  const highlights = trips[index].id === 'munnar' ? munnarHighlights : trips[index].highlights;
  const idle = paused || reduced;
  const select = (n: number) => {
    setIndex(n);
    setPaused(true);
  };

  useEffect(() => {
    const movie = video.current!;
    const update = () => {
      if (
        idle ||
        document.hidden ||
        root.current!.getBoundingClientRect().top < -innerHeight * 0.45
      )
        movie.pause();
      else movie.play().catch(() => {});
    };
    update();
    document.addEventListener('visibilitychange', update);
    window.addEventListener('scroll', update, { passive: true });
    const interval = window.setInterval(() => {
      if (
        !idle &&
        !document.hidden &&
        scrollY < 40 &&
        !document.activeElement?.closest('.headline-group')
      )
        setIndex((n) => (n + 1) % trips.length);
    }, 10000);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('scroll', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, [idle, index]);

  useLayoutEffect(() => {
    const stage = root.current!;
    const slides = stage.querySelectorAll<HTMLElement>('.vista');
    const previous = last.current;
    last.current = index;
    slides.forEach((s, n) => {
      s.classList.toggle('leaving', !reduced && previous !== index && n === previous);
      s.style.zIndex = n === index ? '2' : '1';
      s.style.visibility = n === index || n === previous ? 'visible' : 'hidden';
      s.style.maskImage = 'none';
    });
    if (previous === index) return;
    if (reduced) {
      slides[previous].style.visibility = 'hidden';
      return;
    }
    const incoming = slides[index],
      haze = stage.querySelector<HTMLElement>('.passing-cloud')!;
    // Hide the incoming image before the first animation tick, even during rapid selections.
    incoming.style.maskImage = 'linear-gradient(transparent, transparent)';
    const progress = { p: 0 };
    const wipe = gsap.to(progress, {
      p: 1,
      duration: 1.3,
      ease: 'power2.inOut',
      onUpdate() {
        const edge = progress.p * 135;
        incoming.style.maskImage =
          'linear-gradient(to left, black ' +
          (edge - 35) +
          '%,rgba(0,0,0,.6) ' +
          (edge - 17.5) +
          '%,transparent ' +
          edge +
          '%)';
        haze.style.transform = 'translateX(' + (100 - edge) + 'vw)';
        haze.style.opacity = String(0.8 * Math.sin(Math.PI * progress.p));
      },
      onComplete() {
        slides[previous].style.visibility = 'hidden';
        slides[previous].classList.remove('leaving');
        incoming.style.maskImage = 'none';
      },
    });
    return () => {
      wipe.kill();
      haze.style.opacity = '0';
    };
  }, [index, reduced]);

  useLayoutEffect(() => {
    if (reduced || short) return;
    const stage = root.current!;
    const pin = stage.querySelector<HTMLElement>('.pinned')!;
    const face = stage.querySelector<HTMLElement>('.front')!;
    const context = gsap.context(() => {
      const deck = stage.querySelector<HTMLElement>('.deck')!;
      const mobile = matchMedia('(max-width:720px)');
      const syncControls = ({ progress }: { progress: number }) => {
        face.inert = progress >= 0.28;
        deck.inert = progress < 0.8;
      };
      const scroll = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          // Follow the sticky element's actual travel, including mobile browser chrome.
          end: () => '+=' + (stage.offsetHeight - pin.offsetHeight),
          scrub: true,
          invalidateOnRefresh: true,
          onRefresh: syncControls,
          onUpdate: syncControls,
        },
        defaults: { ease: 'none' },
      });
      // Keep the composited video and clouds out of the zoomed photo layer.
      scroll
        .to('.scenery', { scale: 1.21, yPercent: -4, duration: 0.74 }, 0)
        .to('.headline-group', { '--lift': '-24%', autoAlpha: 0, duration: 0.24 }, 0.08)
        .to('.orbit', { '--leave': '84%', autoAlpha: 0, duration: 0.27 }, 0.02)
        .to('.trail-notes,.cinema', { y: 46, autoAlpha: 0, duration: 0.23 }, 0.02)
        .fromTo('.fog-rise', { yPercent: 90 }, { yPercent: -46, duration: 0.68 }, 0)
        .to('.fog-rise', { opacity: 1, duration: 0.18 }, 0.04)
        .to('.fog-rise', { opacity: 0, duration: 0.24 }, 0.4)
        .to('.paper', { opacity: 1, duration: 0.4 }, 0.16)
        .fromTo('.deck', { autoAlpha: 0, y: 55 }, { autoAlpha: 1, y: 0, duration: 0.18 }, 0.34)
        .fromTo('.fan', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 }, 0.405)
        .fromTo(
          '.postcard > div, .postcard > span',
          { opacity: 0 },
          { opacity: 1, duration: 0.12 },
          0.64,
        )
        .fromTo('.all-trips', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.14 }, 0.8)
        .to('.deck', { opacity: 1, duration: 0.06 }, 0.94);

      // Initialize every pose before the deck appears. A staggered fromTo can
      // expose later cards at their final positions during ScrollTrigger refresh.
      deck.querySelectorAll('.postcard').forEach((card, i) => {
        const side = i % 2 ? 1 : -1;
        scroll.fromTo(
          card,
          {
            z: -530,
            rotationX: 38,
            rotationY: -side * 30,
            rotationZ: side * 16,
            xPercent: () => (mobile.matches ? -side * 50 : (1.5 - i) * 92),
            yPercent: 55,
          },
          {
            z: 0,
            xPercent: 0,
            yPercent: 0,
            rotationX: 0,
            rotationY: 0,
            rotationZ: 0,
            duration: 0.4,
            ease: 'power2.out',
          },
          0.42 + i * 0.035,
        );
      });
    }, stage);
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || stage.classList.contains('still')) return;
      if (face.inert) return;
      gsap.to(stage, {
        '--dx': (event.clientX / innerWidth - 0.5) * -2 + '%',
        '--dy': (event.clientY / innerHeight - 0.5) * -1.6 + '%',
        duration: 1,
        overwrite: 'auto',
      });
    };
    stage.addEventListener('pointermove', move);
    return () => {
      stage.removeEventListener('pointermove', move);
      gsap.killTweensOf(stage);
      context.revert();
      stage.querySelectorAll<HTMLElement>('.front,.deck').forEach((el) => (el.inert = false));
    };
  }, [reduced, short]);

  return (
    <section
      ref={root}
      className={'tea-stage' + (idle ? ' still' : '')}
      aria-label="Kerala journeys"
    >
      <div className="pinned">
        <div className="front">
          <div className="world">
            <div className="scenery">
              {scenes.map((scene, n) => (
                <div className={'vista' + (n === index ? ' current' : '')} key={scene.id}>
                  <picture>
                    <source
                      media="(max-aspect-ratio: 4/5)"
                      srcSet={'/assets/hero/' + scene.id + '-phone.webp'}
                    />
                    <img alt={scene.alt} src={art(scene.id)} fetchPriority={n ? 'low' : 'high'} />
                  </picture>
                </div>
              ))}
            </div>
            <video
              className="weather"
              ref={video}
              src="/assets/hero/mist.mp4"
              muted
              playsInline
              loop
              aria-hidden="true"
            />
            <div className="hillside-mist" />
            <div className="passing-cloud" />
          </div>
          <div className="headline-group">
            <div key={index} className={index ? 'scene-title long' : 'scene-title'}>
              <div className="place-label">
                <MapPin size={16} /> Kerala, India
              </div>
              <h1>{trips[index].destination}</h1>
              <p>{scenes[index].caption}</p>
              <Link viewTransition to={'/package/' + trips[index].id}>
                Explore {trips[index].destination} <ArrowUpRight size={19} />
              </Link>
            </div>
          </div>
          <div className="orbit" aria-label="Featured destinations">
            <div
              className="rings"
              style={{ top: 'calc(' + index + ' * (var(--thumb) + var(--space)))' }}
            />
            {trips.map((trip, n) => (
              <button
                key={trip.id}
                aria-label={'Show ' + trip.destination}
                aria-pressed={n === index}
                onClick={() => select(n)}
              >
                <img src={art(trip.id)} alt="" />
              </button>
            ))}
          </div>
          <ul className="trail-notes" aria-label="Trip highlights">
            {highlights.slice(0, 3).map((highlight, i) => {
              const Icon = trailSets[trips[index].id]?.[i] ?? MapPin;
              return (
                <li key={highlight}>
                  <Icon aria-hidden="true" />
                  {highlight}
                </li>
              );
            })}
          </ul>
          <div className="cinema">
            <div>
              {!reduced && (
                <button
                  aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
                  onClick={() => setPaused(!paused)}
                >
                  {paused ? <Play /> : <Pause />}
                </button>
              )}{' '}
              0{index + 1}
              <span className="time-track">
                <i key={index + String(idle)} />
              </span>
              03
            </div>
            <button
              onClick={() =>
                window.scrollTo({
                  top:
                    root.current!.querySelector<HTMLElement>('.deck')!.offsetTop ||
                    root.current!.offsetHeight -
                      root.current!.querySelector('.pinned')!.clientHeight,
                  behavior: reduced ? 'instant' : 'smooth',
                })
              }
            >
              Scroll to explore <ArrowDown size={16} />
            </button>
          </div>
        </div>
        <div className="fog-rise" />
        <div className="paper" />
        <div className="deck" id="kerala">
          <p className="place-label">The Kerala collection</p>
          <h2>
            From hills to <em>backwaters</em>
          </h2>
          <div className="fan">
            {[...trips, packages.find((t) => t.id === 'vattavada')!].map((trip, i) => (
              <Link key={trip.id} className="postcard" viewTransition to={'/package/' + trip.id}>
                <img src={i < 3 ? art(trip.id) : '/' + trip.image} alt="" />
                <span>
                  {trip.durationDays} days <ArrowUpRight />
                </span>
                <div>
                  <h3>{trip.destination}</h3>From {money(trip.price)} / person
                </div>
              </Link>
            ))}
          </div>
          <Link className="all-trips" viewTransition to="/explore">
            Explore all journeys <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
