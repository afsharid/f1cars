// Mercedes W17 sidepods, 3D: the deeply undercut pods measured on the photographs (sculpt.mjs), their high inlets and
// ducts, the louvres of the summer races and the painted livery, with the radiator cores inside.
import { readFileSync } from "node:fs";
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../mercedes-w17/model.mjs";
import { sidepodDetails } from "../mercedes-w17/aero3d.mjs";
import { sculpt } from "../mercedes-w17/sculpt.mjs";

const pods = sculpt(CAR).filter((p) => /^sculpt\.(pod|duct|louvre)[NF]$/.test(p.name)).map((p) => ({ ...p, label: "pod" }));
const parts = regroup([...pods, ...sidepodDetails(CAR).parts], {
  pod: side("podN", "podF"),
  radiator: side("radN", "radF"),
});
// The car's own livery and logos for these parts (machines/mercedes-w17/logos.json).
const LOGOS = JSON.parse(readFileSync(new URL("../mercedes-w17/logos.json", import.meta.url), "utf8")).placements;
const logos = LOGOS.filter((p) => parts.some((q) => q.name === p.part)).map(({ logo, ...p }) => ({ url: `/models/logos/mercedes-w17/${logo}.svg`, ...p }));
writeModel("mercedes-w17-sidepods", {
  parts,
  logos,
  mats: PAINT,
  pieces: { podN: { move: [0, 30, 0] }, podF: { move: [0, -30, 0] }, radN: { move: [24, 12, 0] }, radF: { move: [24, -12, 0] } },
  groups: { pods: ["podN", "podF"], radiators: ["podN", "podF", "radN", "radF"], all: ["podN", "podF", "radN", "radF"] },
  stagger: ["podN", "podF", "radN", "radF"],
  stage: { auto: true, az: 50, el: 30, zoom: 1.5 },
});
