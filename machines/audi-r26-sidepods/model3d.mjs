// Audi R26 sidepods, 3D: the downwash pods measured on the photographs (sculpt.mjs), their narrow upright inlets and
// ducts and the Titanium and red livery, with the radiator cores inside.
import { readFileSync } from "node:fs";
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../audi-r26/model.mjs";
import { sidepodDetails } from "../audi-r26/aero3d.mjs";
import { TITANIUM, sculpt } from "../audi-r26/sculpt.mjs";

const pods = sculpt(CAR).filter((p) => /^sculpt\.(pod|duct|podlip)[NF]$/.test(p.name)).map((p) => ({ ...p, label: "pod" }));
const parts = regroup([...pods, ...sidepodDetails(CAR).parts], {
  pod: side("podN", "podF"),
  radiator: side("radN", "radF"),
});
// The car's own livery and logos for these parts (machines/audi-r26/logos.json).
const LOGOS = JSON.parse(readFileSync(new URL("../audi-r26/logos.json", import.meta.url), "utf8")).placements;
const logos = LOGOS.filter((p) => parts.some((q) => q.name === p.part)).map(({ logo, ...p }) => ({ url: `/models/logos/audi-r26/${logo}.svg`, ...p }));
writeModel("audi-r26-sidepods", {
  parts,
  logos,
  mats: { ...PAINT, finish: "satin", metaltitanium: TITANIUM },
  pieces: { podN: { move: [0, 30, 0] }, podF: { move: [0, -30, 0] }, radN: { move: [24, 12, 0] }, radF: { move: [24, -12, 0] } },
  groups: { pods: ["podN", "podF"], radiators: ["podN", "podF", "radN", "radF"], all: ["podN", "podF", "radN", "radF"] },
  stagger: ["podN", "podF", "radN", "radF"],
  stage: { auto: true, az: 50, el: 30, zoom: 1.5 },
});
