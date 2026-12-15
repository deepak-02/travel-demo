import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Phone,
  Mail,
  MessageCircle,
  MapPin,
  Plus,
} from 'lucide-react';
import { asset, packages, site } from '../app/content';
import { call, mail, portfolio, whatsapp } from '../app/design';
import '../styles/design.css';

const trips = site.hero.scenes.map((scene) => packages.find((p) => p.id === scene.id)!);
const questions = [
  [
    'Can you create a different design for my brand?',
    'Yes. I can start with your photos, logo and the way you host guests. A single hillside retreat might open with a tour of the cabins. A trekking company might lead with routes and upcoming departures.',
  ],
  [
    'What can I try in Roamwild?',
    'Open a trip, compare the stay options and read the day-by-day itinerary. Select an enquiry to see the sample message. Roamwild is a fictional operator, so the demo takes no reservations.',
  ],
  [
    'Can guests enquire directly on WhatsApp?',
    'Yes. I can set up a message that includes the package and stay option a guest picked. They can add dates or questions before sending it to your team.',
  ],
  [
    'Can my team update prices and departure dates?',
    'I can build an editor for your staff or connect your existing booking system. Tell me which tools you use today and what you need to change most often.',
  ],
  [
    'Can you add features beyond this demo?',
    'Yes. We can plan a group departure calendar, a custom itinerary builder or online deposits. If you already take bookings elsewhere, send me a link so I can check how the systems can work together.',
  ],
];

function TripPreview() {
  const [index, setIndex] = useState(0);
  const trip = trips[index];
  const step = (by: number) => setIndex((i) => (i + by + trips.length) % trips.length);
  return (
    <section aria-label="Sample itineraries" className="design-preview glass-frame">
      {trips.map((t, i) => (
        <img
          key={t.id}
          src={asset('assets/hero/' + t.id + '.webp')}
          className={i === index ? 'shown' : ''}
          alt=""
          fetchPriority={i === 0 ? 'high' : 'low'}
        />
      ))}
      <span className="design-tag glass">
        <MapPin size={15} aria-hidden /> Kerala, India
      </span>
      <div className="design-caption">
        <div aria-live="polite" aria-atomic="true">
          <span className="micro">
            {trip.durationDays} days · {trip.durationNights} nights
          </span>
          <h2>{trip.destination}</h2>
        </div>
        <div className="design-row">
          <Link to={'/package/' + trip.id} aria-label={'View itinerary for ' + trip.destination}>
            View itinerary <ArrowUpRight size={17} aria-hidden />
          </Link>
          <button
            type="button"
            className="icon-button"
            aria-label="Previous destination"
            onClick={() => step(-1)}
          >
            <ArrowLeft size={19} />
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label="Next destination"
            onClick={() => step(1)}
          >
            <ArrowRight size={19} />
          </button>
        </div>
      </div>
    </section>
  );
}

export default function TravelDesign() {
  return (
    <div className="design-page section">
      <section className="design-top">
        <div>
          <p className="eyebrow">Travel web design by Deepak</p>
          <h1>A website for your travel business</h1>
          <p className="lead">
            I build custom websites for tour operators, campsites and resorts. Roamwild is one
            example. Your guests could compare cabins, follow a trek day by day or ask about a
            departure on WhatsApp.
          </p>
          <div className="design-actions">
            <a className="button primary" href={whatsapp.href} rel="noreferrer">
              <MessageCircle size={18} aria-hidden /> Chat on WhatsApp
            </a>
            <Link to="/">
              Try the demo <ArrowUpRight size={16} aria-hidden />
            </Link>
          </div>
          <div className="design-actions">
            <a href={mail.href}>
              <Mail size={17} aria-hidden />
              Email
            </a>
            <a href={call.href}>
              <Phone size={17} aria-hidden />
              Call Deepak
            </a>
          </div>
        </div>
        <TripPreview />
      </section>
      <section className="design-split">
        <h2>About the demo</h2>
        <div>
          {questions.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <Plus size={20} aria-hidden />
              </summary>
              <p className="lead">{a}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="design-split">
        <div>
          <h2>What do you have in mind?</h2>
          <p className="lead">
            Send me a trip brochure, your Instagram page or an example of a booking request you
            handle every day. We can start there.
          </p>
          <a href={portfolio} className="design-portfolio">
            Visit Deepak’s portfolio <ArrowUpRight size={17} aria-hidden />
          </a>
        </div>
        <div className="design-contacts">
          {[whatsapp, mail, call].map((item) => {
            const Icon = item === whatsapp ? MessageCircle : item === mail ? Mail : Phone;
            return (
              <a key={item.label} href={item.href} rel="noreferrer">
                <Icon size={21} aria-hidden />
                <span>
                  {item.label}
                  <strong>{item.value}</strong>
                </span>
                <ArrowUpRight size={18} aria-hidden />
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}
