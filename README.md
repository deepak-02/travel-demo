# Roamwild — travel-demo

A frontend-only cinematic travel operator demo. Roamwild is a provisional fictional brand, not a trademark-cleared name. The five page templates cover Home, Explore, Package Details, Gallery, and About & Enquiries. Twenty-two editable sample journeys include the four Kerala destinations, the Himalayas, Lakshadweep and Andaman.

## Run locally

Requirements: Node.js 22.12+ and internet access for the one-time dependency and photo setup.

```bash
npm install
npm run photos
npm run photos:check
npm run dev
```

Open the local address printed by Vite. The application itself has no backend, API requests for content, database, forms, or authentication. The photo importer is a **development-time** utility only, not runtime code. The source archive does not contain the downloaded photo binaries or `node_modules` because external downloads were unavailable in the build environment. It includes a curated, real-photo source manifest instead of generated landscape substitutes. Missing assets display an explicit missing-photo state. The importer records credits and outputs local WebP files with responsive derivatives. Some source files may fall below true 4K; no image is artificially upscaled. Run `npm run photos -- --strict-4k` and `npm run photos:check -- --strict-4k` to reject lower-resolution assets. Use `--replace` to replace an existing imported asset, and update the manifest with alternative verified photos if needed. Review composition, attribution and all imported photos before public deployment.

```bash
npm test
npm run typecheck
npm run build
npm run preview
```

## Technology

React 19, TypeScript, Vite, React Router, Three.js, GSAP + ScrollTrigger, Lenis, Lucide React, CSS with design tokens and glass surfaces. The Three.js renderer creates an animated light field over a locally sourced aurora photograph; a separate lazy-loaded particle renderer samples text geometry. GSAP handles reveal and pointer/scroll parallax animations; Lenis uses the GSAP ticker. Motion is adaptive to reduced-motion preference and pointer capability. WebGL effects release GPU resources on unmount.

## Content editing

All business content lives in `data/`. All images used by the site are referenced via paths relative to `public/`, e.g. `assets/destinations/munnar.webp`. Data is imported by Vite at build time. Edit JSON and rebuild to deploy changes.

| File | Responsibility |
| --- | --- |
| `site.json` | Brand, contact, theme, nav, hero, page copy, home sections, feature flags, UI labels |
| `packages.json` | All 22 trips, pricing, itinerary, image paths, categories, optional variants |
| `gallery.json` | Image paths, titles, captions and categories |
| `team.json` | Organizer roles, biographies and local image paths |
| `faq.json` | FAQ copy |
| `photo-sources.json` | Curated Commons file titles for the optional import utility |
| `photo-credits.json` | Actual imported photo authors, licenses, sizes, derivative widths and source URLs |

To change a photograph, copy the replacement into `public/assets/` and update the path in the appropriate JSON record. Add or update its attribution in `photo-credits.json`. For manually supplied images, omit `responsive` unless the corresponding `-640.webp`, `-1280.webp`, and `-1920.webp` files exist. The hero uses an authentic photograph of the aurora over a cottage in Norway as conceptual brand imagery, not an Indian tour destination. It is not the exact Nordlys photo. The original asset was unavailable. Team icons are intentionally role illustrations, not fake people or travel photos.

To enable real booking, set `brand.demo` to false and supply verified `contact.phone` and `contact.whatsapp` values (international number format) in `site.json`. Until then, booking opens an accessible preview with a copyable message, never a random recipient. Prices and itineraries are fictional. The site includes no fake ratings or bookings.

## Project organization

```text
travel-demo/
  data/                 Editable content and photo manifest
  public/assets/        All local image files (photos imported separately)
  src/app/              Router, typed content access and application shell
  src/components/       Layout, shared UI and travel-specific components
  src/features/         Booking and gallery interaction modules
  src/motion/           Three.js, GSAP, Lenis, reduced-motion utilities
  src/pages/            Five lazy-loaded React page templates
  src/styles/           Base tokens, reusable component styles, page layouts
  scripts/              Local photo import and verification scripts
  tests/                Node data and source structure tests
  docs/                 QA and launch notes
```

Run `npm run format` to apply the included Prettier conventions. Shared content, styling, and effects are intentionally separated. Package URLs use `/package/:id`; query parameters control Explore filters. Vercel uses SPA rewrites. SEO titles are set client-side; the fictional demo is noindex by default. For a commercial deployment, review licensing, replace demo content and remove noindex when appropriate.

## Publish

Create a new empty repository called `travel-demo` on GitHub. From the project directory:

```bash
git init
git add .
git commit -m "Build Roamwild travel demo"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/travel-demo.git
git push -u origin main
```

Commit the imported, licensed photographs and credits along with the code and generated `package-lock.json`. Vercel settings: Vite, `npm run build`, output `dist`. No secrets or environment variables required.

## Verification status

The included Node tests and TypeScript syntax parsing were executed in the creation environment. Dependency installation, full TypeScript type resolution, Vite build, actual photo download and end-to-end browser tests could not be executed there because network access was blocked. The project is a source implementation, not a verified production release. See `docs/QA.md` for outstanding checks.
