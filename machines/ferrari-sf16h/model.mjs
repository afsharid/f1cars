// The SF16-H's truth: the published figures, the estimated ones, and how its assemblies come apart.
// Units: 1 = 10 mm. Sources in sources.md.
import { prefixStates, springStates, uniformStates, reversalsOf } from "../../kit/kit/audit.mjs";

export const CAR = {
  // Ferrari published no length, wheelbase or tracks; the rules cap the width at 1,800 mm. The model's proportions
  // are measured on a side photograph of the car (the 2016 British Grand Prix, in the gallery), scaled by the tyres'
  // 660 mm diameter: a wheelbase of about 3,350 mm, the front wing about 1,510 mm ahead of the front axle and the
  // rear wing about 500 mm behind the rear one (the photograph gives 430-500 mm), so about 5,360 mm in all.
  length: 536,
  width: 180,
  height: 95,
  frontAxle: 180,
  rearAxle: -155,
  // Tracks not published: estimated from photographs.
  frontY: 72.5,
  rearY: 70,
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
  // floor's underside, z = 4), and the nose's tip at most 185 mm above it. The SF16-H's nose is short and blunt: on
  // the side photograph its tip is about 1,110 mm ahead of the front axle, some 400 mm behind the front wing's
  // leading edge (which stays where it was measured, 1,510 mm ahead of the axle).
  noseRoot: 195,
  noseTip: 300,
  wingLE: 331,
  bulkTop: 56.5,
  // The front wing's two pylons stand under the blunt nose tip (spacing representative).
  pylonY: 5,
  tipTop: 22.5,
  // Lower front wishbones on a keel under the bulkhead (representative).
  keelY: 9,
  keelZ: 14,
  podFront: 48,
  podRear: -48,
  // The Ferrari 061: the block from -42 to -76 against the tub; behind it, over the bell housing, the turbine, the
  // MGU-H and the compressor on one shaft (a conventional layout: Ferrari did not publish its own); the gearbox from
  // -96. Lengths not published: representative.
  blockFront: -42,
  blockRear: -76,
  engineRear: -96,
  turboZ: 48,
  gearboxHalf: 12,
  // The diffuser at most 125 mm above the reference plane.
  diffuserTop: 16.5,
  // 2014 rules: the front wing 1,650 mm wide (cut from 1,800 mm); the rear wing 750 mm wide, with no beam wing.
  frontSpan: 81.3,
  rearSpan: 36.1,
  // The rear wing about 500 mm behind the rear axle (after the side photograph).
  rearWingShift: 0,
  rearWingBack: 10,
  rearWingTop: 99,
  // One tailpipe on the centre line, angled up (the rules since 2014), and from 2016 the wastegate's own pipes beside it.
  tailX: -178,
  tailZ: 58,
  // Pushrods at the front, pull rods at the rear (en.wikipedia): the rod runs from the top of the upright down to a rocker low on the gearbox.
  pullRear: true,
};

// The 2016 livery after photographs of the car: Ferrari red, white over the engine cover's crest and the rear wing's
// flap, black low down.
export const PAINT = { paintred: "#cf0a0e", paintwhite: "#f2f3f5", paintblack: "#16181b" };
// The wheels were bare metal.
export const RIM = null;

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
