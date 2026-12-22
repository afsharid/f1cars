// Mercedes-AMG F1 W08 EQ Power+ rear wing, 3D: main plane, flap with its DRS actuator, louvred endplates and one central pylon;
// no beam wing (banned from 2014).
import { readFileSync } from "node:fs";
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../mercedes-w08/model.mjs";
import { rearWing } from "../mercedes-w08/aero3d.mjs";

const parts = regroup(rearWing(CAR).parts, {
  rwmain: "main",
  rwflap: "flap",
  gurney: "flap",
  drs: "flap",
  rwendplate: side("endN", "endF"),
  rwpylon: "pylon",
  "*": (part, y) => (part.name === "rearWing.bolt" ? (y >= 0 ? "endN" : "endF") : "main"),
});
// The car's own livery and logos for these parts (machines/mercedes-w08/logos.json).
const LOGOS = JSON.parse(readFileSync(new URL("../mercedes-w08/logos.json", import.meta.url), "utf8")).placements;
const logos = LOGOS.filter((p) => parts.some((q) => q.name === p.part)).map(({ logo, ...p }) => ({ url: `/models/logos/mercedes-w08/${logo}.svg`, ...p }));
writeModel("mercedes-w08-rearwing", {
  parts,
  logos,
  mats: PAINT,
  pieces: { main: { move: [0, 0, 0] }, flap: { move: [-8, 0, 12] }, endN: { move: [0, 22, 0] }, endF: { move: [0, -22, 0] }, pylon: { move: [12, 0, -10] } },
  groups: { flap: ["flap"], endplates: ["endN", "endF"], pylon: ["pylon"], main: ["flap", "endN", "endF", "pylon"] },
  stagger: ["flap", "endN", "endF", "pylon", "main"],
  stage: { auto: true, az: 145, el: 22, zoom: 1.15 },
});
