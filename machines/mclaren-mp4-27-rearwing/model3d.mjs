// McLaren MP4-27 rear wing, 3D: main plane, flap with its DRS actuator (2011), gilled endplates and beam wing.
import { readFileSync } from "node:fs";
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../mclaren-mp4-27/model.mjs";
import { rearWing } from "../mclaren-mp4-27/aero3d.mjs";

const parts = regroup(rearWing(CAR).parts, {
  rwmain: "main",
  rwflap: "flap",
  drs: "flap",
  gurney: "flap",
  rwendplate: side("endN", "endF"),
  beam: "beam",
  "*": (part, y) => (part.name === "rearWing.bolt" ? (y >= 0 ? "endN" : "endF") : "main"),
});
// The car's own livery and logos for these parts (machines/mclaren-mp4-27/logos.json).
const LOGOS = JSON.parse(readFileSync(new URL("../mclaren-mp4-27/logos.json", import.meta.url), "utf8")).placements;
const logos = LOGOS.filter((p) => parts.some((q) => q.name === p.part)).map(({ logo, ...p }) => ({ url: `/models/logos/mclaren-mp4-27/${logo}.svg`, ...p }));
writeModel("mclaren-mp4-27-rearwing", {
  parts,
  logos,
  mats: PAINT,
  pieces: { main: { move: [0, 0, 0] }, flap: { move: [-8, 0, 12] }, endN: { move: [0, 22, 0] }, endF: { move: [0, -22, 0] }, beam: { move: [0, 0, -14] } },
  groups: { flap: ["flap"], endplates: ["endN", "endF"], beam: ["beam"], main: ["flap", "endN", "endF", "beam"] },
  stagger: ["flap", "endN", "endF", "beam", "main"],
  stage: { auto: true, az: 145, el: 22, zoom: 1.7 },
});
