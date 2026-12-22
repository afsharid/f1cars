// The W05 Hybrid's truth: the published figures, the estimated ones, and how its assemblies come apart.
// Units: 1 = 10 mm. Sources in sources.md.
import { prefixStates, springStates, uniformStates, reversalsOf } from "../../kit/kit/audit.mjs";

export const CAR = {
  // Published: 4,800 mm long, 1,800 mm wide, 950 mm tall. Mercedes published no wheelbase or tracks. The model's
  // proportions are measured on a photograph of the car seen from above (Paris, 2014, in the gallery): the cross-ratio
  // of the four tyre edges along each side, which perspective does not change, with the tyres' 660 mm diameter gives a
  // wheelbase of about 3,520 mm (3,519 and 3,532 mm on the two sides); mapped the same way, the front wing reaches
  // about 930 mm ahead of the front axle and the rear wing about 800 mm behind the rear one. That makes the car about
  // 5,250 mm from wing to wing, longer than the one published length: the drawing follows the photograph.
  length: 525,
  width: 180,
  height: 95,
  frontAxle: 197,
  rearAxle: -155,
  // Tracks not published: estimated from photographs.
  frontY: 72.5,
  rearY: 70,
  // Pirelli P Zero slicks on 13 in Advanti forged magnesium wheels; 660 mm tyres, 245 mm front and 325 mm rear.
  tyreR: 33,
  rimR: 17,
  frontW: 24.5,
  rearW: 32.5,
  slick: true,
  floorZ: 6,
  tubZ: 6,
  tubRear: -40,
  // The bulkhead runs 15 past the front axle; 2014 rules: its top at most 525 mm above the reference plane (the
  // floor's underside, z = 4), and the nose's tip at most 185 mm above it, so the W05's nose falls steeply to a
  // wide, low tip just above the front wing.
  noseRoot: 212,
  noseTip: 290,
  bulkTop: 56.5,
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
  // The rear wing 300 mm further back than the drawing it was built from, after the overhead photograph.
  rearWingShift: -30,
  rearWingBack: 40,
  rearWingTop: 99,
  // 2014 rules: one tailpipe, on the centre line behind the rear axle, angled up toward the rear wing.
  tailX: -178,
  tailZ: 56,
  // Pull rods at the rear (en.wikipedia): the rod runs from the top of the upright down to a rocker low on the gearbox.
  pullRear: true,
};

// The 2014 livery after photographs of the car: metallic silver, Petronas teal along the flanks, black low down.
// The belts and the cover's thin fin have their own colours.
export const PAINT = { silver: "#c3c8cd", paintteal: "#00a19a", paintblack: "#16181b", beltblue: "#2f63a8", fin: "#8a8f94", lime: "#c6dc2c" };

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
