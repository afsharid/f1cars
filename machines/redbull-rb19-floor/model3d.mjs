// Red Bull Racing RB19 floor, 3D: the floor whose underside is the two Venturi tunnels of the 2022 rules, the fences at
// their inlets, the edge wings, the plank and the diffuser's strakes, seen from below.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../redbull-rb19/model.mjs";
import { floorDetails } from "../redbull-rb19/aero3d.mjs";

const parts = regroup(floorDetails(CAR).parts, { floor: "floor", plank: "plank", fence: "fences", edgewing: "fences", diffuser: "diffuser" });
writeModel("redbull-rb19-floor", {
  parts,
  mats: PAINT,
  pieces: { floor: { move: [0, 0, 0] }, plank: { move: [0, 0, -14] }, fences: { move: [0, 0, -16] }, diffuser: { move: [-24, 0, 6] } },
  groups: { plank: ["plank"], diffuser: ["diffuser"], fences: ["fences"], floor: ["plank", "fences", "diffuser"] },
  stagger: ["plank", "fences", "diffuser", "floor"],
  stage: { auto: true, az: 205, el: -18, zoom: 1.4 },
});
