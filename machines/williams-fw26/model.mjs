// The FW26's truth: published sizes, the estimated ones, and how its assemblies come apart.
// Units: 1 = 10 mm. Sources in sources.md.
import { prefixStates, springStates, uniformStates, reversalsOf } from "../../kit/kit/audit.mjs";

// The dark blue of the bodywork, read from photographs; the car and its systems' own pages share it.
export const PAINT = { navy: "#16225c" };

export const CAR = {
  // Published: over 4,600 mm long, 1,800 mm wide, 950 mm tall (the model is 4,600 mm from the front wing's
  // endplates to the rear wing's).
  length: 460,
  width: 180,
  height: 95,
  // Not published by Williams. Wheelbase estimated at 3,050 mm (the era's usual length); tracks estimated
  // at 1,480 / 1,420 mm so the width over the tyres is the published 1,800 mm.
  frontAxle: 150,
  rearAxle: -155,
  frontY: 74,
  rearY: 71,
  // 13 in O.Z. rims (published: 13 x 12 front, 13 x 13.7 rear); 660 mm tyre diameter (period maximum).
  tyreR: 33,
  rimR: 17,
  frontW: 32,
  rearW: 38,
  floorZ: 6,
  tubZ: 6,
  tubRear: -40,
  noseRoot: 165,
  // The "walrus" nose: a short, blunt cone that stops well short of the front wing.
  noseTip: 214,
  // The front wing's leading edge; its endplates stand 10 mm further forward, the car's front end.
  wingTip: 249.5,
  // Twin keels under the bulkhead carry the lower front wishbones.
  keelY: 12,
  keelZ: 14,
  podFront: 48,
  podRear: -48,
  engineRear: -108,
  gearboxHalf: 12,
  diffuserTop: 20,
};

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
  engine: ["engine"],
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
