---
title: "Grid Anatomy — Racing machines, taken apart"
description: "Interactive isometric anatomies, subsystem cutaways, and 3D WebGL technical breakdowns of Formula 1 cars from 2004 to 2026 in English and Turkish."
canonical: "https://paddock.ozan.ing/en/"
lang: "en"
license: "https://paddock.ozan.ing/license.xml"
agent:
  instructions: "https://paddock.ozan.ing/llms.txt"
  documentation: "https://paddock.ozan.ing/llms-full.txt"
  method: "GET"
  catalog: "https://paddock.ozan.ing/.well-known/ai-catalog.json"
  skills: "https://paddock.ozan.ing/.well-known/agent-skills/index.json"
---

# Grid Anatomy (`paddock.ozan.ing`)

Interactive isometric anatomies and 3D WebGL PBR technical breakdowns of Formula 1 cars across eras (2004–2026) — built statically with **Astro** (`https://paddock.ozan.ing/`).

- **Default English Hub:** https://paddock.ozan.ing/en/
- **Turkish Edition:** https://paddock.ozan.ing/tr/
- **Parent Hub:** https://ozan.ing/
- **Legal & Unofficial Notice:** https://paddock.ozan.ing/en/legal/ · https://paddock.ozan.ing/tr/legal/

## What Each Machine Page Contains

1. Interactive **3D PBR WebGL Model** with selectable exploded subsystems (`chassis`, `engine`, `gearbox`, `steering wheel`, `front wing`, `rear wing`, `sidepods`, `floor`).
2. Geometry-audited **2D Isometric Technical Drawing**.
3. Verified technical specifications & source bibliography.
4. Bilingual routes (`/en/<slug>/` and `/tr/<slug>/`).

## Static Machine Endpoints (GET)

- Concise Index: `https://paddock.ozan.ing/llms.txt`
- Full Era & Car Catalog: `https://paddock.ozan.ing/llms-full.txt`
- ARD AI Catalog (v1.0): `https://paddock.ozan.ing/.well-known/ai-catalog.json`
- Agent Skills (v0.2.0): `https://paddock.ozan.ing/.well-known/agent-skills/index.json`
- API Catalog (RFC 9727): `https://paddock.ozan.ing/.well-known/api-catalog`
- OpenAPI 3.1 Spec: `https://paddock.ozan.ing/openapi.json`
- Sitemap XML: `https://paddock.ozan.ing/sitemap.xml`
- RSL 1.0 License: `https://paddock.ozan.ing/license.xml`
