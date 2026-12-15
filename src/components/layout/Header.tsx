import { designPath } from '../../app/design';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { asset, labels, site } from '../../app/content';

export function Header() {
  const [open, setOpen] = useState(false);
  const [pillStyle, setPillStyle] = useState<{ x: number; width: number; ready: boolean }>({
    x: 0,
    width: 0,
    ready: false,
  });
  const navRef = useRef<HTMLElement>(null);
  const location = useLocation();
  const isDesign = location.pathname === designPath;

  useEffect(() => setOpen(false), [location.key]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const updateIndicator = () => {
      const activeLink = nav.querySelector<HTMLElement>('a.active');
      if (!activeLink) {
        setPillStyle(prev => ({ ...prev, ready: false }));
        return;
      }
      setPillStyle({
        x: activeLink.offsetLeft,
        width: activeLink.offsetWidth,
        ready: true,
      });
    };

    updateIndicator();
    const frame = requestAnimationFrame(updateIndicator);
    const resize = new ResizeObserver(updateIndicator);
    resize.observe(nav);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
    };
  }, [location.pathname, open]);

  return (
    <header className="navigation navigation-persistent">
      <Link className="brand" to="/">
        <img src={asset(site.brand.logo)} alt="" width="29" height="29" />
        {site.brand.name}
      </Link>

      <nav ref={navRef} className={`nav-pill glass ${open ? 'is-open' : ''}`} aria-label={labels.navAria}>
        <span
          className={`nav-indicator ${pillStyle.ready ? 'is-ready' : ''}`}
          aria-hidden="true"
          style={{
            width: `${pillStyle.width}px`,
            transform: `translate3d(${pillStyle.x}px, 0, 0)`,
          }}
        />
        {site.navigation.map(item => (
          <NavLink key={item.path} to={item.path} end={item.path === '/'} viewTransition>
            {item.label}
          </NavLink>
        ))}
        <NavLink className="operator-link" to={designPath} viewTransition>
          For operators
        </NavLink>
      </nav>
      <Link className="operator-mobile" to={designPath} viewTransition>
        For operators <ArrowUpRight size={14} aria-hidden />
      </Link>

      <Link className="button primary nav-action" to={isDesign ? "/" : "/about#enquiry"} viewTransition>
        {isDesign ? 'Try the demo' : labels.plan}
        <ArrowUpRight size={15} />
      </Link>

      <button
        className="icon-button menu-toggle"
        aria-label={open ? labels.menuClose : labels.menu}
        aria-expanded={open}
        onClick={() => setOpen(value => !value)}
      >
        {open ? <X size={20} strokeWidth={2.2} /> : <Menu size={20} strokeWidth={2.2} />}
      </button>
    </header>
  );
}
