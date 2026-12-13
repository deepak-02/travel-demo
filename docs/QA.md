# QA checklist

## Before publishing

- Install dependencies and retain the resulting lockfile.
- Run `npm run photos`, inspect every image, and verify author, license and actual dimensions. The 4K requirement is native >=3840×2160, not just an upscaled file. Replace lower-resolution or poor-composition sources in `data/photo-sources.json`.
- Run `npm run photos:check -- --strict-4k` for the strict requirement.
- Run `npm run typecheck`, `npm test`, and `npm run build`.
- Verify desktop and mobile layout at 1440, 1024, 768, 390 and 320 px. Check hero text and bottom controls on short mobile screens.
- Open all 22 `/package/:id` URLs directly and verify browser refresh and unknown-route behavior.
- Test combined region/category filters and query URL sharing. Test booking preview, copy, Escape and keyboard focus; activate verified contact numbers only in client mode.
- Test gallery filters, keyboard previous/next, Escape, mobile touch, modal focus, and image loading.
- Test GSAP/Lenis scroll responsiveness, parallax recovery, Three.js renderer cleanup after navigation, reduced-motion preferences, and unsupported WebGL.
- Check Vercel production routing, mobile performance, photo payload sizes and actual LCP/INP/CLS before sharing publicly.

## Known limitations

No real photo binaries were downloaded in the creation environment. The curated source manifest is a starting point; several source dimensions are unverified or below 4K. The gallery contains the destination catalogue, not actual organizer trip memories. A regional visual timeline replaces a geographic India map. Page transitions use GSAP and View Transition API crossfades; true photo-to-banner shared-element morphing is not implemented. The scene is a photographic background and procedural aurora overlay, not an exact reconstruction of the Nordlys glass cabin. No full build or browser render was verified.
