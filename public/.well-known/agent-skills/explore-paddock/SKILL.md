---
name: explore-paddock
description: Browse Formula 1 isometric technical drawings, 3D PBR car models, power units, subsystems, specs, and citations (2004-2026) on paddock.ozan.ing.
license: https://paddock.ozan.ing/license.xml
---

# Explore paddock.ozan.ing (Grid Anatomy)

Use this skill to navigate Formula 1 cars, engines, and aerodynamic/mechanical subsystems across eras (2004–2026) on `https://paddock.ozan.ing/`.

## URL Patterns

- **English (Default):** `https://paddock.ozan.ing/en/` and `https://paddock.ozan.ing/en/<slug>/`
- **Turkish:** `https://paddock.ozan.ing/tr/` and `https://paddock.ozan.ing/tr/<slug>/`
- **Legal Notice:** `/en/legal/` and `/tr/legal/`
- **Complete Slug Directory:** Fetch `https://paddock.ozan.ing/llms-full.txt` or `https://paddock.ozan.ing/sitemap.xml` to enumerate every car, engine, and subsystem page.

## Static Machine Interfaces (GET)

- `/llms.txt` & `/llms-full.txt`: Summary & full machine slug catalog
- `/index.md`: Markdown overview with YAML agent discovery metadata
- `/.well-known/ai-catalog.json`: ARD v1.0 static catalog
- `/.well-known/api-catalog` & `/openapi.json`: RFC 9727 linkset & OpenAPI 3.1 spec
- In-browser WebMCP tools (when running in a WebMCP-enabled browser): `get_paddock_overview`, `list_languages`.
