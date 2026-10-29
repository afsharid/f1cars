// Audi R26 floor, 3D: the flatter floor of the 2026 rules, its wide central channel and shallow outer tunnels, the
// fences at the throat, the raised feet along the edges, the plank and the diffuser's strakes, seen from below.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../audi-r26/model.mjs";
import { floorDetails } from "../audi-r26/aero3d.mjs";

const parts = regroup(floorDetails(CAR).parts, { floor: "floor", plank: "plank", fence: "fences", edgewing: "fences", diffuser: "diffuser" });
writeModel("audi-r26-floor", {
  parts,
  mats: PAINT,
  pieces: { floor: { move: [0, 0, 0] }, plank: { move: [0, 0, -14] }, fences: { move: [0, 0, -16] }, diffuser: { move: [-24, 0, 6] } },
  groups: { plank: ["plank"], diffuser: ["diffuser"], fences: ["fences"], floor: ["plank", "fences", "diffuser"] },
  stagger: ["plank", "fences", "diffuser", "floor"],
  stage: { auto: true, az: 205, el: -18, zoom: 1.4 },
});
