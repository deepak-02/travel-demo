import { useState } from 'react';
import { ArrowLeft, ArrowRight, Expand } from 'lucide-react';
import { gallery, labels } from '../../app/content';
import { PhotoViewer } from '../../features/gallery/PhotoViewer';
import { Photo } from '../ui/Photo';

const stories = [
  {
    id: 'campfire',
    name: 'Devika Menon',
    quote:
      'Dad said he’d go to bed after dinner. At eleven he was still by the fire, telling everyone the story of his first trip to Munnar.',
  },
  {
    id: 'boating',
    name: 'Riya Mathew',
    quote:
      'We asked for one quiet morning. Our boatman took us through the little canals, stopped for tea and let us set the pace.',
  },
  {
    id: 'ridge',
    name: 'Arjun Raj',
    quote:
      'Joel remembered this was our first trek. He waited at every bend, and all three of us made it up in time to see the clouds turn gold.',
  },
];
const photos = stories.map((s) => gallery.find((p) => p.id === s.id)!);

export function GuestStories() {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const photo = photos[index];
  const next = (delta: number) => setIndex((i) => (i + delta + photos.length) % photos.length);
  return (
    <section
      className="section guest-book"
      id="guests"
      aria-label="Guest stories"
      aria-roledescription="carousel"
    >
      <button
        className="guest-picture"
        aria-label={labels.galleryViewer + ' · ' + photo.title}
        onClick={() => setOpen(true)}
      >
        {photos.map((p, i) => (
          <Photo
            key={p.id}
            className={i === index ? 'active' : ''}
            path={p.image}
            alt={i === index ? p.alt : ''}
          />
        ))}
        <span className="glass-circle">
          <Expand size={19} />
        </span>
      </button>
      <div className="guest-copy">
        <p className="eyebrow">Guest stories · Fictional examples</p>
        <h2>In their words</h2>
        <div aria-live="polite" aria-atomic="true" className="guest-quotes">
          {stories.map((s, i) => (
            <figure key={s.id} aria-hidden={i !== index}>
              <blockquote>“{s.quote}”</blockquote>
              <figcaption>
                <strong>{s.name}</strong> · {photos[i].title}
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="story-actions">
          <button
            className="icon-button"
            aria-label="Previous guest story"
            onClick={() => next(-1)}
          >
            <ArrowLeft size={19} />
          </button>
          <span className="eyebrow">
            0{index + 1} / 0{photos.length}
          </span>
          <button className="icon-button" aria-label="Next guest story" onClick={() => next(1)}>
            <ArrowRight size={19} />
          </button>
        </div>
      </div>
      {open && <PhotoViewer initial={index} photos={photos} onDismiss={() => setOpen(false)} />}
    </section>
  );
}
