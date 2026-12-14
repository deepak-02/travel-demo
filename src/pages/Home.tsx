import { GuestStories } from '../components/travel/GuestStories';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { gallery, labels, site } from '../app/content';
import { HeroSection } from '../components/home/HeroSection';
import { SectionHeading } from '../components/ui/Section';
import { GalleryGrid } from '../features/gallery/GalleryGrid';
import { Enquiry } from '../components/travel/Enquiry';

export default function Home() {
  const memories = site.home.galleryIds.flatMap((id) => gallery.filter((photo) => photo.id === id));
  return (
    <>
      <HeroSection />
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
