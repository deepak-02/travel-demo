import { designPath } from './design';
import { lazy, Suspense, useEffect } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { BookingProvider } from '../features/booking/Booking';
import { usePageTransition, PageReady } from '../motion/PageTransition';
import { SmoothScroll } from '../motion/SmoothScroll';
import { gsap, useReducedMotion } from '../motion/runtime';
import { labels, site } from './content';

const TravelDesign = lazy(() => import('../pages/TravelDesign'));
const Home = lazy(() => import('../pages/Home'));
const Explore = lazy(() => import('../pages/Explore'));
const Package = lazy(() => import('../pages/Package'));
const Gallery = lazy(() => import('../pages/Gallery'));
const About = lazy(() => import('../pages/About'));

function ScrollProgress() {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const context = gsap.context(() => {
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
  }, [reduced]);
  return null;
}

export function App() {
  const transition = usePageTransition();
  return (
    <BookingProvider>
      <SmoothScroll scroll={transition.scroll} />
      <div ref={transition.mist} className="page-mist" aria-hidden="true" />
      <ScrollProgress />
      <div className="scroll-progress-bar" aria-hidden="true" />
      <a href="#main-content" className="skip-link">
        {labels.skip}
      </a>
      <Header />
      <main id="main-content" className="route-stage">
        <Suspense
          fallback={
            <div className="loading" role="status">
              {labels.loading}
            </div>
          }
        >
          <Routes location={transition.page}>
            <Route path={designPath} element={<TravelDesign />} />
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
                  <Link className="button primary" to="/explore">
                    {labels.back}
                  </Link>
                </section>
              }
            />
          </Routes>
          <PageReady {...transition} />
        </Suspense>
      </main>
      <Footer />
    </BookingProvider>
  );
}
