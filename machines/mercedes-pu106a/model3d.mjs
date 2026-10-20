// Mercedes PU106A Hybrid, the 1.6-litre 90° V6 turbo hybrid power unit of the 2014 Mercedes F1 W05 Hybrid (and,
// as customer units, the Williams FW36, McLaren MP4-29 and Force India VJM07), 3D. Sources in sources.md. Its
// mark is the split turbocharger: the compressor at the front of the engine, the turbine at the rear, joined by a
// shaft that runs through the vee with the MGU-H on it. Internal sizes and the parts' exact shapes were not
// published: representative. Units: 10 mm, x forward (the front face is x = 0), y across, z up.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { buildV6 } from "../../scripts/lib/v6.mjs";

const V6 = buildV6({ turbo: "split", wastegate: "merged", cover: "carbon", plenumMat: "carbon", pipe: "heat3" });

writeModel("mercedes-pu106a", {
  parts: V6.parts,
  mats: { hv: "#f07818", heat3: "#a36f45", heat4: "#bb8e4f", heat5: "#c9a866" },
  pieces: V6.pieces,
  groups: V6.groups,
  stagger: V6.stagger,
  stage: { auto: true, az: 40, el: 26, zoom: 2.1 },
});
