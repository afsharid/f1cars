// Ferrari SF16-H front wing, 3D: the same parts as on the car (the 2014 rules' 1,650 mm wing, carried
// by the low nose's own flanks), split into groups that come apart.
import { readFileSync } from "node:fs";
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../ferrari-sf16h/model.mjs";
import { frontWing } from "../ferrari-sf16h/aero3d.mjs";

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
// The car's own livery and logos for these parts (machines/ferrari-sf16h/logos.json).
const LOGOS = JSON.parse(readFileSync(new URL("../ferrari-sf16h/logos.json", import.meta.url), "utf8")).placements;
const logos = LOGOS.filter((p) => parts.some((q) => q.name === p.part)).map(({ logo, ...p }) => ({ url: `/models/logos/ferrari-sf16h/${logo}.svg`, ...p }));
writeModel("ferrari-sf16h-frontwing", {
  parts,
  logos,
  mats: PAINT,
  pieces: { main: { move: [0, 0, 0] }, flaps: { move: [0, 0, 14] }, endN: { move: [0, 22, 0] }, endF: { move: [0, -22, 0] } },
  groups: { flaps: ["flaps"], endplates: ["endN", "endF"], main: ["flaps", "endN", "endF"] },
  stagger: ["flaps", "endN", "endF", "main"],
  stage: { auto: true, az: 35, el: 28, zoom: 1.6 },
});
