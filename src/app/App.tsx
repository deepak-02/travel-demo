import { lazy, Suspense, useEffect, useRef } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { BookingProvider } from '../features/booking/Booking';
import { SmoothScroll } from '../motion/SmoothScroll';
import { gsap, ScrollTrigger, useReducedMotion } from '../motion/runtime';
import { labels, packages, site } from './content';

const Home = lazy(() => import('../pages/Home'));
const Explore = lazy(() => import('../pages/Explore'));
const Package = lazy(() => import('../pages/Package'));
const Gallery = lazy(() => import('../pages/Gallery'));
const About = lazy(() => import('../pages/About'));

function RouteMotion() {
  const location = useLocation();
  const reduced = useReducedMotion();
  const previousPath = useRef('');
  useEffect(() => {
    if (location.pathname !== previousPath.current) {
      previousPath.current = location.pathname;
      if (!location.hash) window.scrollTo(0, 0);
      const current = packages.find(trip => location.pathname === `/package/${trip.id}`);
      document.title = current ? `${current.title} | ${site.brand.name}` : site.seo.title;
    }
    let frame = 0;
    let attempts = 0;
    const settle = () => {
      if (location.hash) {
        const target = document.getElementById(location.hash.slice(1));
        if (target) { target.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' }); ScrollTrigger.refresh(); return; }
      } else if (document.querySelector('main h1')) { ScrollTrigger.refresh(); return; }
      if (++attempts < 120) frame = requestAnimationFrame(settle);
    };
    frame = requestAnimationFrame(settle);
    return () => cancelAnimationFrame(frame);
  }, [location.pathname, location.hash, reduced]);
  useEffect(() => {
    if (reduced) return;
    const context = gsap.context(() => {
      gsap.fromTo(
        '.route-stage',
        { opacity: 0.35, y: 14 },
        { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out', clearProps: 'transform,opacity' },
      );
      gsap.to('.scroll-progress-bar', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.15,
        },
      });
    });
    return () => context.revert();
  }, [location.pathname, reduced]);
  return null;
}

export function App() {
  return (
    <BookingProvider>
      <SmoothScroll />
      <RouteMotion />
      <div className="scroll-progress-bar" aria-hidden="true" />
      <a href="#main-content" className="skip-link">{labels.skip}</a>
      <Header />
      <main id="main-content" className="route-stage">
        <Suspense fallback={<div className="loading" role="status">{labels.loading}</div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/package/:id" element={<Package />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/about" element={<About />} />
            <Route
              path="*"
              element={
                <section className="section empty">
                  <h1>{site.pages.notFound.title}</h1>
                  <p>{site.pages.notFound.description}</p>
                  <Link className="button primary" to="/explore">{labels.back}</Link>
                </section>
              }
            />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </BookingProvider>
  );
}
