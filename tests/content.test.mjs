import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const json = name => JSON.parse(readFileSync(`data/${name}.json`, 'utf8'));
const site = json('site');
const trips = json('packages');
const gallery = json('gallery');
const photos = json('photo-sources');

test('22 destinations including the four Kerala destinations and two islands', () => {
  assert.equal(trips.length, 22);
  for (const id of ['vattavada', 'munnar', 'wayanad', 'alappuzha', 'ladakh', 'kashmir', 'lakshadweep', 'andaman']) {
    assert.ok(trips.some(trip => trip.id === id));
  }
  assert.equal(new Set(trips.map(trip => trip.id)).size, 22);
});

test('package records contain valid itineraries, pricing and image references', () => {
  for (const trip of trips) {
    assert.ok(trip.price > 0);
    assert.equal(trip.itinerary.length, trip.durationDays);
    assert.equal(trip.durationDays - 1, trip.durationNights);
    assert.ok(trip.image.startsWith('assets/'));
    assert.ok(trip.categories.length && trip.highlights.length);
    assert.ok(trip.gallery.length);
  }
});

test('all photo references have a local file path and curated import record', () => {
  const paths = new Set(photos.map(photo => photo.path));
  assert.equal(paths.size, 23);
  for (const path of [site.hero.image, site.home.introImage, site.enquiry.image, ...site.home.regions.map(region => region.image), ...trips.flatMap(trip => [trip.image, ...trip.gallery]), ...gallery.map(photo => photo.image), ...Object.values(site.pages).map(page => page.image).filter(Boolean)]) {
    assert.ok(paths.has(path), path);
  }
  assert.ok(photos.every(photo => photo.files.length && !photo.path.includes('..')));
});

test('gallery IDs and featured packages are coherent', () => {
  const ids = new Set(gallery.map(photo => photo.id));
  assert.equal(ids.size, gallery.length);
  assert.ok(site.home.galleryIds.every(id => ids.has(id)));
  assert.ok(trips.filter(trip => trip.featured).length >= 4);
});

test('demo contact links are disabled and placeholder numbers are not dialed', () => {
  assert.equal(site.brand.demo, true);
  assert.equal(site.contact.phone, null);
  assert.equal(site.contact.whatsapp, null);
  assert.ok(site.contact.packageMessage.includes('{destination}'));
});

test('five page modules and requested dependencies are present', () => {
  const config = JSON.parse(readFileSync('package.json', 'utf8'));
  for (const name of ['react', 'three', 'gsap', 'lenis', 'react-router-dom']) assert.ok(config.dependencies[name]);
  for (const name of ['typescript', 'vite']) assert.ok(config.devDependencies[name]);
  for (const page of ['Home', 'Explore', 'Package', 'Gallery', 'About']) assert.ok(existsSync(`src/pages/${page}.tsx`));
});

test('extended home sections and photo references are coherent', () => {
  const paths = new Set(photos.map(photo => photo.path));
  assert.ok(site.hero.horizonBar.items.length >= 3);
  assert.ok(site.home.cabins.items.length >= 4);
  assert.ok(site.home.forecast.stats.length === 4);
  assert.ok(site.home.experiences.items.length >= 4);
  assert.ok(site.home.quote.text.length > 20);
  for (const image of [
    ...site.home.cabins.items.map(item => item.image),
    ...site.home.experiences.items.map(item => item.image),
    site.home.quote.image,
  ]) {
    assert.ok(paths.has(image), image);
  }
});
