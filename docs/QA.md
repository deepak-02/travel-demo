# QA checklist

## Before publishing

- Install dependencies and retain the resulting lockfile.
- Run `npm run photos`, inspect every image, and verify author, license and actual dimensions. The 4K requirement is native >=3840×2160, not just an upscaled file. Replace lower-resolution or poor-composition sources in `data/photo-sources.json`.
- Run `npm run photos:check -- --strict-4k` for the strict requirement.
- Run `npm run typecheck`, `npm test`, and `npm run build`.
- Verify desktop and mobile layout at 1440, 1024, 768, 390 and 320 px. Check hero text and bottom controls on short mobile screens.
- Open all 24 `/package/:id` URLs directly and verify browser refresh and unknown-route behavior.
- Test combined region/category filters and query URL sharing. Test booking preview, copy, Escape and keyboard focus; activate verified contact numbers only in client mode.
- Test gallery filters, keyboard previous/next, Escape, mobile touch, modal focus, and image loading.
- Test GSAP/Lenis scroll responsiveness, parallax recovery, page transitions and reduced-motion preferences.
- Check Vercel production routing, mobile performance, photo payload sizes and actual LCP/INP/CLS before sharing publicly.

## Known limitations

The guest stories, sample prices and organizer details are fictional. Replace demonstration content before launch. Check image license metadata and responsive variants whenever the gallery changes.
