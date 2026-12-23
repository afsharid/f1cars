// McLaren MCL38 front wing, 3D: the same parts as on the car (the four-element, 1,950 mm wing of the 2022 rules,
// joined to the nose), split into groups that come apart.
import { readFileSync } from "node:fs";
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../mclaren-mcl38/model.mjs";
import { frontWing } from "../mclaren-mcl38/aero3d.mjs";

const parts = regroup(frontWing(CAR).parts, {
  fwmain: "main",
  fwflap: "flaps",
  fwflap2: "flaps",
  fwflap3: "flaps",
  gurney: "flaps",
  adjuster: "flaps",
  vane: "main",
  endplate: side("endN", "endF"),
  tip: side("endN", "endF"),
  footplate: side("endN", "endF"),
  diveplane: side("endN", "endF"),
});
// The car's own livery and logos for these parts (machines/mclaren-mcl38/logos.json).
const LOGOS = JSON.parse(readFileSync(new URL("../mclaren-mcl38/logos.json", import.meta.url), "utf8")).placements;
const logos = LOGOS.filter((p) => parts.some((q) => q.name === p.part)).map(({ logo, ...p }) => ({ url: `/models/logos/mclaren-mcl38/${logo}.svg`, ...p }));
writeModel("mclaren-mcl38-frontwing", {
  parts,
  logos,
  mats: PAINT,
  pieces: { main: { move: [0, 0, 0] }, flaps: { move: [0, 0, 14] }, endN: { move: [0, 22, 0] }, endF: { move: [0, -22, 0] } },
  groups: { flaps: ["flaps"], endplates: ["endN", "endF"], main: ["flaps", "endN", "endF"] },
  stagger: ["flaps", "endN", "endF", "main"],
  stage: { auto: true, az: 35, el: 28, zoom: 1.6 },
});
