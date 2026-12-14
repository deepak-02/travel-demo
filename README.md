# Roamwild — travel-demo

A frontend-only cinematic travel operator demo. Roamwild is a provisional fictional brand, not a trademark-cleared name. The five page templates cover Home, Explore, Package Details, Gallery, and About & Enquiries. There are 24 sample destinations with selectable stays and activities. All prices, reviews and guest profiles are fictional.

## Run locally

Requirements: Node.js 22.12+ and internet access for the one-time dependency and photo setup.

```bash
npm install
npm run photos
npm run photos:check
npm run dev
```

Open the local address printed by Vite. The application itself has no backend, API requests for content, database, forms, or authentication. The photo importer is a **development-time** utility only, not runtime code. The included artwork and imported images live in public/assets. Missing assets display an explicit missing-photo state. The importer records credits and outputs local WebP files with responsive derivatives. Some source files may fall below true 4K; no image is artificially upscaled. Run `npm run photos -- --strict-4k` and `npm run photos:check -- --strict-4k` to reject lower-resolution assets. Use `--replace` to replace an existing imported asset, and update the manifest with alternative verified photos if needed. Review composition, attribution and all imported photos before public deployment.

```bash
npm test
npm run typecheck
npm run build
npm run preview
```

## Technology

React 19, TypeScript, Vite, React Router, GSAP with ScrollTrigger, Lenis, Lucide React and CSS. The hero uses layered images, video and 3D transforms. The site supports reduced motion.

## Content editing

Package and contact data lives in `data/`. Edit the sample guest quotes in `src/components/travel/GuestStories.tsx`. All images used by the site are referenced via paths relative to `public/`, e.g. `assets/destinations/munnar.webp`. Data is imported by Vite at build time. Edit JSON and rebuild to deploy changes.

| File | Responsibility |
| --- | --- |
| `site.json` | Brand, contact, theme, nav, hero, page copy, home sections, feature flags, UI labels |
| `packages.json` | All 24 trips, pricing, itineraries, images, categories and plan variants |
| `gallery.json` | Image paths, titles, captions and categories |
| `team.json` | Organizer names, roles and biographies |
| `faq.json` | FAQ copy |
| `photo-sources.json` | Curated Commons file titles for the optional import utility |
| `photo-credits.json` | Imported photo authors, licenses, sizes, responsive widths and sources. Published via the HTML license link. |

To change a photograph, copy the replacement into `public/assets/` and update the path in the appropriate JSON record. Add or update its attribution in `photo-credits.json`. For manually supplied images, omit `responsive` unless the corresponding `-640.webp`, `-1280.webp`, and `-1920.webp` files exist. The team, stay and guest scenes are demo illustrations in `public/assets/hero/` and `public/assets/stories/`. Story images need a 660px preview next to the full WebP file. Each package gallery path must have a matching entry in `gallery.json`.

To enable real booking, set `brand.demo` to false and supply verified `contact.phone` and `contact.whatsapp` values (international number format) in `site.json`. Until then, booking opens an accessible preview with a copyable message, never a random recipient. Prices and itineraries are fictional. Replace sample ratings and guest stories with approved content before public use. Set the Instagram, Facebook and YouTube links under `contact.social` to verified profile URLs. The defaults open platform homepages.

## Project organization

```text
travel-demo/
  data/                 Editable content and photo manifest
  public/assets/        All local image files (photos imported separately)
  src/app/              Router, typed content access and application shell
  src/components/       Layout, shared UI and travel-specific components
  src/features/         Booking and gallery interaction modules
  src/motion/           GSAP, Lenis, reduced-motion utilities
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
