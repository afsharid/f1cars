// Honda RBPTH001, the 1.6-litre 90° V6 turbo hybrid power unit of the 2023 Red Bull Racing RB19 (and the AlphaTauri
// AT04), 3D. Sources in sources.md. Built and run by Honda Racing Corporation under the Red Bull Powertrains badge
// after Honda's formal exit, it is the 2021 RA621H's design adapted to the 2022 rules' E10 fuel (ignition, cylinder
// pressures, the MGU-H, a modified crankshaft and block, a cylinder-wall coating from Honda's motorcycles) and then
// frozen, by the rules, to the end of 2025; Wikipedia calls its dimensions all but identical to the RA621H's. So the
// model keeps the RA621H's compact block and low heads (the 2021 billet block and narrow valve angle), Honda's split
// turbo (compressor at the front, turbine at the rear, the MGU-H in the vee), the domed plenum, the foil-wrapped
// exhausts and the purple coil caps of the RA621H on show (Honda published no dimensions and no photograph of the
// RBPTH001 was found: representative). What sets it apart from the other two power units of 2022-24 here: the
// shortest block and lowest heads, the domed plenum, the foil wrap and the purple caps; like the Mercedes M15 it
// splits its turbo, where the Ferrari 066/7 is shown with both halves at the rear.
// Units: 10 mm, x forward (the front face is x = 0), y across, z up.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { buildV6 } from "../../scripts/lib/v6-2022.mjs";

const V6 = buildV6({ turbo: "split", wastegate: "separate", cover: "alu", plenumMat: "carbon", plenum: "round", L: 31, H1: 24.5, coil: "anod_purple", wrap: "foil", pipe: "heat3" });

writeModel("honda-rbpth001", {
  parts: V6.parts,
  mats: { anod_purple: "#7a2bd0", hv: "#f07818", heat3: "#a36f45", heat4: "#bb8e4f", heat5: "#c9a866" },
  pieces: V6.pieces,
  groups: V6.groups,
  stagger: V6.stagger,
  stage: { auto: true, az: 40, el: 26, zoom: 2.1 },
});
