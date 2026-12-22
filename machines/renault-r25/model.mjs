// The R25's truth: published sizes, the estimated ones, and how its assemblies come apart.
// Units: 1 = 10 mm. Sources in sources.md.
import { prefixStates, springStates, uniformStates, reversalsOf } from "../../kit/kit/audit.mjs";

// The livery's blue, yellow and dark blue, read from photographs; the car and its systems' own pages share them.
export const PAINT = { blue: "#1b7fd9", yellow: "#ffd000", navy: "#141c50" };

export const CAR = {
  // Published: 4,600 mm long, 1,800 mm wide, 950 mm tall (one technical database gives 4,800 mm; the model
  // uses Wikipedia's 4,600 mm, from the front wing's endplates to the rear wing's).
  length: 460,
  width: 180,
  height: 95,
  // Published: wheelbase 3,100 mm, tracks 1,450 mm front and 1,400 mm rear.
  frontAxle: 155,
  rearAxle: -155,
  frontY: 72.5,
  rearY: 70,
  // 13 in rims; 660 mm tyre diameter (period maximum). Rim maker and widths not published: representative.
  tyreR: 33,
  rimR: 17,
  frontW: 32,
  rearW: 38,
  floorZ: 6,
  tubZ: 6,
  tubRear: -40,
  // The bulkhead runs 15 past the front axle, as on the F2004; then a long, high, conventional nose to the
  // front wing's leading edge.
  noseRoot: 170,
  noseTip: 265.5,
  // The "V-keel" (fr.wikipedia): two keel plates under the bulkhead, close together, carry the lower front wishbones.
  keelY: 9,
  keelZ: 14,
  podFront: 48,
  podRear: -48,
  engineRear: -108,
  gearboxHalf: 12,
  // 2005 rules: the diffuser at most 125 mm above the reference plane (the floor's underside, z = 4).
  diffuserTop: 16.5,
  // 2005 rules: the rear wing 150 mm further forward than in 2004.
  rearWingShift: 15,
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
