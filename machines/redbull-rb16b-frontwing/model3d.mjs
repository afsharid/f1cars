// Red Bull Racing RB16B front wing, 3D: the same parts as on the car (the 2,000 mm wing of the rules since 2019, carried
// by the nose's two short legs), split into groups that come apart.
import { readFileSync } from "node:fs";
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
});
// The car's own livery and logos for these parts (machines/redbull-rb16b/logos.json).
const LOGOS = JSON.parse(readFileSync(new URL("../redbull-rb16b/logos.json", import.meta.url), "utf8")).placements;
const logos = LOGOS.filter((p) => parts.some((q) => q.name === p.part)).map(({ logo, ...p }) => ({ url: `/models/logos/redbull-rb16b/${logo}.svg`, ...p }));
writeModel("redbull-rb16b-frontwing", {
  parts,
  logos,
  mats: PAINT,
  pieces: { main: { move: [0, 0, 0] }, flaps: { move: [0, 0, 14] }, endN: { move: [0, 22, 0] }, endF: { move: [0, -22, 0] } },
  groups: { flaps: ["flaps"], endplates: ["endN", "endF"], main: ["flaps", "endN", "endF"] },
  stagger: ["flaps", "endN", "endF", "main"],
  stage: { auto: true, az: 35, el: 28, zoom: 1.6 },
});
