import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Compass, Mountain, Users } from 'lucide-react';
import { gallery, labels, packages, site } from '../app/content';
import { HeroSection } from '../components/home/HeroSection';
import { CabinsScroll } from '../components/home/CabinsScroll';
import { ForecastSection } from '../components/home/ForecastSection';
import { ExperienceCollage } from '../components/home/ExperienceCollage';
import { QuoteSection } from '../components/home/QuoteSection';
import { SectionHeading } from '../components/ui/Section';
import { PackageCard } from '../components/travel/PackageCard';
import { DestinationCard } from '../components/travel/DestinationCard';
import { Enquiry } from '../components/travel/Enquiry';
import { GalleryGrid } from '../features/gallery/GalleryGrid';
import { Reveal } from '../motion/Reveal';

const ParticleTitle = lazy(() => import('../motion/ParticleTitle'));
const valueIcons = { compass: Compass, users: Users, mountain: Mountain };

export default function Home() {
  const home = site.home;
  const featured = packages.filter(trip => trip.featured);
  const memories = gallery.filter(photo => home.galleryIds.includes(photo.id));

  return (
    <>
      <HeroSection />
      <CabinsScroll />
      <ForecastSection />
      <ExperienceCollage />

      <section className="section">
        <SectionHeading
          eyebrow={home.featuredEyebrow}
          title={home.featuredTitle}
          description={home.featuredText}
          action={
            <Link className="button outline" to="/explore">
              {labels.viewAll}
              <ArrowUpRight size={17} />
            </Link>
          }
        />
        <div className="package-grid">
          {featured.map((trip, i) => (
            <Reveal key={trip.id} delay={(i % 3) * 0.08}>
              <PackageCard trip={trip} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section destinations-section">
        <SectionHeading
          eyebrow={home.regionsEyebrow}
          title={home.regionsTitle}
          description={home.regionsText}
        />
        <div className="destination-grid">
          {home.regions.map((region, i) => (
            <Reveal key={region.region} delay={(i % 3) * 0.08}>
              <DestinationCard item={region} index={i} />
            </Reveal>
          ))}
        </div>
      </section>

      {site.motion.particles && (
        <section className="section particle-band" aria-hidden="true">
          <Suspense fallback={<div className="particle-title">{home.particleWord}</div>}>
            <ParticleTitle word={home.particleWord} />
          </Suspense>
        </section>
      )}

      <QuoteSection />

      <section className="section values-band">
        <SectionHeading eyebrow={home.whyEyebrow} title={home.whyTitle} />
        <div className="values-grid">
          {home.values.map((value, i) => {
            const Icon = valueIcons[value.icon as keyof typeof valueIcons] ?? Compass;
            return (
              <Reveal key={value.title} delay={i * 0.1}>
                <article className="value-row">
                  <span className="value-icon glass-circle">
                    <Icon size={20} />
                  </span>
                  <div>
                    <h3>{value.title}</h3>
                    <p className="lead">{value.text}</p>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="section">
        <SectionHeading
          eyebrow={home.galleryEyebrow}
          title={home.galleryTitle}
          description={home.galleryText}
          action={
            <Link className="button outline" to="/gallery">
              {labels.gallery}
              <ArrowUpRight size={17} />
            </Link>
          }
        />
        <GalleryGrid photos={memories} />
      </section>

      <Enquiry />
    </>
  );
}
