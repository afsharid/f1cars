// Mercedes-AMG F1 M15 E Performance, the 1.6-litre 90° V6 turbo hybrid power unit of the 2024 McLaren MCL38 (a customer
// unit; also in the Mercedes W15, the Williams FW46 and the Aston Martin AMR24), 3D. Sources in sources.md. Mercedes'
// own specification: a 90° V6 of 1,600 cc with 24 valves, 15,000 rpm, direct injection at up to 500 bar, 100 kg/h,
// an MGU-K of 120 kW and 50,000 rpm, an MGU-H of up to 125,000 rpm, a lithium-ion energy store of at least 20 kg, the
// unit at least 150 kg. The 2022 rules froze it for 2022-25 on E10 fuel. Mercedes' text describes the compressor and
// turbine simply on a common shaft; the technical press has described Mercedes' layout since 2014 as split, the
// compressor at the front of the engine and the turbine at the rear with the MGU-H between: the model shows that, and
// says so. Internal sizes and the parts' exact shapes are representative. What sets it apart from the other two
// power units of 2022-24 on this site: the longest block and the tallest, flat-topped carbon plenum, carbon cam
// covers and a heat shield over the turbine; like the Honda RBPTH001 it splits its turbo, where the Ferrari 066/7 is
// shown with both halves at the rear. Units: 10 mm, x forward (the front face is x = 0), y across, z up.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { buildV6 } from "../../scripts/lib/v6-2022.mjs";

const V6 = buildV6({ turbo: "split", wastegate: "separate", cover: "carbon", plenumMat: "carbon", plenum: "tall", pipe: "heat3", shield: "ti" });

writeModel("mercedes-m15", {
  parts: V6.parts,
  mats: { hv: "#f07818", heat3: "#a36f45", heat4: "#bb8e4f", heat5: "#c9a866" },
  pieces: V6.pieces,
  groups: V6.groups,
  stagger: V6.stagger,
  stage: { auto: true, az: 40, el: 26, zoom: 2.1 },
});
