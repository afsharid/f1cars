// Mercedes-AMG F1 W08 EQ Power+ front wing, 3D: the same parts as on the car (the 2017 rules' 1,800 mm wing, carried
// by the nose's two short legs), split into groups that come apart.
import { readFileSync } from "node:fs";
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../mercedes-w08/model.mjs";
import { frontWing } from "../mercedes-w08/aero3d.mjs";

const parts = regroup(frontWing(CAR).parts, {
  fwmain: "main",
  fwflap: "flaps",
  fwflap2: "flaps",
  gurney: "flaps",
  adjuster: "flaps",
  endplate: side("endN", "endF"),
  footplate: side("endN", "endF"),
  vane: side("endN", "endF"),
});
// The car's own livery and logos for these parts (machines/mercedes-w08/logos.json).
const LOGOS = JSON.parse(readFileSync(new URL("../mercedes-w08/logos.json", import.meta.url), "utf8")).placements;
const logos = LOGOS.filter((p) => parts.some((q) => q.name === p.part)).map(({ logo, ...p }) => ({ url: `/models/logos/mercedes-w08/${logo}.svg`, ...p }));
writeModel("mercedes-w08-frontwing", {
  parts,
  logos,
  mats: PAINT,
  pieces: { main: { move: [0, 0, 0] }, flaps: { move: [0, 0, 14] }, endN: { move: [0, 22, 0] }, endF: { move: [0, -22, 0] } },
  groups: { flaps: ["flaps"], endplates: ["endN", "endF"], main: ["flaps", "endN", "endF"] },
  stagger: ["flaps", "endN", "endF", "main"],
  stage: { auto: true, az: 35, el: 28, zoom: 1.6 },
});
