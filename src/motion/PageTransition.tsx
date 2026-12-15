import { designPath, designTitle, designDescription } from '../app/design';
import { useLayoutEffect, useRef, useState } from 'react';
import type Lenis from 'lenis';
import { useLocation } from 'react-router-dom';
import { gsap, ScrollTrigger, useReducedMotion } from './runtime';
import { packages, site } from '../app/content';

// Keep the current route mounted until the mist covers it. Query filters and
// same-page anchors should update in place without replaying the transition.
export function usePageTransition() {
  const location = useLocation();
  const [shown, setShown] = useState(location);
  const reduced = useReducedMotion();
  const mist = useRef<HTMLDivElement>(null);
  const scroll = useRef<Lenis | null>(null);
  const leaving = location.pathname !== shown.pathname;
  useLayoutEffect(() => {
    const previous = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    return () => {
      history.scrollRestoration = previous;
    };
  }, []);
  useLayoutEffect(() => {
    if (!leaving) {
      // Remember filters and anchors on the outgoing page during the next cover.
      if (shown !== location) setShown(location);
      return;
    }
    if (reduced) {
      setShown(location);
      return;
    }
    mist.current!.classList.add('is-moving');
    const cover = gsap.to(mist.current, {
      autoAlpha: 1,
      duration: 0.34,
      ease: 'power2.inOut',
      overwrite: true,
      onComplete: () => setShown(location),
    });
    return () => {
      cover.kill();
    };
  }, [location, leaving, reduced, shown]);
  return { mist, scroll, reduced, leaving, page: leaving ? shown : location };
}

export function PageReady({
  page,
  leaving,
  mist,
  scroll,
  reduced,
}: ReturnType<typeof usePageTransition>) {
  const previous = useRef(page);
  const mounted = useRef(false);
  // This lives inside Suspense, so a slow page import stays behind the mist.
  useLayoutEffect(() => {
    if (leaving) return;
    const changed = !mounted.current || previous.current.pathname !== page.pathname;
    const navigateTop =
      previous.current.key !== page.key && page.search === previous.current.search && !page.hash;
    mounted.current = true;
    previous.current = page;
    const current = packages.find((trip) => page.pathname === '/package/' + trip.id);
    const design = page.pathname === designPath;
    document.querySelector('meta[name="description"]')?.setAttribute('content', design ? designDescription : site.seo.description);
    document.title = design ? designTitle : current ? current.title + ' | ' + site.brand.name : site.seo.title;
    const anchor = page.hash && document.getElementById(page.hash.slice(1));
    if (changed || anchor || navigateTop) {
      const y = anchor ? anchor.getBoundingClientRect().top + window.scrollY - 90 : 0;
      if (scroll.current) {
        scroll.current.resize();
        scroll.current.scrollTo(y, { immediate: changed, force: true });
      } else window.scrollTo({ top: y, behavior: 'instant' });
      ScrollTrigger.refresh();
    }

    const layer = mist.current!;
    if (!layer.classList.contains('is-moving')) return;
    let disposed = false;
    function reveal() {
      if (disposed) return;
      disposed = true;
      gsap.to(layer, {
        autoAlpha: 0,
        duration: reduced ? 0 : 0.56,
        ease: 'power2.out',
        onComplete: () => {
          layer.classList.remove('is-moving');
        },
        overwrite: true,
      });
    }
    const image = anchor
      ? anchor.querySelector<HTMLImageElement>('.is-current img')
      : document.querySelector<HTMLImageElement>('main img');
    if (!reduced && image && !image.complete && Number(layer.style.opacity) > 0) {
      image.decode().then(reveal, reveal);
    } else reveal();
    // A broken or slow image must never leave navigation covered.
    const timer = disposed ? undefined : window.setTimeout(reveal, 650);
    return () => {
      disposed = true;
      clearTimeout(timer);
      gsap.killTweensOf(layer);
    };
  }, [page, leaving, scroll, mist, reduced]);
  return null;
}
