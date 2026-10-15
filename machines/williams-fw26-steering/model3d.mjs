// Williams FW26 steering wheel, 3D. Williams published only that the wheel carries the gearshift paddles
// (semi-automatic, paddle shift) and that launch control and fully automatic shifting were banned for 2004.
// The layout follows period photographs of Williams wheels of 2003-2004: a squarer carbon body than its
// rivals', two grips, a display high in the middle under a row of shift lights, rotary switches in a row
// below it, push buttons by the thumbs, paddles behind, a quick-release hub. Exact switch functions and
// positions were never published; they are representative. Units: 10 mm, z up; the driver looks along -x.
import { X, Y, Z, circle, frame, frameAlong, model, rect, rounded, slot, writeModel } from "../../scripts/lib/model3d.mjs";

const M = model();
// The wheel's own plane: u = y (across), v = z (up), axis = +x (toward the driver's face is -x... the
// display faces +x here, the viewer's camera sits on that side).
const FACE = (x = 0) => frame([x, 0, 0], X, Y, Z);
const T = 1.4; // body thickness

// ---------- body ----------
// Outline across (y) and up (z): a nearly square body, flat top and bottom, straight sides into the grips.
const body = rounded(
  [
    [-12.6, 8.0],
    [12.6, 8.0],
    [14.2, 6.2],
    [14.4, -5.6],
    [12.8, -7.6],
    [-12.8, -7.6],
    [-14.4, -5.6],
    [-14.2, 6.2],
  ],
  1.8,
  8,
);
// Windows the fingers go through between the face and each grip.
const window = (side) => rounded(
  [
    [side * 10.4, 5.2],
    [side * 12.0, 4.2],
    [side * 12.4, -3.8],
    [side * 10.6, -5.0],
    [side * 9.4, -4.0],
    [side * 9.2, 4.0],
  ].map(([y, z]) => [y, z]),
  0.9,
  6,
);
const holes = [window(1), window(-1).reverse()];
M.shape("body", "carbon", FACE(), body, -T, 0, { holes, bevel: 0.35, name: "body.plate" });
// A raised face panel around the display.
M.shape("body", "carbon2", FACE(), rounded(rect(-8.4, -6.4, 8.4, 7.4), 1.6, 6), 0, 0.35, { bevel: 0.12, name: "body.face" });

// ---------- grips: suede over a carbon core, one each side ----------
for (const side of [1, -1]) {
  const F = frame([-0.6, side * 13.0, -6.6], Z, X, [0, side, 0]);
  M.ring("body", "suede", F, [
    [0.01, 0],
    [1.7, 0.1],
    [2.25, 1.2],
    [2.35, 4],
    [2.3, 8],
    [2.05, 11.2],
    [1.4, 12.4],
    [0.01, 12.6],
  ], { name: "body.grip", segments: 40 });
  // Thumb rest moulding where grip meets body.
  M.ball("body", "carbon", [-0.3, side * 12.1, 5.2], 1.3, { name: "body.thumbrest" });
}

// ---------- display and shift lights ----------
M.box("display", "black", [0.35, -6.0, 0.6], [0.75, 6.0, 5.4], { r: 0.25, name: "display.bezel" });
M.box("display", "lcd", [0.75, -5.2, 1.2], [0.8, 5.2, 4.8], { r: 0.05, name: "display.lcd", label: "display" });
// Eleven shift lights across the top: green, then red, then blue as the revs rise.
for (let i = 0; i < 11; i++) {
  const y = -5.0 + i * 1.0;
  const colour = i < 4 ? "led_g" : i < 8 ? "led_r" : "led_b";
  M.cyl("display", "black", frameAlong([0.35, y, 6.2], X), 0, 0.25, 0.36, { name: "display.ledcup" });
  M.cyl("display", colour, frameAlong([0.35, y, 6.2], X), 0.25, 0.45, 0.27, { name: "display.led", label: "shift" });
}

// ---------- rotary switches ----------
// Five rotaries in a straight row under the display, each a knurled cap on a collar with a white pointer.
const knobs = [
  [-6.4, -2.6, "knob_blue", "tc"],
  [-3.2, -2.6, "knob_white", "map"],
  [0, -2.6, "knob_blue", "diff"],
  [3.2, -2.6, "knob_white", "ebrake"],
  [6.4, -2.6, "knob_blue", "mix"],
];
for (const [y, z, colour, label] of knobs) {
  const F = frameAlong([0.35, y, z], X);
  M.cyl("controls", "alu", F, 0, 0.4, 1.05, { name: "controls.collar" });
  M.lathe("controls", colour, F, [[0.4, 0.92], [1.1, 0.92], [1.3, 0.75]], { name: "controls.knob", label });
  M.box("controls", "white", [0.35 + 1.3, y - 0.08, z + 0.15], [0.35 + 1.36, y + 0.08, z + 0.75], { r: 0.02, name: "controls.pointer" });
}
// Two thumb rotaries high on the corners.
for (const side of [1, -1]) {
  const F = frameAlong([0.35, side * 9.6, 6.4], X);
  M.cyl("controls", "alu", F, 0, 0.35, 0.85, { name: "controls.collar" });
  M.lathe("controls", "knob_yellow", F, [[0.35, 0.75], [0.95, 0.75], [1.1, 0.6]], { name: "controls.knob", label: side > 0 ? "menu" : "page" });
}

