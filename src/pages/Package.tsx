import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Check, MapPin, X } from 'lucide-react';
import { duration, gallery, labels, money, packages, site, tripPreferences } from '../app/content';

import { PageHero } from '../components/travel/PageHero';
import { BookingButtons } from '../features/booking/Booking';
import { GalleryGrid } from '../features/gallery/GalleryGrid';
import { PackageCard } from '../components/travel/PackageCard';
import { SectionHeading } from '../components/ui/Section';
import { Reveal } from '../motion/Reveal';

export default function Package() {
  const { id } = useParams();
  const trip = packages.find((item) => item.id === id);
  const [choice, setChoice] = useState({ id, index: 0 });
  if (!trip)
    return (
      <section className="section empty">
        <h1>{site.pages.notFound.title}</h1>
        <p>{site.pages.notFound.description}</p>
        <Link to="/explore" className="button primary">
          {labels.back}
        </Link>
      </section>
    );
  const option = trip.variants?.[choice.id === id ? choice.index : 0];
  const selected = option
    ? {
        ...trip,
        title: trip.title + ' · ' + option.label,
        price: option.price,
        priceUnit: option.unit,
      }
    : trip;
  const photos = trip.gallery.map((image) => gallery.find((p) => p.image === image)!);
  const related = packages
    .filter((item) => item.id !== id && item.region === trip.region)
    .slice(0, 3);
  return (
    <>
      <PageHero
        eyebrow={`${trip.region} / ${trip.destination}`}
        title={trip.title}
        description={trip.summary}
        image={
          site.hero.scenes.some((scene) => scene.id === id)
            ? 'assets/hero/' + id + '.webp'
            : trip.image
        }
      />
      <section className="section detail-layout">
        <article className="detail-content">
          <Link to="/explore" className="text-link">
            <ArrowLeft size={17} />
            {labels.back}
          </Link>
          <div className="detail-facts">
            {tripPreferences(selected) && <span>{tripPreferences(selected)}</span>}
            <span>
              <MapPin size={18} />
              {trip.destination}, {trip.state}
            </span>
            <span>
              <CalendarDays size={18} />
              {duration(trip)}
            </span>
          </div>
          <Reveal>
            <h2>{labels.highlights}</h2>
            <div className="highlight-list">
              {trip.highlights.map((item) => (
                <span key={item}>
                  <Check size={18} />
                  {item}
                </span>
              ))}
            </div>
          </Reveal>
          {trip.variants && (
            <section className="plan-options">
              <h2>{labels.variants}</h2>
              {trip.variants.map((v, i) => (
                <button
                  className="plan-choice glass"
                  key={v.label}
                  aria-pressed={v === option}
                  onClick={() => setChoice({ id, index: i })}
                >
                  <span>
                    <strong>{v.label}</strong>
                    <span>
                      {money(v.price)} {v.unit}
                    </span>
                  </span>
                  <span>{v.details}</span>
                </button>
              ))}
            </section>
          )}
          <Reveal>
            <h2>{labels.itinerary}</h2>
            <div className="timeline">
              {trip.itinerary.map((day, i) => (
                <details key={day.day} open={i === 0}>
                  <summary>
                    <span className="day-number">{String(day.day).padStart(2, '0')}</span>
                    {day.title}
                  </summary>
                  <p>{day.description}</p>
                </details>
              ))}
            </div>
          </Reveal>
          <Reveal className="inclusions">
            <div>
              <h2>{labels.included}</h2>
              {trip.inclusions.map((item) => (
                <p key={item}>
                  <Check size={18} />
                  {item}
                </p>
              ))}
            </div>
            <div>
              <h2>{labels.excluded}</h2>
              {trip.exclusions.map((item) => (
                <p key={item}>
                  <X size={18} />
                  {item}
                </p>
              ))}
            </div>
          </Reveal>
          <Reveal>
            <h2>{labels.notes}</h2>
            <ul className="notes">
              {trip.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal>
            <h2>{labels.galleryTitle}</h2>
            <GalleryGrid photos={photos} />
          </Reveal>
        </article>
        <aside className="booking-panel glass">
          <p className="eyebrow">{labels.details}</p>
          <h3>{trip.title}</h3>
          <span className="micro">{option?.label ?? labels.starting}</span>
          <p className="booking-price">
            {money(selected.price)} <small>{option?.unit ?? labels.perPerson}</small>
          </p>

          <p className="lead">{labels.packageDemo}</p>
          <BookingButtons trip={selected} />
          <small>{tripPreferences(selected)}</small>
        </aside>
      </section>
      <section className="section">
        <SectionHeading eyebrow={labels.explore} title={labels.related} />
        <div className="package-grid">
          {related.map((item) => (
            <PackageCard key={item.id} trip={item} />
          ))}
        </div>
      </section>
      <div className="mobile-booking glass">
        <strong>
          {money(selected.price)}
          <small> {option?.unit ?? labels.perPerson}</small>
        </strong>
        <BookingButtons trip={selected} compact />
      </div>
    </>
  );
}
