// Williams FW26 front wing, 3D: the same parts as on the car (launch spec, with the walrus nose's two tusks),
// split into groups that come apart.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR } from "../williams-fw26/model.mjs";
import { frontWing } from "../williams-fw26/aero3d.mjs";

const parts = regroup(frontWing(CAR).parts, {
  fwmain: "main",
  fwflap: "flaps",
  fwflap2: "flaps",
  gurney: "flaps",
  adjuster: "flaps",
  endplate: side("endN", "endF"),
  footplate: side("endN", "endF"),
  vane: side("endN", "endF"),
  tusk: "tusks",
});
writeModel("williams-fw26-frontwing", {
  parts,
  pieces: { main: { move: [0, 0, 0] }, flaps: { move: [0, 0, 14] }, endN: { move: [0, 22, 0] }, endF: { move: [0, -22, 0] }, tusks: { move: [-14, 0, 22] } },
  groups: { flaps: ["flaps"], endplates: ["endN", "endF"], tusks: ["tusks"], main: ["flaps", "endN", "endF", "tusks"] },
  stagger: ["tusks", "flaps", "endN", "endF", "main"],
  stage: { auto: true, az: 35, el: 28, zoom: 1.6 },
});
