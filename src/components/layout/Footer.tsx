import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight, Globe, Instagram, Twitter, Youtube } from 'lucide-react';
import { asset, credits, labels, site } from '../../app/content';

const socialIcons = {
  instagram: Instagram,
  youtube: Youtube,
  twitter: Twitter,
  globe: Globe,
};

export function Footer() {
  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="footer">
      <div className="section footer-inner">
        <div className="footer-main">
          <div>
            <Link to="/" className="brand">
              <img src={asset(site.brand.logo)} width="32" height="32" alt="" />
              {site.brand.name}
            </Link>
            <p className="lead">{site.brand.tagline}</p>
            <p className="micro">{site.brand.location}</p>
            {site.contact.social.length > 0 && (
              <div className="footer-social" aria-label="Social media">
                {site.contact.social.map(item => {
                  const Icon = socialIcons[item.icon as keyof typeof socialIcons] ?? Globe;
                  return item.href.startsWith('/') ? (
                    <Link key={item.label} to={item.href} className="icon-button" aria-label={item.label}>
                      <Icon size={17} />
                    </Link>
                  ) : (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="icon-button"
                      aria-label={item.label}
                    >
                      <Icon size={17} />
                    </a>
                  );
                })}
              </div>
            )}
          </div>
          <nav aria-label={labels.footerAria}>
            <p className="eyebrow">Navigation</p>
            {site.navigation.map(item => (
              <Link to={item.path} key={item.path}>
                {item.label}
              </Link>
            ))}
            <Link to="/about#photo-credits">{labels.photoCredits}</Link>
          </nav>
          <div>
            <p className="eyebrow">{labels.contact}</p>
            <p>{site.contact.displayPhone}</p>
            <Link className="button outline" to="/about#enquiry">
              {labels.plan}
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>

        <div className="footer-wordmark" aria-hidden="true">
          <span>{site.brand.name}</span>
          <button type="button" className="icon-button footer-top" onClick={scrollTop} aria-label="Back to top">
            <ArrowUp size={18} />
          </button>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {site.brand.fullName}</span>
          <span>{site.brand.demo ? labels.footer : ''}</span>
          <span>{credits.length} photo credits</span>
        </div>
      </div>
    </footer>
  );
}
