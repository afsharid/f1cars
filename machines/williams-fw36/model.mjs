// The FW36's truth: the published figures, the estimated ones, and how its assemblies come apart.
// Units: 1 = 10 mm. Sources in sources.md.
import { prefixStates, springStates, uniformStates, reversalsOf } from "../../kit/kit/audit.mjs";

export const CAR = {
  // Williams published no length, wheelbase or tracks; the 2014 rules cap the width at 1,800 mm. The model's
  // proportions are measured on a side photograph of the car (Silverstone, in the gallery), scaled by the tyres'
  // 660 mm diameter: a wheelbase of about 3,430 mm, the front wing about 1,310 mm ahead of the front axle (the long
  // "anteater" nose) and the rear wing about 500 mm behind the rear one, so about 5,240 mm from wing to wing.
  length: 524,
  width: 180,
  height: 95,
  frontAxle: 188,
  rearAxle: -155,
  // Tracks not published: the tyres reach the rules' 1,800 mm width, as in the photographs from above.
  frontY: 77,
  rearY: 73.4,
  // Pirelli P Zero slicks on 13 in wheels; 660 mm tyres, 245 mm front and 325 mm rear.
  tyreR: 33,
  rimR: 17,
  frontW: 24.5,
  rearW: 32.5,
  slick: true,
  floorZ: 6,
  tubZ: 6,
  tubRear: -40,
  // The bulkhead runs 15 past the front axle; 2014 rules: its top at most 525 mm above the reference plane (the
  // floor's underside, z = 4), and the nose's tip at most 185 mm above it. The FW36's nose falls to a long, thin
  // tip that reaches the front wing's leading edge.
  noseRoot: 203,
  noseTip: 319,
  bulkTop: 56.5,
  // The front wing's two pylons stand close together under the thin nose tip (representative).
  pylonY: 2.6,
  tipTop: 22.5,
  // Lower front wishbones on a keel under the bulkhead (representative).
  keelY: 9,
  keelZ: 14,
  podFront: 48,
  podRear: -48,
  // The PU106A: the compressor against the tub at x = -40, the block from -51 to -85, the turbine behind it, the
  // gearbox from -96. Lengths not published: representative.
  blockFront: -51,
  blockRear: -85,
  engineRear: -96,
  gearboxHalf: 12,
  // The diffuser at most 125 mm above the reference plane.
  diffuserTop: 16.5,
  // 2014 rules: the front wing 1,650 mm wide (cut from 1,800 mm); the rear wing 750 mm wide, with no beam wing.
  frontSpan: 81.3,
  rearSpan: 36.1,
  // The rear wing where the RB7's drawing had it, about 500 mm behind the rear axle (after the side photograph).
  rearWingShift: 0,
  rearWingBack: 10,
  rearWingTop: 99,
  // 2014 rules: one tailpipe, on the centre line behind the rear axle, angled up toward the rear wing.
  tailX: -178,
  tailZ: 56,
  // Pushrods at the front, pull rods at the rear (en.wikipedia): the rod runs from the top of the upright down to a rocker low on the gearbox.
  pullRear: true,
};

// The 2014 Martini livery after photographs of the car: white, with stripes of dark blue, light blue and red; black
// wings.
export const PAINT = { paintwhite: "#f2f3f5", paintnavy: "#0d2b5e", paintlight: "#3ea6dc", paintred: "#d3232b", paintblack: "#16181b", wheelgrey: "#63676c", beltblue: "#1b3f7d", lime: "#c6e02c" };

// Each assembly's move when it comes off, in world units.
export const PIECES = {
  chassis: { move: [0, 0, 0] },
  frontWing: { move: [62, 0, 0] },
  rearWing: { move: [-46, 0, 42] },
  podN: { move: [0, 44, 0] },
  podF: { move: [0, -44, 0] },
  frontN: { move: [0, 56, 0] },
  frontF: { move: [0, -56, 0] },
  rearN: { move: [0, 56, 0] },
  rearF: { move: [0, -56, 0] },
  engine: { move: [0, 0, 56] },
  gearbox: { move: [-50, 0, 0] },
};

// Full explode order (Space, or a click on the chassis): first out, last back.
export const STAGGER = ["rearWing", "frontWing", "podN", "podF", "frontN", "frontF", "rearN", "rearF", "engine", "gearbox", "chassis"];
export const SPRING = { stagger: 0.035, stiffness: 64, damping: 14.2, substeps: 4 };

// What one click takes off. The gearbox can only come out with the rear wing off.
export const GROUPS = {
  frontWing: ["frontWing"],
  rearWing: ["rearWing"],
  bodywork: ["podN", "podF"],
  front: ["frontN", "frontF"],
  rear: ["rearN", "rearF"],
  // The tailpipe runs under the rear wing, so the wing comes off first.
  engine: ["rearWing", "engine"],
  gearbox: ["rearWing", "gearbox"],
  chassis: STAGGER.filter((id) => id !== "chassis"),
};

// Every pose the page can reach: each group alone (its own springs and stagger) and the full explode.
export function groupStates() {
  const depth = [...uniformStates(10)];
  const frames = [];
  const singles = Object.entries(GROUPS).filter(([id]) => id !== "chassis");
  for (const [, order] of singles) {
    const reversals = reversalsOf(order, SPRING.stagger);
    depth.push(...springStates(order, { ...SPRING, stride: 4, reversals }), ...prefixStates([...order, "chassis"]));
    frames.push(...springStates(order, { ...SPRING, reversals }), ...prefixStates([...order, "chassis"]));
    depth.push({ label: `${order.join("+")} out`, shares: Object.fromEntries(order.map((id) => [id, 1])) });
  }
  const reversals = reversalsOf(STAGGER, SPRING.stagger);
  depth.push(...springStates(STAGGER, { ...SPRING, stride: 4, reversals }), ...prefixStates(STAGGER));
  frames.push(...springStates(STAGGER, { ...SPRING, reversals }), ...prefixStates(STAGGER));
  return { depth, frames };
}
