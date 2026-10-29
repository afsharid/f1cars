// Mercedes-AMG F1 M17 E Performance, the 1.6-litre 90° V6 turbo hybrid power unit of the 2026 rules in the Mercedes
// W17 and the customer McLaren MCL40 (also in the Williams FW48 and the Alpine A526), 3D. Sources in sources.md. Mercedes'
// own specification: a 90° V6 of 1.6 litres with 24 valves, 15,000 rpm, direct injection at up to 350 bar, fuel at
// 3,000 MJ/h, a single-stage compressor and turbine on a common shaft at up to 150,000 rpm, an MGU-K of 350 kW and
// 60,000 rpm recovering up to 9.0 MJ a lap, a lithium-ion energy store of 4.0 MJ usable, the unit at least 185 kg; no
// MGU-H. Where the turbo's halves sit is not published for 2026: the model keeps the split layout of Mercedes' 2014-25
// units (the compressor at the front of the engine, the turbine at the rear, joined by a bare shaft through the vee) and
// says it is representative. Internal sizes and the parts' exact shapes are representative. Units: 10 mm, x forward
// (the front face is x = 0), y across, z up.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { buildV6 } from "../../scripts/lib/v6-2026.mjs";

const V6 = buildV6({ turbo: "split", wastegate: "separate", cover: "carbon", plenumMat: "carbon", plenum: "flat", pipe: "heat3", shield: "ti" });

writeModel("mercedes-m17", {
  parts: V6.parts,
  mats: { hv: "#f07818", heat3: "#a36f45", heat4: "#bb8e4f", heat5: "#c9a866" },
  pieces: V6.pieces,
  groups: V6.groups,
  stagger: V6.stagger,
  stage: { auto: true, az: 40, el: 26, zoom: 2.1 },
});
