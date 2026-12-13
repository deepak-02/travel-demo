import { useState } from 'react';
import { gallery, labels, site } from '../app/content';
import { PageHero } from '../components/travel/PageHero';
import { GalleryGrid } from '../features/gallery/GalleryGrid';
import { Enquiry } from '../components/travel/Enquiry';

export default function Gallery() {
  const [filter, setFilter] = useState('');
  const options = [...new Set(gallery.map(photo => photo.category))];
  const photos = gallery.filter(photo => !filter || photo.category === filter);
  return <><PageHero {...site.pages.gallery} /><section className="section"><div className="chips gallery-filters">{['', ...options].map(option => <button key={option} className={`chip ${option === filter ? 'active' : ''}`} aria-pressed={option === filter} onClick={() => setFilter(option)}>{option || labels.all}</button>)}</div><GalleryGrid key={filter} photos={photos} /></section><Enquiry /></>;
}
