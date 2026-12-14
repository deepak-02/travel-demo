import siteData from '../../data/site.json';
import packageData from '../../data/packages.json';
import galleryData from '../../data/gallery.json';
import teamData from '../../data/team.json';
import faqData from '../../data/faq.json';
import photoData from '../../data/photo-credits.json';

export interface TravelPackage {
  id: string;
  destination: string;
  state: string;
  region: string;
  title: string;
  durationDays: number;
  durationNights: number;
  price: number;
  priceUnit?: string;
  categories: string[];
  highlights: string[];
  image: string;
  imageAlt: string;
  gallery: string[];
  summary: string;
  itinerary: { day: number; title: string; description: string }[];
  inclusions: string[];
  exclusions: string[];
  notes: string[];
  featured: boolean;
  rating?: number;
  variants?: { label: string; price: number; unit: string; details: string }[];
}

export interface GalleryPhoto {
  destinationId: string;
  kind: string;
  id: string;
  title: string;
  category: string;
  image: string;
  alt: string;
  caption: string;
}

export interface PhotoCredit {
  path: string;
  title: string;
  author: string;
  source: string;
  license: string;
  licenseUrl: string;
  width: number;
  height: number;
  changes: string;
  responsive?: number[];
}

type ContactConfig = Omit<typeof siteData.contact, 'phone' | 'whatsapp' | 'email'> & {
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
};

export const site: Omit<typeof siteData, 'contact'> & { contact: ContactConfig } = siteData;
export const labels = site.labels;
export const packages: TravelPackage[] = packageData;
export const gallery: GalleryPhoto[] = galleryData;
export const team = teamData;
export const faq = faqData;
export const credits: PhotoCredit[] = photoData;

export function asset(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
}

export const money = (price: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);

export const duration = (trip: TravelPackage) => `${trip.durationDays}D / ${trip.durationNights}N`;

export const regions = [...new Set(packages.map((trip) => trip.region))];
export const categories = [...new Set(packages.flatMap((trip) => trip.categories))].sort();

export function enquiryMessage(trip?: TravelPackage): string {
  const values: Record<string, string> = {
    brand: site.brand.fullName,
    title: trip?.title ?? '',
    destination: trip?.destination ?? '',
    duration: trip ? duration(trip) : '',
  };
  const template = trip ? site.contact.packageMessage : site.contact.generalMessage;
  return (
    template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? '') +
    (trip && tripPreferences(trip) ? ' ' + tripPreferences(trip) : '')
  );
}

export function tripPreferences(trip: TravelPackage) {
  const query = new URLSearchParams(window.location.search);
  const guests = Number(query.get('guests'));
  if (!Number.isInteger(guests) || guests < 1 || guests > 20) return '';
  const date = query.get('date') || '';
  const start = new Date(date + 'T00:00:00');
  const label = Number.isFinite(+start)
    ? start.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) + ' · '
    : '';
  const couples = trip.priceUnit === '/ couple';
  if (couples && guests % 2 !== 0)
    return (
      label + guests + (guests === 1 ? ' traveller' : ' travellers') + ' · Ask for group pricing'
    );
  return (
    label +
    guests +
    (guests === 1 ? ' traveller' : ' travellers') +
    ' · ' +
    money(trip.price * (couples ? guests / 2 : guests)) +
    ' estimated total'
  );
}
