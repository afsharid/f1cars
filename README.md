# Grid Anatomy (`paddock.ozan.ing`)

[🇬🇧 English](#english) · [🇹🇷 Türkçe](#türkçe)

---

## English

**Live Site (Default EN):** [https://paddock.ozan.ing/en/](https://paddock.ozan.ing/en/) • **Turkish:** [https://paddock.ozan.ing/tr/](https://paddock.ozan.ing/tr/) • **Lab Hub:** [https://ozan.ing](https://ozan.ing)

Interactive isometric anatomies and 3D technical breakdowns of Formula 1 racing machines across eras — built with **Astro** (`output: "static"`) and deployed via GitHub Actions + GitHub Pages (`paddock.ozan.ing`). English (`en`) is the primary default language, with Turkish (`tr`) as the second language.

### Key Features

- **22 Era-Spanning F1 Cars & Subsystems:** Clickable isometric assemblies (chassis, engine, gearbox, steering wheel, front/rear wing, sidepods, floor) plus dedicated cutaway views and interactive 3D models.
- **Bilingual (`EN` 1st / `TR` 2nd):** Every car, subsystem, specification table, and source citation is available at `/en/...` (default root redirect) and `/tr/...`.
- **Verified Geometry & Visual Checks:** Reproducible parametric builds (`machines/*/build.mjs` & `model3d.mjs`) with optional pose-intersection audits (`--audit`) and headless line-end checks.

### Repository Layout

- `site.config.mjs` — Site metadata, URL (`https://paddock.ozan.ing`), and language order (`langs: ["en", "tr"]`, `defaultLang: "en"`).
- `kit/` — Vendored isometric anatomy kit (`kit/kit`) and line/verification scripts (`kit/scripts`).
- `machines/<slug>/` — One car or subsystem per folder: `build.mjs`, `model.mjs` / `section.mjs`, `live.js`, `meta.json` (`en` / `tr`), and `sources.md`.
- `scripts/build-figures.mjs` — Builds every 3D component and isometric figure into `dist-figures/` and `public/models/`.
- `src/pages/[lang]/[slug].astro` — Renders each static machine page in English and Turkish.
- `.github/workflows/deploy.yml` — Sharded CI pipeline (`models3d` → 6 parallel `figures` matrix runners → `npx astro build` → `deploy-pages`).

### Commands

```bash
npm run build          # Build all figures + geometry audit + headless line checks + Astro build
npm run build:ci       # Same without headless-Chrome line checks
npx astro build        # Rebuild static pages after dist-figures & public/models exist
npm test               # Playwright smoke & era tests against astro preview
```

`ISO_CHROME_TIMEOUT` (ms) lengthens headless Chrome's start window on busy machines.

---

## Türkçe

**Canlı Site (Türkçe):** [https://paddock.ozan.ing/tr/](https://paddock.ozan.ing/tr/) • **İngilizce (Varsayılan):** [https://paddock.ozan.ing/en/](https://paddock.ozan.ing/en/) • **Lab Hub:** [https://ozan.ing](https://ozan.ing)

Farklı dönemlerden Formula 1 yarış makinelerinin etkileşimli izometrik anatomileri ve 3D teknik kesitleri. **Astro** ile statik olarak derlenir ve GitHub Actions'ta **6 paralel matrix shard** üzerinden GitHub Pages'e (`paddock.ozan.ing`) yayınlanır. Varsayılan 1. dil **İngilizce (`en`)**, 2. dil **Türkçe (`tr`)** şeklindedir.

### Öne Çıkanlar

- **22 Dönem Aracı & Alt Sistemler:** Tıklanabilir izometrik gruplar (şasi, motor, şanzıman, direksiyon, ön/arka kanat, sidepod, taban), kesit sayfaları ve etkileşimli 3D görünümler.
- **Çift Dilli (`EN` 1. / `TR` 2.):** Tüm araç başlıkları, teknik tablolar ve kaynakçalar `/en/...` ve `/tr/...` rotalarında sunulur.
- **Doğrulanabilir Parametrik Çizimler:** Her makine için `machines/<slug>/build.mjs` ve `model3d.mjs` ile üretilen SVG/3D modeller.

### Komutlar

```bash
npm run build          # Tüm figürler + geometri denetimi (--audit) + çizgi kontrolü + Astro build
npm run build:ci       # Headless-Chrome çizgi kontrolü olmadan derleme
npm test               # Playwright duman ve dönem testleri
```
