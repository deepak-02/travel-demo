import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { packages, money, duration, site } from '../../app/content';
import { Photo } from '../ui/Photo';
import { SectionHeading } from '../ui/Section';

const destinations = packages.filter((trip) => site.pages.about.hostedTrips.includes(trip.id));
export function Locations() {
  const [trip, setTrip] = useState(destinations[0]);
  return (
    <section className="section locations" id="locations">
      <SectionHeading
        eyebrow="Stays & experiences"
        title="Where we host"
        action={
          <Link className="button outline" to="/explore">
            All destinations <ArrowUpRight size={17} />
          </Link>
        }
      />
      <div className="chips">
        {destinations.map((t) => (
          <button
            className={'chip' + (t.id === trip.id ? ' active' : '')}
            aria-pressed={t.id === trip.id}
            key={t.id}
            onClick={() => setTrip(t)}
          >
            {t.destination}
          </button>
        ))}
      </div>
      <div className="location-feature glass" aria-live="polite">
        <Photo key={trip.id} path={trip.gallery[0]} alt="" />
        <div key={'copy-' + trip.id}>
          <p className="eyebrow">
            {trip.region} · {duration(trip)}
          </p>
          <h3>{trip.destination}</h3>
          <p className="lead">{trip.summary}</p>
          <ul>
            {trip.variants?.map((v) => (
              <li key={v.label}>
                {v.label}
                <span>
                  {money(v.price)} {v.unit}
                </span>
              </li>
            ))}
          </ul>
          <Link className="button primary" to={'/package/' + trip.id}>
            Compare packages <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
