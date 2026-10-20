// Red Bull Racing RB16B front wing, 3D: the same parts as on the car (the 1,800 mm wing of the 2017-18 rules, on short
// pylons under the low nose), split into groups that come apart.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../redbull-rb16b/model.mjs";
import { frontWing } from "../redbull-rb16b/aero3d.mjs";

const parts = regroup(frontWing(CAR).parts, {
  fwmain: "main",
  fwflap: "flaps",
  fwflap2: "flaps",
  gurney: "flaps",
  adjuster: "flaps",
  endplate: side("endN", "endF"),
  footplate: side("endN", "endF"),
  vane: side("endN", "endF"),
  pylon: "pylons",
});
writeModel("redbull-rb16b-frontwing", {
  parts,
  mats: PAINT,
  pieces: { main: { move: [0, 0, 0] }, flaps: { move: [0, 0, 14] }, endN: { move: [0, 22, 0] }, endF: { move: [0, -22, 0] }, pylons: { move: [-14, 0, 22] } },
  groups: { flaps: ["flaps"], endplates: ["endN", "endF"], pylons: ["pylons"], main: ["flaps", "endN", "endF", "pylons"] },
  stagger: ["pylons", "flaps", "endN", "endF", "main"],
  stage: { auto: true, az: 35, el: 28, zoom: 1.6 },
});
