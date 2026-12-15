import { designPath } from '../app/design';
import { GuestStories } from '../components/travel/GuestStories';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { asset, gallery, labels, site } from '../app/content';
import { HeroSection } from '../components/home/HeroSection';
import { SectionHeading } from '../components/ui/Section';
import { GalleryGrid } from '../features/gallery/GalleryGrid';
import { Enquiry } from '../components/travel/Enquiry';

export default function Home() {
  const memories = site.home.galleryIds.flatMap((id) => gallery.filter((photo) => photo.id === id));
  return (
    <>
      <HeroSection />
      <div className="operator-surface">
        <div className="section operator-strip">
          <section className="operator-banner" aria-labelledby="operator-heading">
            <img src={asset('assets/stories/tealodge.webp')} alt="" loading="lazy" />
            <p className="eyebrow">Web design by Deepak</p>
            <h2 id="operator-heading">Run a travel business?</h2>
            <p className="lead">
              I build custom websites for tour operators, camps and resorts. Show guests where
              they’ll stay and let them enquire directly on WhatsApp.
            </p>
            <Link className="button primary" to={designPath} viewTransition>
              Explore travel web design <ArrowUpRight size={16} aria-hidden />
            </Link>
          </section>
        </div>
      </div>
      <div className="journal">
        <section className="section">
          <SectionHeading
            eyebrow="Field notes"
            title="Beyond the tea gardens"
            action={
              <Link className="button" to="/gallery" viewTransition>
                {labels.gallery}
                <ArrowUpRight size={17} />
              </Link>
            }
          />
          <GalleryGrid photos={memories} />
        </section>
      </div>
      <GuestStories />
      <Enquiry />
    </>
  );
}
