// Sculpted bodywork of the MCL40 for the 3D view: smooth swept surfaces measured on photographs, not adapted from another
// car. How it was measured (sources.md): there is no square launch photograph, so four race photographs (Austria: from the
// side, from the front, three-quarter; Britain: three-quarter) each had their camera solved from the wheels' centres,
// tops and contact points (known from the 3,400 mm wheelbase and the tyres), and the outlines were read back through that
// camera onto the plane each one lies in. The points left over disagree by 10-30 mm. Heights over 600 mm read about 4% tall
// against the rules' limits and were drawn in by that much; so was the overhang ahead of the front axle (6%, to the volumes the rules allow). Depths the
// photographs do not show, such as the undercut's inner wall, are estimated.
// Units 10 mm, x forward, y to the left, z up from the ground; front axle x = 185, rear axle x = -155.
import { both, body2026, curve, haloFlare, headPads, smooth01 } from "../../scripts/lib/body2026.mjs";

export * from "../../scripts/lib/body2026.mjs";

// Monocoque and nose, one surface: half-width, underside and top along x. The nose is broad and low, its tip a blunt
// black cap; the top climbs in one line to the halo's foot.
export const TUB = {
  a: curve([[-40, 31], [0, 32], [45, 32.5], [66, 31.5], [80, 29.5], [94, 27], [106, 25.5], [130, 23], [156, 20.5], [186, 17.6], [202.7, 15.8], [221.5, 14.2], [252.8, 12.4], [284.2, 11], [296.7, 10.6], [305, 10], [309.7, 9], [312.3, 7.4], [313.4, 5.4], [314, 2.6]]),
  zb: curve([[-40, 6], [58, 6], [70, 12], [82, 22], [95, 28.5], [106, 29.4], [122, 30], [160, 29.8], [226.7, 29.6], [265.4, 29], [278.9, 26.8], [292.5, 22.2], [305, 18.4], [311.3, 17.5], [313.4, 18.5], [314, 20.2]]),
  zt: curve([[-40, 70], [-12, 73], [4, 76.5], [10, 77], [18, 74], [30, 69.5], [42, 67.6], [62, 67], [80, 67.4], [90, 67.8], [104, 68.6], [115, 70], [127, 70.6], [143, 69.8], [159, 68.2], [177, 65.8], [197, 63], [209, 61], [221.5, 58.6], [233, 55.3], [242.4, 52.8], [251.8, 50.4], [266.4, 45.4], [281.5, 40.4], [289.4, 37.4], [296.7, 34.2], [304, 29.8], [310, 25.4], [312.7, 23], [313.4, 22], [314, 21]]),
};
// The body's outer skin behind the inlets. The pod is a downwash one: from the inlet its shoulder's crease (the seam with
// the engine cover) falls steadily to the floor ahead of the rear tyre, the widest line falling with it.
export const POD = {
  front: 72,
  rear: -152,
  yo: curve([[-152, 16], [-140, 18.4], [-130, 21], [-120, 24.6], [-110, 29], [-100, 34.4], [-90, 40], [-80, 45.6], [-70, 50.6], [-60, 55], [-50, 58.8], [-40, 62], [-30, 64.8], [-20, 67], [-10, 68.8], [0, 70], [10, 71], [25, 71.8], [45, 71.8], [56, 71], [66, 68.8], [72, 66.4]]),
  zm: curve([[-152, 34], [-110, 31], [-80, 30], [-58, 31.4], [-30, 36], [0, 42], [20, 46], [38, 49.6], [50, 52], [62, 54.4], [72, 56]]),
  ys: curve([[-152, 11.6], [-130, 16], [-110, 23], [-90, 32], [-70, 40.4], [-58, 44], [-40, 47], [-25, 48], [-8, 45.6], [2, 41.5], [12, 37.6], [25, 35.6], [45, 34.6], [72, 33]]),
  zs: curve([[-152, 40], [-110, 36.6], [-80, 35.6], [-58, 38.4], [-40, 42.4], [-25, 46.4], [-8, 52], [4, 57], [14, 61.4], [25, 63.4], [45, 64.8], [72, 65]]),
  yf: curve([[-152, 14], [-120, 21], [-100, 29], [-80, 37], [-60, 44.6], [-40, 50.4], [-20, 54.4], [0, 57], [20, 57.6], [40, 55], [54, 50], [72, 40]]),
  zb: curve([[-152, 28], [-130, 24], [-115, 18.6], [-100, 13.4], [-88, 10.6], [-70, 9.5], [42, 9.5], [50, 17], [58, 29], [66, 39], [72, 44.6]]),
  inner: curve([[-152, 10.4], [-130, 12.6], [-115, 14.5], [-100, 17.5], [-80, 25.6], [-60, 29.2], [-44, 32.6], [72, 32.7]]),
};
// The engine cover over the seam: its shoulder, the foot of the spine and the spine's top. Tall, its back running down in
// a straight line from the airbox to the gearbox, with a fat tail that carries the Dell panel.
export const COVER = {
  front: 8,
  rear: -152,
  ysh: curve([[-152, 8.4], [-130, 13], [-110, 19.4], [-90, 21.6], [-60, 23.4], [-25, 26.4], [8, 28.5]]),
  zsh: curve([[-152, 52], [-130, 54.6], [-110, 57.6], [-90, 60.4], [-67, 65], [-35, 71.6], [8, 78]]),
  yn: curve([[-152, 4.6], [-110, 5.6], [-80, 7.4], [-50, 10], [-26, 12.4], [-12, 9], [8, 8]]),
  zn: curve([[-152, 57], [-135, 61.4], [-120, 64.6], [-93, 72], [-67, 81], [-40, 87], [-24, 87.6], [-14, 82], [8, 79]]),
  zt: curve([[-152, 58.6], [-147, 62.8], [-136, 66.4], [-123, 69.6], [-107, 75], [-93, 82], [-80, 88], [-58, 97], [-45, 99.6], [-26, 100.4], [-18, 92], [-10, 84], [8, 80]]),
};