// ---------- push buttons ----------
// Round buttons in coloured caps around the face, where thumbs reach them from the grips.
const buttons = [
  [-9.6, 3.0, "btn_yellow", "pit"],
  [-9.6, 0.6, "btn_red", "neutral"],
  [-9.6, -1.8, "btn_white", "radio"],
  [9.6, 3.0, "btn_green", "ok"],
  [9.6, 0.6, "btn_red", "reverse"],
  [9.6, -1.8, "btn_white", "drink"],
  [-4.8, -5.8, "btn_white", "lap"],
  [4.8, -5.8, "btn_white", "reset"],
  [-1.6, -5.8, "btn_blue", "minus"],
  [1.6, -5.8, "btn_blue", "plus"],
];
for (const [y, z, colour, label] of buttons) {
  const F = frameAlong([0.35, y, z], X);
  M.cyl("controls", "black", F, 0, 0.35, 0.78, { name: "controls.bezel" });
  M.lathe("controls", colour, F, [[0.35, 0.6], [0.7, 0.6], [0.78, 0.45]], { name: "controls.button", label });
}

// ---------- paddles behind the grips ----------
for (const side of [1, -1]) {
  // Gearshift paddle: long carbon blade behind the upper grip.
  const gear = rounded([[side * 3.5, 1.6], [side * 13.8, 2.6], [side * 14.6, 5.6], [side * 4.2, 5.4]].map(([y, z]) => [y, z]), 0.8, 5);
  M.shape("paddles", "carbon", FACE(), side > 0 ? gear : [...gear].reverse(), -T - 1.0, -T - 0.55, { bevel: 0.12, name: "paddles.gear", label: side > 0 ? "up" : "down" });
  // Clutch paddle below it.
  const clutch = rounded([[side * 3.5, -5.6], [side * 11.6, -5.0], [side * 12.2, -2.6], [side * 3.9, -2.4]], 0.7, 5);
  M.shape("paddles", "carbon2", FACE(), side > 0 ? clutch : [...clutch].reverse(), -T - 1.6, -T - 1.2, { bevel: 0.1, name: "paddles.clutch", label: "clutch" });
  // Pivot posts.
  M.cyl("paddles", "alu", frameAlong([-T, side * 4.6, 3.6], X), -1.0, 0, 0.45, { name: "paddles.post" });
  M.cyl("paddles", "alu", frameAlong([-T, side * 4.6, -3.9], X), -1.6, 0, 0.4, { name: "paddles.post" });
}

// ---------- quick-release hub and connector ----------
const HUB = frameAlong([-T, 0, 0.6], [-1, 0, 0]);
M.lathe("hub", "alu", HUB, [[0, 3.1], [0.6, 3.1], [0.8, 2.4], [2.6, 2.2], [2.8, 2.6], [3.6, 2.6], [3.8, 1.6], [6.0, 1.4]], { name: "hub.body" });
M.cyl("hub", "anod_blue", HUB, 2.8, 3.6, 2.75, { name: "hub.collar", label: "release" });
M.cyl("hub", "black", frameAlong([-T - 0.8, 0, -3.4], [-1, 0, 0]), 0, 2.2, 0.9, { name: "hub.connector" });
for (let i = 0; i < 6; i++) {
  const a = (i / 6) * Math.PI * 2;
  M.bolt("hub", [-T - 0.6, 2.5 * Math.cos(a), 0.6 + 2.5 * Math.sin(a)], [-1, 0, 0], 0.55, 0.3);
}

writeModel("williams-fw26-steering", {
  parts: M.parts,
  mats: { lcd: "#0c1a14" },
  pieces: {
    body: { move: [0, 0, 0] },
    display: { move: [7, 0, 2] },
    controls: { move: [4, 0, -3] },
    paddles: { move: [-6, 0, 0] },
    hub: { move: [-12, 0, 0] },
  },
  groups: { display: ["display"], controls: ["controls"], paddles: ["paddles"], hub: ["hub"], body: ["display", "controls", "paddles", "hub"] },
  stagger: ["hub", "paddles", "controls", "display", "body"],
  stage: { auto: true, az: 18, el: 14, zoom: 1.9 },
});
