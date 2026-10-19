// Mercedes-Benz FO 108Z (2012), the 2.4-litre 90° V8 in the McLaren MP4-27, with Mercedes' KERS, 3D. Sources in
// sources.md. Published: 2,398.7 cc, 90° V8, 18,000 rpm limit, 95 kg minimum (the rules). The FO 108W's descendant,
// so the same cast silver cam covers; what differs is what 2012 asked of it: a KERS motor-generator (its real
// position was not published; placed low on the block), a wide low plenum, and short tailpipes that end high on
// the sidepods' tops, since the 2012 rules banned blowing the diffuser. No freely licensed photograph of an FO 108
// on show was found, so the look is representative. Units: 10 mm, x forward (the front face is x = 0), y across,
// z up; the crank axis at z = 12, the sump at z = 0.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { buildV8 } from "../../scripts/lib/v8.mjs";

const V8 = buildV8({ L: 56, cover: "alu", strip: "black", caps: "cap_red", plenum: "low", plenumMat: "carbon2", exhaust: "ramp", kers: true, pipe: "steel" });

writeModel("mercedes-fo108z", {
  parts: V8.parts,
  mats: { cap_red: "#c0161d", hv: "#f07818" },
  pieces: V8.pieces,
  groups: V8.groups,
  stagger: V8.stagger,
  stage: { auto: true, az: 40, el: 24, zoom: 2.1 },
});
