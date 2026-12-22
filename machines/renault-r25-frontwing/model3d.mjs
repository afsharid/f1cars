// Renault R25 front wing, 3D: the same parts as on the car, split into groups that come apart.
import { readFileSync } from "node:fs";
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../renault-r25/model.mjs";
import { frontWing } from "../renault-r25/aero3d.mjs";

const parts = regroup(frontWing(CAR).parts, {
  fwmain: "main",
  fwflap: "flaps",
  gurney: "flaps",
  adjuster: "flaps",
  fwshelf: "shelf",
  pylon: "pylons",
  endplate: side("endN", "endF"),
  footplate: side("endN", "endF"),
});
// The car's own livery and logos for these parts (machines/renault-r25/logos.json).
const LOGOS = JSON.parse(readFileSync(new URL("../renault-r25/logos.json", import.meta.url), "utf8")).placements;
const logos = LOGOS.filter((p) => parts.some((q) => q.name === p.part)).map(({ logo, ...p }) => ({ url: `/models/logos/renault-r25/${logo}.svg`, ...p }));
writeModel("renault-r25-frontwing", {
  parts,
  mats: PAINT,
  logos,
  pieces: { main: { move: [0, 0, 0] }, flaps: { move: [0, 0, 14] }, shelf: { move: [14, 0, 18] }, pylons: { move: [0, 0, 26] }, endN: { move: [0, 22, 0] }, endF: { move: [0, -22, 0] } },
  groups: { flaps: ["flaps"], shelf: ["shelf"], pylons: ["pylons"], endplates: ["endN", "endF"], main: ["flaps", "shelf", "pylons", "endN", "endF"] },
  stagger: ["pylons", "shelf", "flaps", "endN", "endF", "main"],
  stage: { auto: true, az: 35, el: 28, zoom: 1.6 },
});
