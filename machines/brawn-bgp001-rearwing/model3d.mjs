// Brawn BGP 001 rear wing, 3D: main plane, flap, flat endplates with curved gills and beam wing, 750 mm wide and 950 mm high (2009 rules).
import { readFileSync } from "node:fs";
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../brawn-bgp001/model.mjs";
import { rearWing } from "../brawn-bgp001/aero3d.mjs";

const parts = regroup(rearWing(CAR).parts, {
  rwmain: "main",
  rwflap: "flap",
  gurney: "flap",
  rwendplate: side("endN", "endF"),
  beam: "beam",
  "*": (part, y) => (part.name === "rearWing.bolt" ? (y >= 0 ? "endN" : "endF") : "main"),
});
// The car's own livery and logos for these parts (machines/brawn-bgp001/logos.json).
const LOGOS = JSON.parse(readFileSync(new URL("../brawn-bgp001/logos.json", import.meta.url), "utf8")).placements;
const logos = LOGOS.filter((p) => parts.some((q) => q.name === p.part)).map(({ logo, ...p }) => ({ url: `/models/logos/brawn-bgp001/${logo}.svg`, ...p }));
writeModel("brawn-bgp001-rearwing", {
  parts,
  logos,
  mats: PAINT,
  pieces: { main: { move: [0, 0, 0] }, flap: { move: [-8, 0, 12] }, endN: { move: [0, 22, 0] }, endF: { move: [0, -22, 0] }, beam: { move: [0, 0, -14] } },
  groups: { flap: ["flap"], endplates: ["endN", "endF"], beam: ["beam"], main: ["flap", "endN", "endF", "beam"] },
  stagger: ["flap", "endN", "endF", "beam", "main"],
  stage: { auto: true, az: 145, el: 22, zoom: 1.7 },
});
