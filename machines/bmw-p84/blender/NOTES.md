# BMW P84 in Blender: experiment notes (2026-10-15)

Page: `/en/bmw-p84/?gltf=1` (and `/tr/...`). Without the flag the page shows the parametric model as before.

## How it fits

- `p84.py` builds the engine in Blender 5.2 with bmesh (extrude, lathe, torus, Bezier tubes, modifiers),
  in the site's frame: 1 unit = 10 mm, x forward, z up, exported z-up.
- Parts are joined into one node per (piece, label, material): 53 nodes. Each node carries glTF extras
  `{piece, label?, mat}`. Pieces and labels are the existing ones from `model3d.mjs` and `meta.json`.
- gltfpack 0.24 (meshopt + quantization; `-kn -km -ke -kv -vtf`) packs the export. The viewer decodes it
  with three's MeshoptDecoder.
- `car3d.ts`: `loadGltf()` and `addGltf()`. addGltf puts each mesh into its piece group, back in float world
  units, with the site's own materials (`matFor(piece, mat)`). After that point the code is shared, so
  groups, explode, hover labels, the legend and photoreal mode work unchanged. A new `foil` material.
- The page still fetches `mesh.json` for pieces, groups, stagger, spring and stage.
- Blender does not run in CI. The GLB is committed and `build-figures` copies it to `public/models`.

## Comparison

| | Parametric (`model3d.mjs`) | Blender (`p84.py`) |
|---|---|---|
| Source | 164 lines | 494 lines (about 180 of them are helpers) |
| Download | mesh.json 136 KB (13 KB gzip) | GLB 1.2 MB (0.57 MB gzip); raw export 5.4 MB |
| Geometry | 207 parts, built in the browser | 169k triangles, 53 nodes, ready-made |
| Look | clean, machined; the airbox is a smooth sheet | crumpled foil airbox, coil packs and ignition loom, coolant rails with clamps, ribbed crankcase, flanged scavenge pumps, ring-gear teeth, finned water pumps |
| Isometric drawing | the same data could feed `--audit` and lines | none; the GLB is for the 3D view only |
| Iteration | edit, `npm run figures`, reload | edit, run Blender (about 1 s plus gltfpack), `npm run figures`, reload |

## Effort

About an hour and a half of agent time, including the viewer path and the test. Most time went to the file format, not to modelling:

1. gltfpack moves each mesh one node down, so the extras sit on the parent.
2. gltfpack drops UVs that no texture uses (`-kv`). It also stores quantized UVs' scale in a texture
   transform, which these untextured materials do not have (`-vtf`).
3. The UV scale must match the site's carbon and grain maps (one UV unit per world unit).
4. Foil needs real geometry: a subdivision modifier on long n-gons gave a star artifact. Even triangles,
   two octaves of noise and faceted shading read as crumpled foil.

## Verdict

Blender is worth it for parts whose look comes from surface detail (foil, castings, crumpled heat
shields). Plain machined parts gain little. The cost is a file about 40 times larger (gzip) and no drawing
from the same data. A middle path: keep the parametric model as the source of truth, and use Blender only
for parts the parametric tools cannot express.

## Open

- Blender's own preview render (Eevee) did not match the site; check the look in the site viewer.
- New parts (coils, loom, coolant rail, clamps) have no label of their own; they would need entries in
  `meta.json` in both languages, and the parametric model would then list labels it does not draw.
- In the Claude app's built-in browser pane the 3D view never starts (the IntersectionObserver does not
  fire), for the parametric page too. Playwright and a normal browser are fine.

## Tried on car bodywork (2026-10-15)

The F2004's five bodywork sweeps (tub and nose, airbox, engine cover, sidepods) were rebuilt in Blender from
the same sections, united per panel by a voxel remesh (3.2 mm), smoothed and decimated, materials transferred
from the nearest original face. Side by side with the part data at the same camera: no visible gain, slightly
faceted reflections, the cockpit's carbon interior partly lost, 679k triangles and 2.6 MB packed. The smooth
panels were already smooth; what the cars lack against the photographs is shape (nose, sidepods, wings), which
belongs in the sculpt and aero curves. The script was not kept.

