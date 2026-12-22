// McLaren MCL40 sidepods, 3D: the downwash pods measured on the photographs (sculpt.mjs), their high triangular inlets and
// ducts, the louvres along the crease and the painted livery, with the radiator cores inside.
import { readFileSync } from "node:fs";
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../mclaren-mcl40/model.mjs";
import { sidepodDetails } from "../mclaren-mcl40/aero3d.mjs";
import { sculpt } from "../mclaren-mcl40/sculpt.mjs";

const pods = sculpt(CAR).filter((p) => /^sculpt\.(pod|duct|louvre)[NF]$/.test(p.name)).map((p) => ({ ...p, label: "pod" }));
const parts = regroup([...pods, ...sidepodDetails(CAR).parts], {
  pod: side("podN", "podF"),
  radiator: side("radN", "radF"),
});
// The car's own livery and logos for these parts (machines/mclaren-mcl40/logos.json).
const LOGOS = JSON.parse(readFileSync(new URL("../mclaren-mcl40/logos.json", import.meta.url), "utf8")).placements;
const logos = LOGOS.filter((p) => parts.some((q) => q.name === p.part)).map(({ logo, ...p }) => ({ url: `/models/logos/mclaren-mcl40/${logo}.svg`, ...p }));
writeModel("mclaren-mcl40-sidepods", {
  parts,
  logos,
  mats: { ...PAINT, finish: "satin", paintgreen: "#12758a" },
  pieces: { podN: { move: [0, 30, 0] }, podF: { move: [0, -30, 0] }, radN: { move: [24, 12, 0] }, radF: { move: [24, -12, 0] } },
  groups: { pods: ["podN", "podF"], radiators: ["podN", "podF", "radN", "radF"], all: ["podN", "podF", "radN", "radF"] },
  stagger: ["podN", "podF", "radN", "radF"],
  stage: { auto: true, az: 50, el: 30, zoom: 1.5 },
});
