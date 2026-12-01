// Brawn BGP 001 rear wing, 3D: main plane, flap, flat endplates with a row of small slits, beam wing and pylon, 750 mm wide and 950 mm high (2009 rules).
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
  rwpylon: "pylon",
  "*": (part, y) => (part.name === "rearWing.bolt" ? (y >= 0 ? "endN" : "endF") : "main"),
});
writeModel("brawn-bgp001-rearwing", {
  parts,
  mats: PAINT,
  pieces: { main: { move: [0, 0, 0] }, flap: { move: [-8, 0, 12] }, endN: { move: [0, 22, 0] }, endF: { move: [0, -22, 0] }, beam: { move: [0, 0, -14] }, pylon: { move: [12, 0, -10] } },
  groups: { flap: ["flap"], endplates: ["endN", "endF"], beam: ["beam"], pylon: ["pylon"], main: ["flap", "endN", "endF", "beam", "pylon"] },
  stagger: ["flap", "endN", "endF", "beam", "pylon", "main"],
  stage: { auto: true, az: 145, el: 22, zoom: 1.7 },
});
