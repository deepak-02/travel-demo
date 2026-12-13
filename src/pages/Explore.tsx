import { useSearchParams } from 'react-router-dom';
import { categories, labels, packages, regions, site } from '../app/content';
import { PackageCard } from '../components/travel/PackageCard';
import { PageHero } from '../components/travel/PageHero';
import { Enquiry } from '../components/travel/Enquiry';
import { Reveal } from '../motion/Reveal';

export default function Explore() {
  const [search, setSearch] = useSearchParams();
  const region = search.get('region') ?? '';
  const category = search.get('category') ?? '';
  const change = (key: string, value: string) => {
    const next = new URLSearchParams(search);
    if (value) next.set(key, value); else next.delete(key);
    setSearch(next, { replace: true, preventScrollReset: true });
  };
  const results = packages.filter(trip => (!region || trip.region === region) && (!category || trip.categories.includes(category)));
  return <>
    <PageHero {...site.pages.explore} />
    <section className="section explore-content">
      <div className="filter-panel glass"><div><p className="eyebrow">{labels.regions}</p><div className="chips">{['', ...regions].map(value => <button key={value} className={`chip ${value === region ? 'active' : ''}`} aria-pressed={value === region} onClick={() => change('region', value)}>{value || labels.allRegions}</button>)}</div></div>
        <div><p className="eyebrow">{labels.experiences}</p><div className="chips">{['', ...categories].map(value => <button key={value} className={`chip ${value === category ? 'active' : ''}`} aria-pressed={value === category} onClick={() => change('category', value)}>{value || labels.allCategories}</button>)}</div></div>
      </div>
      <div className="result-bar"><p aria-live="polite">{results.length} {labels.results}</p><button className="text-link" onClick={() => setSearch({}, { replace: true })}>{labels.clear}</button></div>
      {results.length ? <div className="package-grid">{results.map((trip, i) => <Reveal key={trip.id} delay={i % 3 * .06}><PackageCard trip={trip} /></Reveal>)}</div> : <p className="empty">{labels.noResults}</p>}
    </section><Enquiry />
  </>;
}
