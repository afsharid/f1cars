// Renault R25 rear wing, 3D: main plane, flap, endplates, lower wing and pylon.
import { readFileSync } from "node:fs";
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../renault-r25/model.mjs";
import { rearWing } from "../renault-r25/aero3d.mjs";

const parts = regroup(rearWing(CAR).parts, {
  rwmain: "main",
  rwflap: "flap",
  gurney: "flap",
  rwendplate: side("endN", "endF"),
  beam: "beam",
  rwpylon: "pylon",
  "*": (part, y) => (part.name === "rearWing.bolt" ? (y >= 0 ? "endN" : "endF") : "main"),
});
// The car's own livery and logos for these parts (machines/renault-r25/logos.json).
const LOGOS = JSON.parse(readFileSync(new URL("../renault-r25/logos.json", import.meta.url), "utf8")).placements;
const logos = LOGOS.filter((p) => parts.some((q) => q.name === p.part)).map(({ logo, ...p }) => ({ url: `/models/logos/renault-r25/${logo}.svg`, ...p }));
writeModel("renault-r25-rearwing", {
  parts,
  mats: PAINT,
  logos,
  pieces: { main: { move: [0, 0, 0] }, flap: { move: [-8, 0, 12] }, endN: { move: [0, 22, 0] }, endF: { move: [0, -22, 0] }, beam: { move: [0, 0, -14] }, pylon: { move: [12, 0, -10] } },
  groups: { flap: ["flap"], endplates: ["endN", "endF"], beam: ["beam"], pylon: ["pylon"], main: ["flap", "endN", "endF", "beam", "pylon"] },
  stagger: ["flap", "endN", "endF", "beam", "pylon", "main"],
  stage: { auto: true, az: 145, el: 22, zoom: 1.7 },
});
