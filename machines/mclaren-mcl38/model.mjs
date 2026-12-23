// The MCL38's truth: the published figures, the estimated ones, and how its assemblies come apart.
// Units: 1 = 10 mm. Sources in sources.md.
import { prefixStates, springStates, uniformStates, reversalsOf } from "../../kit/kit/audit.mjs";

export const CAR = {
  // McLaren published no length, wheelbase or tracks (sources.md). The model takes the 2024 rules' limits: a
  // wheelbase of 3,600 mm (the maximum, art. 3.4.2), the car 2,000 mm wide (art. 3.4.1). The front wing's leading edge
  // and the rear end were measured on photographs through their solved cameras (the rules allow 1,350 and 680 mm for
  // the wings).
  length: 560,
  width: 200,
  height: 95,
  frontAxle: 205,
  rearAxle: -155,
  // Tracks not published: the wheels' outer faces stand just inside the 2,000 mm limit (the tyres' widths and places measured on photographs).
  frontY: 82.2,
  rearY: 78.3,
  // 2022 rules: 18 in wheels (a rim lip 490.6 mm across, art. 10.7.2) under tyres up to 725 mm in diameter, 345-375 mm
  // wide at the front and 440-470 mm at the rear as the FIA measures them (art. 10.8.1); Pirelli's nominal sizes are
  // 305/720-18 and 405/720-18. Each wheel carries a cover (art. 3.13.7).
  tyreR: 36,
  rimR: 24.5,
  frontW: 34,
  rearW: 43,
  slick: true,
  wheelCovers: true,
  // Over-wheel winglets on the front brake ducts (2022 rules).
  frontWinglets: true,
  floorZ: 6,
  tubZ: 6,
  tubRear: -40,
  // The bulkhead runs 15 past the front axle; the nose, long and slim, falls to a tip that sits on the front wing's
  // second element, as the 2022 rules want the wing joined to the nose rather than hung on pylons.
  noseRoot: 220,
  noseTip: 327,
  bulkTop: 56.5,
  tipTop: 19,
  // Lower front wishbones on a keel under the bulkhead (representative).
  keelY: 9,
  keelZ: 14,
  podFront: 46,
  podRear: -48,
  // The M15 (Mercedes' split turbo: the compressor against the tub at x = -40, the turbine behind the block):
  // the block from -51 to -85, the gearbox from -96. Lengths not published: representative.
  blockFront: -51,
  blockRear: -85,
  engineRear: -96,
  gearboxHalf: 12,
  // 2022 rules (appendix 1): the floor's body up to 800 mm from the centre line between 1,290 and 2,000 mm behind
  // the front axle; it begins 325 mm behind the front axle; its two tunnels' ceilings may rise from 75 mm above the
  // reference plane 700 mm ahead of the rear axle to 310 mm at the diffuser's exit, 450 mm behind it; the floor's
  // fences stand between 760 and 1,290 mm behind the front axle.
  floorHalf: 80,
  floorFront: 172,
  floorRear: -200,
  diffuserStart: -110,
  // The diffuser's exit: the central channel over the gearbox, and the two tunnel exits outboard of it.
  diffuserTop: 20,
  tunnelTop: 31,
  // 2022 rules (appendix 1): the front wing's profiles reach 900 mm from the centre line and its endplates 975 mm;
  // it may begin 1,350 mm ahead of the front axle at the centre, 975 mm at its ends. The rear wing's profiles reach
  // 480 mm from the centre line, its tips 615 mm, their top 910 mm above the reference plane; the beam wing below
  // them between 325 and 500 mm up; the DRS flap hinges 670 mm up.
  frontSpan: 97.5,
  frontSweep: 20,
  rearSpan: 48,
  rearTip: 61.5,
  rearWingTop: 91,
  beamWing: true,
  // One central tailpipe behind the rear axle, its exit 550-565 mm behind the rear axle and above 350 mm (art. 3.8.3).
  tailX: -210,
  tailZ: 38,
  // Pull rods at the front, pushrods at the rear (en.wikipedia and McLaren's specification).
  pullFront: true,
  pullRear: false,
  // The halo over the cockpit (compulsory since 2018).
  halo: true,
  floorCut2021: false,
};

// The 2024 livery after photographs of the car: papaya orange and bare carbon, which McLaren called anthracite
// (en.wikipedia); the nose, the tub's top, the halo, the cover's rear and the rear wing papaya; the tub's flanks,
// the sidepods, the cover's front, the floor and the front wing's main plane and endplates anthracite, no blue.
// The bare-carbon parts (matteanthracite on the body, matteblack on the wings) are matt, as satin carbon is, not
// lacquered: a lacquered black on the flat endplates and sidepod flanks mirrors the studio's light panels and
// reads as light grey from the side, which the photographs never show.
export const PAINT = {
  paintorange: "#ff8000", paintblack: "#1b1c1f", paintdark: "#1c1d20", paintnavy: "#14204a", matteblack: "#18191c", matteanthracite: "#222428", carbonblack: "#14151a", white: "#eceef0",
  // Wheels: black covers with Google Chrome's rings on them.
  rimblack: "#131416", rimcover: "#1b1c1f", metalnut: "#4b4e53", lampclear: "#cfcbc2", tcamlime: "#dfe92b", chromelime: "#d6e23c", metalheat: "#807c78", winglettip: "#ff8000", metalclip: "#3a3c40", matteplank: "#352c25",
  finish: "satin",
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
