import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Check, MapPin, X } from 'lucide-react';
import { duration, labels, money, packages, site } from '../app/content';
import { PageHero } from '../components/travel/PageHero';
import { BookingButtons } from '../features/booking/Booking';
import { GalleryGrid } from '../features/gallery/GalleryGrid';
import { PackageCard } from '../components/travel/PackageCard';
import { SectionHeading } from '../components/ui/Section';
import { Reveal } from '../motion/Reveal';

export default function Package() {
  const { id } = useParams();
  const trip = packages.find(item => item.id === id);
  if (!trip) return <section className="section empty"><h1>{site.pages.notFound.title}</h1><p>{site.pages.notFound.description}</p><Link to="/explore" className="button primary">{labels.back}</Link></section>;
  const related = packages.filter(item => item.id !== id && item.region === trip.region).slice(0, 3);
  return <>
    <PageHero eyebrow={`${trip.region} / ${trip.destination}`} title={trip.title} description={trip.summary} image={trip.image} />
    <section className="section detail-layout">
      <article className="detail-content"><Link to="/explore" className="text-link"><ArrowLeft size={17} />{labels.back}</Link>
        <div className="detail-facts"><span><MapPin size={18} />{trip.destination}, {trip.state}</span><span><CalendarDays size={18} />{duration(trip)}</span></div>
        <Reveal><h2>{labels.highlights}</h2><div className="highlight-list">{trip.highlights.map(item => <span key={item}><Check size={18} />{item}</span>)}</div></Reveal>
        <Reveal><h2>{labels.itinerary}</h2><div className="timeline">{trip.itinerary.map((day, i) => <details key={day.day} open={i === 0}><summary><span className="day-number">{String(day.day).padStart(2, '0')}</span>{day.title}</summary><p>{day.description}</p></details>)}</div></Reveal>
        <Reveal className="inclusions"><div><h2>{labels.included}</h2>{trip.inclusions.map(item => <p key={item}><Check size={18} />{item}</p>)}</div><div><h2>{labels.excluded}</h2>{trip.exclusions.map(item => <p key={item}><X size={18} />{item}</p>)}</div></Reveal>
        <Reveal><h2>{labels.notes}</h2><ul className="notes">{trip.notes.map(note => <li key={note}>{note}</li>)}</ul></Reveal>
        <Reveal><h2>{labels.galleryTitle}</h2><GalleryGrid photos={trip.gallery.map((image, i) => ({ id: `${trip.id}-${i}`, title: trip.destination, alt: trip.imageAlt, category: trip.region, caption: trip.destination, image }))} /></Reveal>
      </article>
      <aside className="booking-panel glass"><p className="eyebrow">{labels.details}</p><h3>{trip.title}</h3><span className="micro">{labels.starting}</span><p className="booking-price">{money(trip.price)} <small>{labels.perPerson}</small></p>
        {trip.variants && <div className="variants">{trip.variants.map(variant => <div key={variant.label}><span>{variant.label}</span><strong>{money(variant.price)} {variant.unit}</strong></div>)}</div>}
        <p className="lead">{labels.packageDemo}</p><BookingButtons trip={trip} /><small>{site.contact.displayPhone}</small>
      </aside>
    </section>
    <section className="section"><SectionHeading eyebrow={labels.explore} title={labels.related} /><div className="package-grid">{related.map(item => <PackageCard key={item.id} trip={item} />)}</div></section>
    <div className="mobile-booking glass"><strong>{money(trip.price)}<small> {labels.perPerson}</small></strong><BookingButtons trip={trip} compact /></div>
  </>;
}
