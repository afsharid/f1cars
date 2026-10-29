// Audi AFR 26 Hybrid, the 1.6-litre 90° V6 turbo hybrid power unit of the 2026 rules in the Audi R26, Audi's first
// Formula One car, 3D. Sources in sources.md. Audi's own specification: a 90° V6 of 1,600 cc with an 80 mm bore and a
// 53 mm stroke, four valves a cylinder, a single turbine and compressor, direct injection at 350 bar, fuel at up to
// 3,000 MJ/h, an MGU-K of 350 kW and 60,000 rpm, a lithium-ion energy store of at least 35 kg deploying up to 4 MJ,
// a compression ratio of 16; no MGU-H; built by Audi Formula Racing GmbH at Neuburg an der Donau; bp's advanced
// sustainable fuel and Castrol's oils. Audi's images show a conventional unit, so the model puts the compressor and
// turbine together behind the engine; where they sit is not published, and the layout is representative. Internal
// sizes and the parts' exact shapes are representative. Units: 10 mm, x forward (the front face is x = 0), y across,
// z up.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { buildV6 } from "../../scripts/lib/v6-2026.mjs";

const V6 = buildV6({ turbo: "rear", wastegate: "separate", cover: "carbon", plenumMat: "carbon", plenum: "tall", pipe: "heat3", shield: null, blockMat: "alu" });

writeModel("audi-afr26", {
  parts: V6.parts,
  mats: { hv: "#f07818", heat3: "#a36f45", heat4: "#bb8e4f", heat5: "#c9a866" },
  pieces: V6.pieces,
  groups: V6.groups,
  stagger: V6.stagger,
  stage: { auto: true, az: 40, el: 26, zoom: 2.1 },
});
