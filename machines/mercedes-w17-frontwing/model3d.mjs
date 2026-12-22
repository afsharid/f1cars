// Mercedes W17 front wing, 3D: the same parts as on the car (the three-element, 1,800 mm wing of the 2026 rules, the
// nose on two pylons over it, the flap that moves for Straight Mode), split into groups that come apart.
import { readFileSync } from "node:fs";
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../mercedes-w17/model.mjs";
import { frontWing } from "../mercedes-w17/aero3d.mjs";

const parts = regroup(frontWing(CAR).parts, {
  fwmain: "main",
  fwflap: "flaps",
  fwflap2: "flaps",
  gurney: "flaps",
  endplate: side("endN", "endF"),
  tip: side("endN", "endF"),
  footplate: side("endN", "endF"),
  diveplane: side("endN", "endF"),
  strake: side("endN", "endF"),
  pylon: "pylons",
  adjuster: "pylons",
});
// The car's own livery and logos for these parts (machines/mercedes-w17/logos.json).
const LOGOS = JSON.parse(readFileSync(new URL("../mercedes-w17/logos.json", import.meta.url), "utf8")).placements;
const logos = LOGOS.filter((p) => parts.some((q) => q.name === p.part)).map(({ logo, ...p }) => ({ url: `/models/logos/mercedes-w17/${logo}.svg`, ...p }));
writeModel("mercedes-w17-frontwing", {
  parts,
  logos,
  mats: PAINT,
  pieces: { main: { move: [0, 0, 0] }, flaps: { move: [0, 0, 14] }, endN: { move: [0, 22, 0] }, endF: { move: [0, -22, 0] }, pylons: { move: [0, 0, 18] } },
  groups: { flaps: ["flaps"], endplates: ["endN", "endF"], pylons: ["pylons"], main: ["flaps", "endN", "endF", "pylons"] },
  stagger: ["pylons", "flaps", "endN", "endF", "main"],
  stage: { auto: true, az: 35, el: 28, zoom: 1.6 },
});
