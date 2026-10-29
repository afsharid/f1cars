// Red Bull Racing RB19 front wing, 3D: the same parts as on the car (the four-element, 2,000 mm wing of the 2022 rules,
// joined to the nose), split into groups that come apart.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../redbull-rb19/model.mjs";
import { frontWing } from "../redbull-rb19/aero3d.mjs";

const parts = regroup(frontWing(CAR).parts, {
  fwmain: "main",
  fwflap: "main",
  fwflap2: "flaps",
  fwflap3: "flaps",
  gurney: "flaps",
  endplate: side("endN", "endF"),
  tip: side("endN", "endF"),
  footplate: side("endN", "endF"),
  diveplane: side("endN", "endF"),
  joint: "joint",
});
writeModel("redbull-rb19-frontwing", {
  parts,
  mats: PAINT,
  pieces: { main: { move: [0, 0, 0] }, flaps: { move: [0, 0, 14] }, endN: { move: [0, 22, 0] }, endF: { move: [0, -22, 0] }, joint: { move: [0, 0, 18] } },
  groups: { flaps: ["flaps"], endplates: ["endN", "endF"], joint: ["joint"], main: ["flaps", "endN", "endF", "joint"] },
  stagger: ["joint", "flaps", "endN", "endF", "main"],
  stage: { auto: true, az: 35, el: 28, zoom: 1.6 },
});
