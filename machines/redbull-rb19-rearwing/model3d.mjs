// Red Bull Racing RB19 rear wing, 3D: main plane, flap with its DRS actuator, rolled endplates, the two-element beam wing
// the 2022 rules brought back, and one pylon.
import { readFileSync } from "node:fs";
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../redbull-rb19/model.mjs";
import { rearWing } from "../redbull-rb19/aero3d.mjs";

const parts = regroup(rearWing(CAR).parts, {
  rwmain: "main",
  rwflap: "flap",
  gurney: "flap",
  drs: "flap",
  beam: "beam",
  rwendplate: side("endN", "endF"),
  rwpylon: "pylon",
  "*": (part, y) => (part.name === "rearWing.bolt" ? (y >= 0 ? "endN" : "endF") : "main"),
});
// The car's own livery and logos for these parts (machines/redbull-rb19/logos.json).
const LOGOS = JSON.parse(readFileSync(new URL("../redbull-rb19/logos.json", import.meta.url), "utf8")).placements;
const logos = LOGOS.filter((p) => parts.some((q) => q.name === p.part)).map(({ logo, ...p }) => ({ url: `/models/logos/redbull-rb19/${logo}.svg`, ...p }));
writeModel("redbull-rb19-rearwing", {
  parts,
  logos,
  mats: PAINT,
  pieces: { main: { move: [0, 0, 0] }, flap: { move: [-8, 0, 12] }, beam: { move: [0, 0, -14] }, endN: { move: [0, 22, 0] }, endF: { move: [0, -22, 0] }, pylon: { move: [12, 0, -10] } },
  groups: { flap: ["flap"], beam: ["beam"], endplates: ["endN", "endF"], pylon: ["pylon"], main: ["flap", "beam", "endN", "endF", "pylon"] },
  stagger: ["flap", "beam", "endN", "endF", "pylon", "main"],
  stage: { auto: true, az: 145, el: 22, zoom: 1.7 },
});
