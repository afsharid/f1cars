# Grid Anatomy (working name)

Interactive isometric anatomies of racing machines. Astro static site on Cloudflare Pages, TR/EN.
The site name and URL live only in `site.config.mjs`; the domain is not decided yet (the `f1cars.racing`
idea is on hold because of trademark risk, see the legal page and the planning notes).

## Layout
- `kit/` — vendored anatomy kit (`kit/kit`) and its scripts (`kit/scripts`); see `kit/README.md`.
- `machines/<slug>/` — one machine per folder: `build.mjs` (geometry), `model.mjs` or `section.mjs` (truth),
  `live.js` (page behaviour), `meta.json` (titles, specs, figure text in TR and EN), `sources.md`.
- `scripts/build-figures.mjs` — builds every machine, runs its `--audit` and the line check on the dark and
  light pages, and fails on any problem. Output goes to `dist-figures/` (ignored).
- `src/pages/[lang]/[slug].astro` — inlines a machine's figure fragment for that language.

## Commands
```
npm run build          # every figure + audit + line check, then the Astro build
npm run build:ci       # same without the headless-Chrome line check
npm test               # Playwright smoke tests (desktop + phone) against astro preview
npm run deploy:preview # wrangler pages deploy to the 'preview' branch of project grid-anatomy
```
`ISO_CHROME_TIMEOUT` (ms) lengthens headless Chrome's start window on a busy machine.

## F2004 interaction
Click a system: it comes off the car. Click it again, click the background, or press Esc: it goes back.
The chassis takes every other system off. The gearbox comes out with the rear wing. With the engine off,
a second click (or Enter) opens the Tipo 053 V10 cutaway page. Space toggles the full explode; arrows step.
