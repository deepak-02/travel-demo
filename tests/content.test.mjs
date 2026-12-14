import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const json = (name) => JSON.parse(readFileSync(`data/${name}.json`, 'utf8'));
const site = json('site');
const trips = json('packages');
const gallery = json('gallery');
const photos = json('photo-sources');

test('24 destinations including the Suryanelli and Kolukkumalai trips', () => {
  assert.equal(trips.length, 24);
  for (const id of [
    'suryanelli',
    'kolukkumalai',
    'vattavada',
    'munnar',
    'wayanad',
    'alappuzha',
    'ladakh',
    'kashmir',
    'lakshadweep',
    'andaman',
  ]) {
    assert.ok(trips.some((trip) => trip.id === id));
  }
  assert.equal(new Set(trips.map((trip) => trip.id)).size, trips.length);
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

test('all photos have a local file and either an import record or an original illustration', () => {
  const paths = new Set(photos.map((photo) => photo.path));
  const imported = gallery.filter((photo) => photo.image.startsWith('assets/destinations/'));
  assert.deepEqual(paths, new Set(imported.map((photo) => photo.image)));
  assert.deepEqual(new Set(json('photo-credits').map((entry) => entry.path)), paths);
  const originals = new Set(
    ['crew', 'camp', 'alappuzha']
      .map((id) => 'assets/hero/' + id + '.webp')
      .concat(
        ['tealodge', 'campfire', 'forestpool', 'ridge', 'boating'].map(
          (id) => 'assets/stories/' + id + '.webp',
        ),
      ),
  );
  for (const path of [
    site.hero.image,
    ...trips.flatMap((trip) => [trip.image, ...trip.gallery]),
    ...gallery.map((photo) => photo.image),
    ...Object.values(site.pages)
      .map((page) => page.image)
      .filter(Boolean),
  ]) {
    assert.ok(paths.has(path) || originals.has(path), path);
    assert.ok(existsSync('public/' + path), path);
  }
  assert.ok(photos.every((photo) => photo.files.length && !photo.path.includes('..')));
});

test('gallery IDs and featured packages are coherent', () => {
  const ids = new Set(gallery.map((photo) => photo.id));
  assert.equal(ids.size, gallery.length);
  assert.ok(site.home.galleryIds.every((id) => ids.has(id)));
  assert.ok(trips.filter((trip) => trip.featured).length >= 4);
});

test('demo contact links are disabled and placeholder numbers are not dialed', () => {
  assert.equal(site.brand.demo, true);
  assert.equal(site.contact.phone, null);
  assert.equal(site.contact.whatsapp, null);
  assert.ok(site.contact.packageMessage.includes('{destination}'));
});

test('five page modules and requested dependencies are present', () => {
  const config = JSON.parse(readFileSync('package.json', 'utf8'));
  for (const name of ['react', 'gsap', 'lenis', 'react-router-dom'])
    assert.ok(config.dependencies[name]);
  for (const name of ['typescript', 'vite']) assert.ok(config.devDependencies[name]);
  for (const page of ['Home', 'Explore', 'Package', 'Gallery', 'About'])
    assert.ok(existsSync(`src/pages/${page}.tsx`));
});

test('home scenes have desktop and mobile images and a matching destination', () => {
  assert.ok(site.hero.scenes.length >= 3);
  for (const { id } of site.hero.scenes) {
    assert.ok(trips.some((trip) => trip.id === id));
    for (const suffix of ['.webp', '-phone.webp']) {
      assert.ok(existsSync('public/assets/hero/' + id + suffix));
    }
  }
  for (const file of ['cloud-alpha.webp', 'mist.mp4'])
    assert.ok(existsSync('public/assets/hero/' + file));
});

test('the crew, campsite and enquiry slides use local artwork and bookable destinations', () => {
  const slides = site.enquiry.slides;
  assert.ok(slides.length >= 3);
  assert.equal(new Set(slides.map((slide) => slide.id)).size, slides.length);
  assert.equal(slides[0].id, 'munnar');
  assert.equal(site.pages.about.image, 'assets/hero/crew.webp');
  assert.ok(existsSync('public/' + site.pages.about.image));
  assert.ok(existsSync('public/assets/hero/camp.webp'));
  for (const slide of slides) {
    const trip = trips.find((trip) => trip.id === slide.id);
    assert.ok(trip && slide.title.includes(trip.destination) && slide.description);
    assert.ok(existsSync('public/' + slide.image), slide.image);
  }
});

test('each destination has priced options and every package photo opens in the gallery', () => {
  for (const trip of trips) {
    assert.ok(trip.variants.length >= 2, trip.id);
    assert.equal(trip.variants[0].price, trip.price);
    assert.equal(new Set(trip.variants.map((option) => option.label)).size, trip.variants.length);
    for (const option of trip.variants) {
      assert.ok(option.label && option.details && option.price > 0 && option.unit, trip.id);
    }
    for (const path of trip.gallery)
      assert.ok(
        gallery.some((p) => p.image === path),
        path,
      );
  }
  for (const id of site.pages.about.hostedTrips)
    assert.ok(
      trips.some((t) => t.id === id),
      id,
    );
});
test('gallery categories include original guest and stay imagery with local thumbnails', () => {
  const guests = gallery.filter((photo) => photo.kind === 'Guests');
  assert.ok(guests.length >= 3);
  assert.ok(gallery.some((photo) => photo.kind === 'Stays'));
  for (const photo of gallery) {
    assert.ok(
      trips.some((trip) => trip.id === photo.destinationId),
      photo.id,
    );
    if (photo.image.startsWith('assets/stories/'))
      assert.ok(existsSync('public/' + photo.image.replace('.webp', '-660.webp')), photo.id);
  }
});
test('footer links start with Instagram and only point to social sites', () => {
  assert.equal(site.contact.social[0].icon, 'instagram');
  assert.ok(site.contact.social.length >= 3);
  for (const { icon, href } of site.contact.social) {
    assert.ok(['instagram', 'facebook', 'youtube'].includes(icon));
    assert.ok(new URL(href).hostname.endsWith(icon + '.com'));
  }
});
