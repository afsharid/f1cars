// Renault RS27-2011, the 2.4-litre 90° V8 in the Red Bull RB7, with its Magneti Marelli KERS, 3D. Sources in
// sources.md. Published: 2,400 cc, 90° V8, 18,000 rpm limit, 95 kg minimum (the rules), more than 750 hp. The look
// follows photographs of RS27 engines on show (2007-08, Wikimedia Commons, CC BY-SA 2.0 and CC BY 2.0): a big
// flat-topped carbon plenum box overhanging the banks, carbon cam covers, silver castings, polished pipes. For the
// RB7 the exhausts run low to the floor ahead of the rear tyres, where they blew the diffuser; the motor-generator
// is placed low on the block (its real position was not published). Units: 10 mm, x forward (the front face is
// x = 0), y across, z up; the crank axis at z = 12, the sump at z = 0.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { buildV8 } from "../../scripts/lib/v8.mjs";

const V8 = buildV8({ L: 56, cover: "carbon", strip: "black", caps: "cap_yellow", plenum: "box", plenumMat: "carbon", exhaust: "low", kers: true, pipe: "polish" });

writeModel("renault-rs27", {
  parts: V8.parts,
  mats: { cap_yellow: "#f2c40c", hv: "#f07818" },
  pieces: V8.pieces,
  groups: V8.groups,
  stagger: V8.stagger,
  stage: { auto: true, az: 40, el: 24, zoom: 2.1 },
});