// The cockpit surface at x: section and well.
const nTop = curve([[-40, 3.2], [40, 4.2], [80, 5], [160, 5.5], [250, 5], [290, 4], [314, 2.6]]);
const nBot = curve([[-40, 7], [70, 6], [100, 4.4], [200, 4], [314, 2.8]]);
const taper = curve([[-40, 0.12], [60, 0.05], [100, 0.1], [200, 0.1], [314, 0.04]]);
const wellW = curve([[6, 22], [44, 22.5], [58, 20], [74, 18], [84, 13]]);
// The mouth is not square to the car: the lower lip stands ahead of the upper one and the outer end sweeps back.
const lean = (x, y, z) => {
  const w = smooth01((x - 40) / 32);
  return w * (0.3 * Math.max(0, 62 - z) - 9 * (Math.max(0, y - 46) / 20) ** 2);
};

export const SHAPE = {
  tub: TUB, pod: POD, cover: COVER, nTop, nBot, taper, lean,
  // The cover meets the pod's crease in a hollow, not a shoulder.
  coverMid: [0.52, 0.34],
  well: { w: wellW, x0: 6, x1: 84, floor: 38 },
  // Papaya over the nose and the tub's top from the black tip to the halo's foot; the black flank, the purple DP World panel,
  // the papaya and black diagonals across the pods and the cover are artwork projected on (logos.json, livery.mjs).
  mats: { body: "paintblack", top: "paintorange", accent: "paintgreen", halo: "carbon", halolip: "carbon", mirror: "paintgreen", airbox: "paintgreen", lip: "carbon", tcam: "paintneon", cover: "paintblack", pod: "paintblack", louvre: "spoke", throat: "carbon2", coverFront: "paintorange" },
  top: (x, i) => x > 88 && x < 288.6 && i >= 9 && i <= 39,
  tip: 314, pitot: [197, 62], aerials: [178], nosecam: { x: 209, z: 45, y: [[13, 1], [24.5, 1], [25.3, 0.8]] },
  ring: [[4, 26, 70], [16, 28.6, 74.6], [30, 30, 76.8], [42, 30, 80], [54, 28.2, 83.8], [64, 23.4, 86.8], [72, 15, 89], [77, 6.4, 90.2], [78, 0, 90.4]],
  strut: [[116, 69], [112.5, 72.4], [105.5, 79.4], [97.5, 85.8], [88.5, 90.4], [81, 92.8], [76.5, 92.7], [76, 88.6], [80.5, 87.2], [87.5, 83.6], [93.5, 78], [97, 73], [98.6, 68.4]],
  mirror: { x: 87, z: 72.8, y0: 50, y1: 71, foot: [[77, 60, 61.6], [81, 61, 70.4]], arm: { x: 87, z: 68.4, y0: 24, y1: 51, chord: 4.4 } },
  // The mouth is a wide triangle with round corners, 250 mm across, its lower lip behind the upper one, and two struts in it.
  airbox: {
    a: curve([[-58, 4], [-46, 9.6], [-34, 12.6], [-20, 13.6], [-6, 13.4], [9, 13]]),
    b: curve([[-58, 88], [-46, 82], [-34, 79], [-24, 79.6], [-12, 82.4], [9, 85.2]]),
    t: curve([[-58, 97], [-46, 99.8], [-34, 101], [-20, 101.6], [-4, 101.4], [9, 100.2]]),
    rear: -58, front: 9, zc: 93.6, legs: [[75, 7], [80, 6], [87.5, 5.4]], struts: [3.4, 1.8], lipR: 0.9,
  },
  tcam: { x: -3, z: 108.6, stalk: [[100, 14], [103, 12], [107, 11]] },
  // The fin steps down twice towards the tail.
  fin: { top: [[-45, 100], [-58, 99.2], [-81, 96.2], [-81.4, 94.4], [-106.5, 92.6], [-107, 90.6], [-136, 88], [-139, 80.6], [-143.6, 68], [-145, 62]], foot: [-142, -48] },
  mouth: [47, 55.6],
  // Summer louvres along the crease.
  louvres: [[10, 11]],
  // Where the header tanks stand (x, y, z): lower and further in than under a high-shouldered pod.
  header: [-12, 45, 32],
  dip: -9,
  sis: [[55, 54.6, 10, 5.2, 59], [44, 15.5, 11, 5, 55]],
  // Pushrods at both ends (McLaren's specification). Front: the upper wishbone's legs spread from high on the tub, the lower
  // one's meet it at its foot, the track rod ahead of the axle. Rear as the rules leave it, representative.
  members: { front: [
    ["uwbfront", [181, 57, 50], [196, 16.4, 59.4], 5.6, 2.2, 0.05],
    ["uwbrear", [179, 57, 50], [146, 20.6, 53], 6, 2.2, 0.1],
    ["lwbfront", [189, 57.5, 25], [198, 15.8, 32], 6, 2.2],
    ["lwbrear", [184, 57.5, 24.5], [148, 19.6, 32.6], 5.6, 2.2],
    ["steer", [198, 57, 36], [201, 15.6, 41], 4.4, 2.1],
    ["push", [185, 55, 27], [172, 17.4, 58.4], 3.4, 2.2],
  ], rear: [
    ["uwbfront", [-153, 50, 48.5], [-124, 18, 45.5], 5.4, 2.1, 0.1],
    ["uwbrear", [-157, 50, 48.5], [-176, 11, 41.5], 5.4, 2.1, 0.1],
    ["lwbfront", [-153, 50, 24], [-124, 13, 24], 5.4, 2.1],
    ["lwbrear", [-158, 50, 23.5], [-178, 10, 19], 5.4, 2.1],
    ["toe", [-166, 50, 34], [-178, 10, 31], 3.4, 1.8],
    ["push", [-152, 49, 27], [-138, 12, 45], 3, 2.1],
    ["shaft", [-155, 50, 36], [-155, 13, 36], 8.5, 5.2],
  ] },
};
// What only this car carries: the halo's flat visor, three aerials on the camera bar, the cooling ear on each side of the
// airbox.
SHAPE.extra = () => {
  const visor = SHAPE.ring.slice(4).map(([x, y, z]) => [x, y, z]);
  const parts = [];
  for (const side of [1, -1]) {
    parts.push({ kind: "tube", piece: "chassis", mat: "carbon", name: "sculpt.halovisor", points: visor.map(([x, y, z]) => [x + 1.6, side * y * 1.07, z + 1.3]), r: 1.3 });
    parts.push({ kind: "tube", piece: "chassis", mat: "carbon", name: "sculpt.halovisor", points: visor.map(([x, y, z]) => [x + 3.4, side * y * 1.13, z + 1.1]), r: 0.9 });
  }
  for (const [x, y] of [[0, 3.4], [-5, -1], [-1, -5.4]]) parts.push({ kind: "lathe", piece: "chassis", mat: "black", name: "sculpt.tcamfin", F: { o: [x, y, 110], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, profile: [[0, 1.1], [1.6, 0.7], [3.4, 0.45], [3.6, 0.05]] });
  for (const side of [1, -1]) parts.push({ kind: "box", piece: "chassis", mat: "black", name: "sculpt.tcamend", min: [-9.4, side > 0 ? 9 : -12.1, 106.7], max: [3.4, side > 0 ? 12.1 : -9, 110.5], r: 1.2 });
  parts.push(...both({ kind: "sweep", piece: "chassis", mat: "carbon", name: "sculpt.airboxearN", F: { o: [0, 0, 0], a: [1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] }, caps: ["carbon", "void"], stations: [[-41, 0.25], [-37, 0.8], [-31, 1], [-24, 1], [-21, 0.9]].map(([x, k]) => ({ s: x, poly: Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return [13.4 + 5.4 * k * Math.cos(a), 93.6 + 1.9 * k * Math.sin(a)]; }) })) }));
  // The strut widens into the ring under a pair of fillets, and the padding beside the driver's head fills the cockpit's sides.
  parts.push(haloFlare("carbon"), ...headPads(SHAPE.tub.zt(16) + 0.2));
  return parts;
};
export const { sculpt } = body2026(SHAPE);
