// McLaren MCL40 rear wing, 3D: main plane, the flap and third element with the Straight Mode actuator, the notched
// endplates, the brace the 2026 rules put where the beam wing was, and two pylons.
import { readFileSync } from "node:fs";
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../mclaren-mcl40/model.mjs";
import { rearWing } from "../mclaren-mcl40/aero3d.mjs";

const parts = regroup(rearWing(CAR).parts, {
  rwmain: "main",
  rwflap: "flap",
  rwflap2: "flap",
  gurney: "flap",
  drs: "flap",
  brace: "brace",
  rwendplate: side("endN", "endF"),
  rwpylon: "pylon",
  "*": (part, y) => (part.name === "rearWing.bolt" ? (y >= 0 ? "endN" : "endF") : "main"),
});
// The car's own livery and logos for these parts (machines/mclaren-mcl40/logos.json).
const LOGOS = JSON.parse(readFileSync(new URL("../mclaren-mcl40/logos.json", import.meta.url), "utf8")).placements;
const logos = LOGOS.filter((p) => parts.some((q) => q.name === p.part)).map(({ logo, ...p }) => ({ url: `/models/logos/mclaren-mcl40/${logo}.svg`, ...p }));
writeModel("mclaren-mcl40-rearwing", {
  parts,
  logos,
  mats: { ...PAINT, finish: "satin", paintneon: "#d8ee14", paintgreen: "#12758a" },
  pieces: { main: { move: [0, 0, 0] }, flap: { move: [-8, 0, 12] }, brace: { move: [0, 0, -14] }, endN: { move: [0, 22, 0] }, endF: { move: [0, -22, 0] }, pylon: { move: [12, 0, -10] } },
  groups: { flap: ["flap"], brace: ["brace"], endplates: ["endN", "endF"], pylon: ["pylon"], main: ["flap", "brace", "endN", "endF", "pylon"] },
  stagger: ["flap", "brace", "endN", "endF", "pylon", "main"],
  stage: { auto: true, az: 145, el: 22, zoom: 1.7 },
});
