// McLaren MP4-23 front wing, 3D: the same parts as on the car (raised 50 mm under the 2005 rules, under the silver bridge),
// split into groups that come apart.
import { readFileSync } from "node:fs";
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../mclaren-mp4-23/model.mjs";
import { frontWing } from "../mclaren-mp4-23/aero3d.mjs";

const parts = regroup(frontWing(CAR).parts, {
  fwmain: "main",
  fwflap: "flaps",
  fwflap2: "flaps",
  gurney: "flaps",
  adjuster: "flaps",
  endplate: side("endN", "endF"),
  footplate: side("endN", "endF"),
  pylon: "pylons",
  bridge: "bridge",
});
// The car's own livery and logos for these parts (machines/mclaren-mp4-23/logos.json).
const LOGOS = JSON.parse(readFileSync(new URL("../mclaren-mp4-23/logos.json", import.meta.url), "utf8")).placements;
const logos = LOGOS.filter((p) => parts.some((q) => q.name === p.part)).map(({ logo, ...p }) => ({ url: `/models/logos/mclaren-mp4-23/${logo}.svg`, ...p }));
writeModel("mclaren-mp4-23-frontwing", {
  parts,
  logos,
  mats: PAINT,
  pieces: { main: { move: [0, 0, 0] }, flaps: { move: [0, 0, 14] }, endN: { move: [0, 22, 0] }, endF: { move: [0, -22, 0] }, pylons: { move: [0, 0, 20] }, bridge: { move: [10, 0, 34] } },
  groups: { flaps: ["flaps"], endplates: ["endN", "endF"], pylons: ["pylons"], bridge: ["bridge"], main: ["bridge", "flaps", "endN", "endF", "pylons"] },
  stagger: ["bridge", "pylons", "flaps", "endN", "endF", "main"],
  stage: { auto: true, az: 35, el: 28, zoom: 1.6 },
});
