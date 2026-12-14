import { Link } from 'react-router-dom';
import { ArrowUpRight, Star } from 'lucide-react';
import { labels, money, site, type TravelPackage } from '../../app/content';
import { Parallax } from '../../motion/Parallax';
import { Photo } from '../ui/Photo';

export function PackageCard({ trip }: { trip: TravelPackage; }) {
  const rating = (trip.rating ?? 4.9).toFixed(1);
  const primaryCategory = trip.categories[0] ?? 'Expedition';

  return (
    <Parallax className="package-card" depth={11}>
      <Link className="package-link glass-frame" to={`/package/${trip.id}`} viewTransition>
        <div className="card-picture parallax-scroll">
          <div className="parallax-depth">
            <Photo path={site.hero.scenes.some(scene=>scene.id===trip.id)?'assets/hero/'+trip.id+'.webp':trip.image} alt={trip.imageAlt} />
          </div>
        </div>
        <div className="card-shade" />
        <div className="card-top-bar">
          <span className="card-tag glass">{trip.state}</span>
          <span className="card-price-pill glass">
            <span className="micro">{labels.starting}</span> {money(trip.price)}
          </span>
        </div>
        <div className="card-content parallax-content">
          <span className="eyebrow">{trip.destination}</span>
          <h3>{trip.title}</h3>
          <p className="card-summary">{trip.summary}</p>
          <div className="card-meta-pills">
            <span className="meta-pill glass">
              <Star size={12} fill="currentColor" /> {rating}
            </span>
            <span className="meta-pill glass">{primaryCategory}</span>
            <span className="meta-pill glass">{trip.durationNights}N / {trip.durationDays}D</span>
          </div>
          <span className="card-cta glass-btn">
            <span>{labels.viewJourney}</span>
            <ArrowUpRight size={16} />
          </span>
        </div>
      </Link>
    </Parallax>
  );
}
