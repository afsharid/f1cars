// Mercedes-Benz FO 108W (2009), the 2.4-litre 90° V8 in the Brawn BGP 001, 3D. Sources in sources.md.
// Published: 2,398.7 cc, 90° V8, 98 mm bore, 18,000 rpm limit, 95 kg minimum (the rules). The Brawn ran it
// without KERS, so this one has no motor-generator; its exhausts rise through the top of the bodywork, as the
// 2009 cars' did. No freely licensed photograph of an FO 108 on show was found, so the look is representative:
// cast silver cam covers with a black coil strip, a carbon plenum with a forward neck, polished pipes. Units:
// 10 mm, x forward (the front face is x = 0), y across, z up; the crank axis at z = 12, the sump at z = 0.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { buildV8 } from "../../scripts/lib/v8.mjs";

const V8 = buildV8({ L: 56, cover: "alu", strip: "black", caps: "cap_red", plenum: "neck", plenumMat: "carbon", exhaust: "up", kers: false, pipe: "steel" });

writeModel("mercedes-fo108w", {
  parts: V8.parts,
  mats: { cap_red: "#c0161d" },
  pieces: V8.pieces,
  groups: V8.groups,
  stagger: V8.stagger,
  stage: { auto: true, az: 40, el: 24, zoom: 2.1 },
});
