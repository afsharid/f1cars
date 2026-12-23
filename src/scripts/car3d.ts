// The 3D orbit view of a machine, built from the same part data as its drawing (dist-figures/<slug>.mesh.json).
// World units are 10 mm, z up; the whole model sits in one group turned so z is three.js's y.
import * as THREE from "three";
import { DecalGeometry } from "three/examples/jsm/geometries/DecalGeometry.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

type V3 = [number, number, number];
type Frame = { o: V3; a: V3; u: V3; v: V3 };
export type Part =
  | { kind: "loft"; piece: string; mat: string; name: string; F: Frame; A: [number, number][]; B: [number, number][]; s0: number; s1: number }
  | { kind: "box"; piece: string; mat: string; name: string; min: V3; max: V3; r: number }
  | { kind: "lathe"; piece: string; mat: string; name: string; F: Frame; profile: [number, number][]; bore?: number; wheel?: { spokes: number; forks?: undefined; nut: string; tip?: string; collar?: string; band?: [number, string][] } | { forks: number; nut: string; metal?: string; lip?: string; disc?: string; split?: [number, number]; deep?: number; broad?: number } }
  | { kind: "ball"; piece: string; mat: string; name: string; c: V3; r: number }
  | { kind: "tube"; piece: string; mat: string; mats: string[] | null; name: string; points: V3[]; r: number }
  | { kind: "shape"; piece: string; mat: string; name: string; F: Frame; outline: [number, number][]; holes?: [number, number][][]; s0: number; s1: number; bevel?: number }
  | { kind: "ring"; piece: string; mat: string; name: string; F: Frame; points: [number, number][]; segments?: number }
  | { kind: "gear"; piece: string; mat: string; name: string; F: Frame; s0: number; s1: number; r: number; teeth: number; depth?: number; bore?: number }
  | { kind: "torus"; piece: string; mat: string; name: string; F: Frame; s: number; R: number; r: number }
  | { kind: "studs"; piece: string; mat: string; name: string; list: [V3, V3][]; r: number; h: number; sides: number }
  | { kind: "boxes"; piece: string; mat: string; name: string; F: Frame; list: [number, number, number, number, number, number][] }
  | { kind: "helmet"; piece: string; mat: string; name: string; c: V3; r: number }
  | { kind: "sweep"; piece: string; mat: string; name: string; F: Frame; caps: [string | null, string | null]; interior?: string; paint?: string; stations: { s: number; poly: ([number, number] | [number, number, number])[]; shade?: number[]; paint?: number[] }[] };
export interface MeshData {
  parts: Part[];
  mats: Record<string, string>;
  pieces: Record<string, { move: V3 }>;
  groups: Record<string, string[]>;
  // Join small meshes of one material (cars of very many parts).
  merge?: boolean;
  // The glow of a chosen system; the default is a dark red, which turns black bodywork maroon.
  glow?: string;
  stagger: string[];
  spring: { stagger: number; stiffness: number; damping: number; substeps: number };
  car: Record<string, number>;
  scale3d?: Record<string, [number, number, number]>;
  // Staging for models that are not the whole car: no plinth, or an auto-fitted one, and the first view.
  stage?: { auto?: boolean; az?: number; el?: number; zoom?: number };
  // Optional: a Blender-made glTF scene of the model. Each mesh carries extras {piece, label?, mat}.
  gltf?: THREE.Object3D;
  // Logos as decals, after period photographs: a ray from `from` along `dir` (model units) finds the surface of
  // the part named `part`; the artwork is projected there, `width` wide, its top towards `up`; `both` repeats it
  // on the other side (y mirrored); `tint` repaints the artwork in one colour, as the car carried it.
  // `knockout` first clears the artwork's white, so the paint underneath shows through it (a white logo on red).
  // `at` sets the artwork's centre itself (a livery field or a tyre's ring, whose middle is not on the part), with
  // `depth` the reach of its projection; `px` its raster size; `facing` how squarely a surface must face it (0.15);
  // `mirror` turns the artwork round: on the `both` side of a pair (a painted field is a mirror image there, a name is
  // not), or a placement of its own;
  // `paint` marks painted-on artwork: it lies under the logos, as gloss or metallic paint, or matt on rubber.
  logos?: { url: string; part: string; from: [number, number, number]; dir: [number, number, number]; up?: [number, number, number]; width: number; both?: boolean; tint?: string; knockout?: boolean; at?: [number, number, number]; depth?: number; px?: number; facing?: number; mirror?: boolean; paint?: "gloss" | "satin" | "metal" | "matt" }[];
}
interface Text {
  labels?: Record<string, { name: string; does: string }>;
  rest: string;
  openEngine: string;
  drag: string;
  groups: Record<string, { name: string; say: string }>;
}

const v3 = (p: number[]) => new THREE.Vector3(p[0], p[1], p[2]);

// ---------- studio light ----------
// A dark studio with softboxes, rendered once into the environment map: a long overhead box, two tall side
// strips and a cool rim panel behind. Gloss paint picks up their crisp reflections, like a showroom photograph.
export function studioEnvironment() {
  const env = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(40, 16, 40), new THREE.MeshBasicMaterial({ color: "#3a3d43", side: THREE.BackSide }));
  room.position.y = 6;
  env.add(room);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: "#55575c" }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.9;
  env.add(floor);
  const panel = (w: number, h: number, intensity: number, tint: string, at: [number, number, number], look: [number, number, number]) => {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(intensity), side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
    mesh.position.set(...at);
    mesh.lookAt(...look);
    env.add(mesh);
  };
  panel(9, 3.2, 7, "#ffffff", [0, 9, 0], [0, 0, 0]); // overhead softbox
  panel(1.2, 7, 5, "#fff3e4", [-9, 3, 4], [0, 1, 0]); // warm strip, front left
  panel(1.2, 7, 4, "#f2f6ff", [9, 3, -4], [0, 1, 0]); // cool strip, back right
  panel(8, 2.2, 2.5, "#cfe0ff", [0, 3.5, -12], [0, 1, 0]); // rim panel behind
  panel(6, 1.4, 1.2, "#ffffff", [0, 1.2, 12], [0, 1, 0]); // low front fill
  // Two big diffuse side panels, so polished metal (exhausts, trumpets) has something bright to mirror.
  panel(14, 6, 1.6, "#f4f6fa", [-14, 3, -2], [0, 2, 0]);
  panel(14, 6, 1.4, "#fff8f0", [14, 3, 2], [0, 2, 0]);
  panel(16, 5, 1.0, "#ffffff", [2, 3, 16], [0, 2, 0]);
  return env;
}

// The same studio as an HDR equirectangular map, which the rasteriser reads through PMREM: a dim room, a large
// overhead softbox, tall side strips, a rim panel behind and a front fill.
export function studioEquirect() {
  const W = 1024;
  const H = 512;
  const data = new Float32Array(W * H * 4);
  const box = (u: number, v: number, u0: number, u1: number, v0: number, v1: number, soft = 0.012) => {
    const du = Math.min(u - u0, u1 - u) / soft;
    const dv = Math.min(v - v0, v1 - v) / soft;
    const f = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
    return f(du) * f(dv);
  };
  for (let j = 0; j < H; j++) {
    // Row 0 of a data texture is the bottom of the map (straight down), so v runs from 1 there to 0 straight up.
    const v = 1 - j / (H - 1);
    for (let i = 0; i < W; i++) {
      const u = i / (W - 1); // azimuth 0..1
      let r = 0.16, g = 0.165, b = 0.18; // room
      if (v > 0.5) (r = 0.09), (g = 0.09), (b = 0.095); // floor
      const add = (k: number, c: [number, number, number]) => ((r += k * c[0]), (g += k * c[1]), (b += k * c[2]));
      add(box(u, v, 0, 1, 0, 0.13, 0.03) * 3.8, [1, 1, 1]); // overhead softbox
      add(box(u, v, 0.2, 0.3, 0.2, 0.47) * 6, [1, 0.96, 0.9]); // warm strip
      add(box(u, v, 0.7, 0.8, 0.2, 0.47) * 5, [0.92, 0.96, 1]); // cool strip
      add(box(u, v, 0.45, 0.55, 0.3, 0.46) * 3, [0.85, 0.9, 1]); // rim panel behind
      add(box(u, v, 0.93, 1, 0.38, 0.5) * 2 + box(u, v, 0, 0.07, 0.38, 0.5) * 2, [1, 1, 1]); // front fill
      add(box(u, v, 0.02, 0.18, 0.28, 0.48) * 1.6 + box(u, v, 0.55, 0.68, 0.28, 0.48) * 1.4, [1, 1, 1]); // big side panels
      const k = (j * W + i) * 4;
      data[k] = r;
      data[k + 1] = g;
      data[k + 2] = b;
      data[k + 3] = 1;
    }
  }
  const texture = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.FloatType);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.LinearSRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

// ---------- materials ----------
export function makeMaterials(colors: Record<string, string>) {
  const out: Record<string, THREE.MeshPhysicalMaterial> = {};
  const physical = (name: string, options: THREE.MeshPhysicalMaterialParameters) => {
    out[name] = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, ...options });
    out[name].name = name;
  };
  const color = (name: string, fallback = "#808080") => new THREE.Color(colors[name] ?? fallback);
  const grain = grainTexture();
  physical("red", { color: new THREE.Color("#c00010"), roughness: 0.5, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, sheen: 0.2, sheenColor: new THREE.Color("#ff2030") });
  physical("red2", { color: new THREE.Color("#8c000a"), roughness: 0.5, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04 });
  // The R25's livery paints: lacquered like the Ferrari's red, in the colours the model gives.
  for (const name of ["blue", "yellow"]) physical(name, { color: color(name), roughness: 0.45, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04 });
  // The MP4-23's chrome silver (a metallic paint under lacquer) and its red-orange.
  physical("silver", { color: color("silver"), roughness: 0.22, metalness: 0.85, clearcoat: 1, clearcoatRoughness: 0.03 });
  physical("orange", { color: color("orange"), roughness: 0.45, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04 });
  // Livery paints of later cars: any colour the model names paint* is lacquered the same way, or, with `finish: "satin"`
  // among its colours, wears the half-matt wrap of the 2020s.
  const coat = colors.finish === "satin" ? { roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.42 } : { roughness: 0.45, clearcoat: 1, clearcoatRoughness: 0.04 };
  for (const name of Object.keys(colors).filter((key) => key.startsWith("paint"))) physical(name, { color: color(name), metalness: 0, ...coat });
  // Metallic livery paints (the 2012 McLaren's chrome silver): any colour the model names metal* is a lacquered metal, or a
  // half-matt one with `finish: "satin"` (the R26's Titanium).
  for (const name of Object.keys(colors).filter((key) => key.startsWith("metal"))) physical(name, { color: color(name), ...(colors.finish === "satin" ? { roughness: 0.4, metalness: 0.72, clearcoat: 0.3, clearcoatRoughness: 0.35 } : { roughness: 0.16, metalness: 0.9, clearcoat: 1, clearcoatRoughness: 0.03 }) });
  const carbon = carbonTexture();
  physical("carbon", { color: new THREE.Color("#3c4048"), map: carbon, bumpMap: carbon, bumpScale: 0.6, roughness: 0.38, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.12 });
  physical("carbon2", { color: new THREE.Color("#2e3238"), map: carbon, bumpMap: carbon, bumpScale: 0.5, roughness: 0.5, metalness: 0.1, clearcoat: 0.6, clearcoatRoughness: 0.25 });
  physical("rubber", { color: new THREE.Color("#151515"), roughness: 0.92, metalness: 0, sheen: 0.3, sheenRoughness: 0.8 });
  physical("rim", { color: new THREE.Color("#a7adb4"), roughness: 0.22, metalness: 0.85, clearcoat: 0.5, clearcoatRoughness: 0.1 });
  // A model can paint its wheels (the BGP 001's fluorescent rims): rimPaint replaces the bare metal.
  if (colors.rimPaint) physical("rim", { color: color("rimPaint"), roughness: 0.4, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05 });
  // Cast aluminium and magnesium: a fine sand-cast grain in the bump and roughness.
  physical("alu", { color: new THREE.Color("#d7dbe0"), roughness: 0.36, roughnessMap: grain, bumpMap: grain, bumpScale: 0.35, metalness: 1 });
  physical("mag", { color: new THREE.Color("#bcc1c7"), roughness: 0.48, roughnessMap: grain, bumpMap: grain, bumpScale: 0.45, metalness: 0.85 });
  physical("steel", { color: new THREE.Color("#a4abb3"), roughness: 0.28, metalness: 1 });
  physical("ti", { color: new THREE.Color("#9a9283"), roughness: 0.4, roughnessMap: grain, metalness: 1 });
  physical("polish", { color: new THREE.Color("#e3e6ea"), roughness: 0.1, metalness: 1 });
  physical("gold", { color: new THREE.Color("#d4a94e"), roughness: 0.26, metalness: 1 });
  physical("brake", { color: new THREE.Color("#2b2725"), roughness: 0.8, roughnessMap: grain, bumpMap: grain, bumpScale: 0.8, metalness: 0.1 });
  physical("helmet", { color: new THREE.Color("#f2f2f0"), roughness: 0.25, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04 });
  physical("visor", { color: new THREE.Color("#0b0d12"), roughness: 0.05, metalness: 0.6, clearcoat: 1, clearcoatRoughness: 0.02, iridescence: 0.6, iridescenceIOR: 1.5 });
  physical("black", { color: new THREE.Color("#1c1d20"), roughness: 0.55, metalness: 0.2 });
  physical("pad", { color: new THREE.Color("#202124"), roughness: 0.9, metalness: 0 });
  physical("plate", { color: new THREE.Color("#3d4249"), roughness: 0.45, metalness: 0.6 });
  physical("lamp", { color: new THREE.Color("#ff2a2a"), emissive: new THREE.Color("#ff1010"), emissiveIntensity: 1.6, roughness: 0.3 });
  physical("void", { color: new THREE.Color("#050506"), roughness: 0.9 });
  // Cockpit and controls.
  physical("suede", { color: new THREE.Color("#141416"), roughness: 0.95, sheen: 1, sheenRoughness: 0.6, sheenColor: new THREE.Color("#3a3a40") });
  physical("white", { color: new THREE.Color("#f4f4f2"), roughness: 0.4 });
  const screen = lcdTexture();
  physical("lcd", { color: new THREE.Color("#ffffff"), map: screen, emissive: new THREE.Color("#ffffff"), emissiveMap: screen, emissiveIntensity: 0.55, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.02 });
  physical("led_g", { color: new THREE.Color("#0f3"), emissive: new THREE.Color("#2bff6a"), emissiveIntensity: 1.4, roughness: 0.2 });
  physical("led_r", { color: new THREE.Color("#f22"), emissive: new THREE.Color("#ff2222"), emissiveIntensity: 1.4, roughness: 0.2 });
  physical("led_b", { color: new THREE.Color("#25f"), emissive: new THREE.Color("#3a6bff"), emissiveIntensity: 1.4, roughness: 0.2 });
  for (const [name, c] of Object.entries({ knob_red: "#c8141e", knob_yellow: "#f2b705", knob_white: "#ececec", knob_blue: "#1f5bd6", btn_red: "#d0101c", btn_yellow: "#f5c400", btn_white: "#f0f0f0", btn_green: "#1aa64a", btn_blue: "#1e58d8" }))
    physical(name, { color: new THREE.Color(c), roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.1 });
  physical("anod_red", { color: new THREE.Color("#b3121c"), roughness: 0.3, metalness: 0.85 });
  physical("anod_blue", { color: new THREE.Color("#1d3fb8"), roughness: 0.3, metalness: 0.85 });
  // Heat-reflective foil wrap (the crinkle is in the geometry).
  physical("foil", { color: new THREE.Color("#cfd3d8"), roughness: 0.3, roughnessMap: grain, metalness: 1 });
  physical("chrome", { color: new THREE.Color("#f2f4f7"), roughness: 0.05, metalness: 1 });
  physical("gear", { color: new THREE.Color("#8d949c"), roughness: 0.25, metalness: 1 });
  physical("green", { color: new THREE.Color("#1f8a5a"), roughness: 0.5, metalness: 0.2 });
  // Under the bodywork: calipers, cooler fins, hoses, looms, the fuel bladder; and a 2026 wheel's matt spokes.
  physical("rimband", { color: new THREE.Color("#ffffff"), vertexColors: true, roughness: 0.45, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.15 });
  physical("spoke", { color: new THREE.Color("#1b1c1f"), roughness: 0.62, metalness: 0.25, clearcoat: 0.25, clearcoatRoughness: 0.5 });
  physical("caliper", { color: new THREE.Color("#b7ab94"), roughness: 0.34, roughnessMap: grain, metalness: 0.95 });
  physical("anod_gold", { color: new THREE.Color("#c08a1e"), roughness: 0.3, metalness: 0.85 });
  physical("fins", { color: new THREE.Color("#7d848c"), roughness: 0.5, metalness: 0.9 });
  physical("hose", { color: new THREE.Color("#33363b"), roughness: 0.75, metalness: 0.2 });
  physical("loom", { color: new THREE.Color("#17181b"), roughness: 0.7, metalness: 0 });
  physical("tether", { color: new THREE.Color("#c9b071"), roughness: 0.85, metalness: 0 });
  physical("bladder", { color: new THREE.Color("#1d1f22"), roughness: 0.7, metalness: 0, sheen: 0.5, sheenRoughness: 0.6 });
  physical("strap", { color: new THREE.Color("#4a4e55"), roughness: 0.85, metalness: 0 });
  physical("lens", { color: new THREE.Color("#dfe6ea"), roughness: 0.12, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 });
  // Heat-tinted exhaust: blued and straw-coloured stainless.
  for (let i = 0; i < 6; i++) physical(`heat${i}`, { color: color(`heat${i}`), roughness: 0.3, metalness: 1, iridescence: 0.35, iridescenceIOR: 1.6 });
  return (name: string) => {
    if (!out[name]) physical(name, { color: color(name), roughness: 0.5, metalness: 0.3 });
    return out[name];
  };
}

// A period-style dash display: the gear in the middle, a rev bar, lap time and delta, readouts in the corners.
function lcdTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#0b1a14";
  g.fillRect(0, 0, 512, 256);
  g.fillStyle = "#123326";
  for (let i = 0; i < 40; i++) g.fillRect(20 + i * 12, 18, 9, 22);
  g.fillStyle = "#58ffb0";
  for (let i = 0; i < 31; i++) g.fillRect(20 + i * 12, 18, 9, 22);
  g.font = "bold 150px monospace";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("6", 256, 150);
  g.font = "bold 34px monospace";
  g.textAlign = "left";
  g.fillText("1:21.04", 24, 90);
  g.fillText("17840", 24, 215);
  g.textAlign = "right";
  g.fillText("-0.31", 488, 90);
  g.fillText("98 °C", 488, 215);
  // The box's face UVs run up the side, so turn the picture a quarter to read upright.
  const texture = new THREE.CanvasTexture(canvas);
  texture.center.set(0.5, 0.5);
  texture.rotation = Math.PI / 2;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// Fine grain for cast metal: smoothed noise, tiling.
function grainTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d")!;
  const image = g.createImageData(size, size);
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < size * size; i++) {
    const v = 150 + rand() * 70;
    image.data.set([v, v, v, 255], i * 4);
  }
  g.putImageData(image, 0, 0);
  g.filter = "blur(0.6px)";
  g.drawImage(canvas, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  return texture;
}

// Heat tint along an exhaust pipe: the colours from the port end to the collector, as a strip texture.
function heatStrip(colors: string[]) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 4;
  const g = canvas.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 256, 0);
  colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c));
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 4);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// A 2x2 twill weave as a small tiling texture.
function carbonTexture() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#6a6e75";
  g.fillRect(0, 0, size, size);
  const cell = size / 8;
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) {
      const on = (x + y) % 4 < 2;
      const grad = g.createLinearGradient(x * cell, y * cell, (x + (on ? 1 : 0)) * cell, (y + (on ? 0 : 1)) * cell);
      grad.addColorStop(0, on ? "#9aa0a8" : "#40444a");
      grad.addColorStop(1, on ? "#6c7178" : "#33363b");
      g.fillStyle = grad;
      g.fillRect(x * cell, y * cell, cell, cell);
    }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// ---------- geometry ----------
// Apply a frame's basis to a geometry; a mirrored basis (determinant < 0) reverses every triangle's winding,
// so the faces would turn inside out and light wrongly: put the winding back.
function applyBasis(geometry: THREE.BufferGeometry, basis: THREE.Matrix4) {
  geometry.applyMatrix4(basis);
  if (basis.determinant() < 0) {
    const index = geometry.getIndex();
    if (index) {
      const a = index.array as Uint16Array | Uint32Array;
      for (let i = 0; i < a.length; i += 3) [a[i + 1], a[i + 2]] = [a[i + 2], a[i + 1]];
      index.needsUpdate = true;
    } else
      for (const name of Object.keys(geometry.attributes)) {
        const attr = geometry.getAttribute(name) as THREE.BufferAttribute;
        const n = attr.itemSize;
        const arr = attr.array as Float32Array;
        for (let i = 0; i < attr.count; i += 3)
          for (let k = 0; k < n; k++) [arr[(i + 1) * n + k], arr[(i + 2) * n + k]] = [arr[(i + 2) * n + k], arr[(i + 1) * n + k]];
        attr.needsUpdate = true;
      }
  }
  return geometry;
}
// Round each corner of a convex section with a short arc, the same number of points on every section.
function rounded(poly: [number, number][], radius: number, steps = 4) {
  const n = poly.length;
  const out: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const p = poly[i];
    const a = poly[(i - 1 + n) % n];
    const b = poly[(i + 1) % n];
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]);
    const db = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const r = Math.min(radius, da * 0.42, db * 0.42);
    const pa: [number, number] = [p[0] + ((a[0] - p[0]) / da) * r, p[1] + ((a[1] - p[1]) / da) * r];
    const pb: [number, number] = [p[0] + ((b[0] - p[0]) / db) * r, p[1] + ((b[1] - p[1]) / db) * r];
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      // Quadratic Bézier from pa through the corner to pb.
      out.push([(1 - t) * (1 - t) * pa[0] + 2 * (1 - t) * t * p[0] + t * t * pb[0], (1 - t) * (1 - t) * pa[1] + 2 * (1 - t) * t * p[1] + t * t * pb[1]]);
    }
  }
  return out;
}

function loftGeometry(part: Extract<Part, { kind: "loft" }>) {
  const { F } = part;
  const span = Math.min(...[part.A, part.B].map((poly) => Math.min(...poly.map((p, i) => Math.hypot(p[0] - poly[(i + 1) % poly.length][0], p[1] - poly[(i + 1) % poly.length][1])))));
  // Big rounded corners only for bodywork; wings, endplates and fences keep crisp edges.
  const body = /tub|nose|scuttle|bulkhead|pod|airbox|cover/.test(part.name);
  const radius = Math.max(0.15, Math.min(body ? 9 : 2.5, span * (body ? 0.48 : 0.4)));
  const A = rounded(part.A, radius, body ? 8 : 4);
  const B = rounded(part.B, radius, body ? 8 : 4);
  const at = (s: number, [x, y]: [number, number]) => v3(F.o).addScaledVector(v3(F.a), s).addScaledVector(v3(F.u), x).addScaledVector(v3(F.v), y);
  const ra = A.map((p) => at(part.s0, p));
  const rb = B.map((p) => at(part.s1, p));
  const positions: number[] = [];
  const uvs: number[] = [];
  const push = (p: THREE.Vector3) => {
    positions.push(p.x, p.y, p.z);
    uvs.push((p.x + p.y) / 14, (p.z - p.y * 0.3) / 14);
  };
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => (push(a), push(b), push(c));
  const n = A.length;
  // Orient faces outward: the sections are CCW in (u, v); u × v decides which way the axis points.
  const flip = v3(F.u).cross(v3(F.v)).dot(v3(F.a)) * (part.s1 - part.s0) < 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    if (!flip) tri(ra[i], ra[j], rb[j]), tri(ra[i], rb[j], rb[i]);
    else tri(ra[i], rb[j], ra[j]), tri(ra[i], rb[i], rb[j]);
  }
  for (let i = 1; i < n - 1; i++) {
    if (!flip) tri(ra[0], ra[i + 1], ra[i]), tri(rb[0], rb[i], rb[i + 1]);
    else tri(ra[0], ra[i], ra[i + 1]), tri(rb[0], rb[i + 1], rb[i]);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  return toCreasedNormals(geometry, THREE.MathUtils.degToRad(body ? 62 : 38));
}

// A smooth swept surface through closed sections (all with the same point count), capped at both ends.
// Groups: 0 the sides (smooth normals), 1 the first cap, 2 the last cap (flat).
function sweepGeometry(part: Extract<Part, { kind: "sweep" }>) {
  const { F, stations } = part;
  const n = stations[0].poly.length;
  // A point may carry a third number, its own offset along the axis: a section that leans (a sidepod's swept mouth).
  const at = (s: number, [x, y, d = 0]: [number, number, number?]) => v3(F.o).addScaledVector(v3(F.a), s + d).addScaledVector(v3(F.u), x).addScaledVector(v3(F.v), y);
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const shaded = stations.some((st) => st.shade);
  // A second paint (a livery field) on the points that carry it, from part.paint.
  const paints: number[] = [];
  const painted = stations.some((st) => st.paint);
  const index: number[] = [];
  stations.forEach((st, k) => {
    let along = 0;
    st.poly.forEach((p, i) => {
      const q = at(st.s, p);
      positions.push(q.x, q.y, q.z);
      // Points inside a well (the cockpit) are darkened toward its carbon interior.
      const dark = 1 - 0.86 * (st.shade?.[i] ?? 0);
      colors.push(dark, dark, dark);
      paints.push(st.paint?.[i] ?? 0);
      if (i) along += Math.hypot(p[0] - st.poly[i - 1][0], p[1] - st.poly[i - 1][1]);
      uvs.push(st.s / 12, along / 12);
    });
    void k;
  });
  // Wind outward: compare the first section's orientation with the sweep direction.
  let area = 0;
  const p0 = stations[0].poly;
  for (let i = 0; i < n; i++) area += p0[i][0] * p0[(i + 1) % n][1] - p0[(i + 1) % n][0] * p0[i][1];
  const handed = v3(F.u).cross(v3(F.v)).dot(v3(F.a));
  const flip = area * handed * (stations[stations.length - 1].s - stations[0].s) < 0;
  for (let k = 0; k < stations.length - 1; k++)
    for (let i = 0; i < n; i++) {
      const a = k * n + i;
      const b = k * n + ((i + 1) % n);
      const c = (k + 1) * n + ((i + 1) % n);
      const d = (k + 1) * n + i;
      if (!flip) index.push(a, b, c, a, c, d);
      else index.push(a, c, b, a, d, c);
    }
  const sideCount = index.length;
  // Caps: their own vertices so they stay flat-shaded.
  const capStart = positions.length / 3;
  const cap = (k: number, reverse: boolean) => {
    const base = positions.length / 3;
    const st = stations[k];
    let cx = 0;
    let cy = 0;
    st.poly.forEach(([x, y]) => ((cx += x / n), (cy += y / n)));
    const c = at(st.s, [cx, cy, st.poly.reduce((sum, p) => sum + ((p as number[])[2] ?? 0) / n, 0)]);
    positions.push(c.x, c.y, c.z);
    uvs.push(0, 0);
    colors.push(1, 1, 1);
    st.poly.forEach((p) => {
      const q = at(st.s, p);
      positions.push(q.x, q.y, q.z);
      uvs.push(p[0] / 12, p[1] / 12);
      colors.push(1, 1, 1);
    });
    for (let i = 0; i < n; i++) {
      const a = base + 1 + i;
      const b = base + 1 + ((i + 1) % n);
      if (reverse) index.push(base, a, b);
      else index.push(base, b, a);
    }
  };
  void capStart;
  // An end capped "open" stays open: a skin that meets another part there.
  if (part.caps[0] !== "open") cap(0, flip);
  const firstCap = index.length - sideCount;
  if (part.caps[1] !== "open") cap(stations.length - 1, !flip);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  if (shaded) geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  if (painted) geometry.setAttribute("paint", new THREE.Float32BufferAttribute([...paints, ...new Array(positions.length / 3 - paints.length).fill(0)], 1));
  geometry.setIndex(index);
  geometry.addGroup(0, sideCount, 0);
  geometry.addGroup(sideCount, firstCap, 1);
  geometry.addGroup(sideCount + firstCap, index.length - sideCount - firstCap, 2);
  geometry.computeVertexNormals();
  return geometry;
}

function frameMatrix(F: Frame) {
  const u = v3(F.u).normalize();
  const a = v3(F.a).normalize();
  const w = new THREE.Vector3().crossVectors(u, a);
  return new THREE.Matrix4().makeBasis(u, a, w).setPosition(v3(F.o));
}

function latheGeometry(part: Extract<Part, { kind: "lathe" }>) {
  const prof = part.profile;
  const points = [new THREE.Vector2(0, prof[0][0]), ...prof.map(([s, r]) => new THREE.Vector2(Math.max(0.001, r), s)), new THREE.Vector2(0, prof[prof.length - 1][0])];
  const radius = Math.max(...prof.map((p) => p[1]));
  const geometry = new THREE.LatheGeometry(points, radius > 10 ? 72 : radius > 3 ? 40 : 20);
  // LatheGeometry runs along +y and winds for a profile read bottom to top; flip it when s falls.
  geometry.applyMatrix4(frameMatrix(part.F));
  return toCreasedNormals(geometry, THREE.MathUtils.degToRad(40));
}

function tubeGeometry(part: Extract<Part, { kind: "tube" }>) {
  const curve = new THREE.CatmullRomCurve3(part.points.map(v3), false, "centripetal");
  return new THREE.TubeGeometry(curve, Math.max(8, part.points.length * 3), part.r, 14, false);
}

// One part as a mesh, in world units (z up). `matFor(piece, name)` supplies its material.
export function buildPart(part: Part, matFor: (piece: string, name: string) => THREE.Material): THREE.Object3D {
  const label = (part as { label?: string }).label;
  const finish = (o: THREE.Object3D) => {
    o.traverse((c) => {
      c.castShadow = true;
      c.receiveShadow = true;
      c.userData.piece = part.piece;
      c.userData.part ??= part.name;
      // A labelled control gets its own material, so it can light up alone when pointed at.
      if (label) {
        c.userData.label = label;
        const mesh = c as THREE.Mesh;
        if (mesh.material) mesh.material = Array.isArray(mesh.material) ? mesh.material.map((m) => m.clone()) : mesh.material.clone();
      }
    });
    return o;
  };
  if (part.kind === "lathe" && part.wheel?.forks) return finish(forkedWheel(part, matFor));
  if (part.kind === "lathe" && part.wheel) return finish(dishedWheel(part, matFor));
  if (part.kind === "lathe" && part.name.endsWith(".rim")) return finish(wheelFace(part, matFor));
  if (part.kind === "lathe" && part.name.endsWith(".tyre")) {
    const group = new THREE.Group();
    // In 3D the tyre is a ring round a 13 in rim barrel, so the dished wheel face shows inside it.
    const prof = part.profile;
    const rim = part.bore ?? 17;
    const ring = [new THREE.Vector2(rim, prof[0][0]), ...prof.map(([s, r]) => new THREE.Vector2(r, s)), new THREE.Vector2(rim, prof[prof.length - 1][0]), new THREE.Vector2(rim, prof[0][0])];
    const tyre = new THREE.LatheGeometry(ring, 96);
    tyre.applyMatrix4(frameMatrix(part.F));
    group.add(new THREE.Mesh(toCreasedNormals(tyre, THREE.MathUtils.degToRad(40)), matFor(part.piece, part.mat)));
    // Slick tyres (from 2009) have no grooves.
    if ((part as { slick?: boolean }).slick) return finish(group);
    // Four circumferential grooves, as on the 2004 grooved tyres.
    const w = part.profile[part.profile.length - 1][0];
    const rMax = Math.max(...part.profile.map((p) => p[1]));
    for (const f of [0.2, 0.4, 0.6, 0.8]) {
      const groove = new THREE.Mesh(new THREE.TorusGeometry(rMax - 0.05, 0.32, 6, 96), matFor(part.piece, "black"));
      groove.applyMatrix4(new THREE.Matrix4().makeBasis(v3(part.F.u).normalize(), v3(part.F.v).normalize(), v3(part.F.a).normalize()));
      groove.position.copy(v3(part.F.o).addScaledVector(v3(part.F.a), 8 + (w - 16) * f));
      group.add(groove);
    }
    return finish(group);
  }
  if (part.kind === "shape") {
    // Any 2D outline (u, v in the frame), with holes, extruded from s0 to s1 along the frame's axis, bevelled.
    const shape = new THREE.Shape(part.outline.map(([u, v]) => new THREE.Vector2(u, v)));
    for (const hole of part.holes ?? []) shape.holes.push(new THREE.Path(hole.map(([u, v]) => new THREE.Vector2(u, v))));
    const depth = part.s1 - part.s0;
    const bevel = Math.min(part.bevel ?? 0, Math.abs(depth) * 0.45);
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: Math.abs(depth) - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 24 });
    geometry.translate(0, 0, bevel);
    const basis = new THREE.Matrix4().makeBasis(v3(part.F.u).normalize(), v3(part.F.v).normalize(), v3(part.F.a).normalize().multiplyScalar(Math.sign(depth) || 1));
    applyBasis(geometry, basis);
    geometry.translate(...(v3(part.F.o).addScaledVector(v3(part.F.a), part.s0).toArray() as [number, number, number]));
    return finish(new THREE.Mesh(toCreasedNormals(geometry, THREE.MathUtils.degToRad(35)), matFor(part.piece, part.mat)));
  }
  if (part.kind === "ring") {
    // A lathe through the given (r, s) points as they are: grips, caps, bells, open or closed.
    const geometry = new THREE.LatheGeometry(part.points.map(([r, s]) => new THREE.Vector2(Math.max(0.001, r), s)), part.segments ?? 48);
    geometry.applyMatrix4(frameMatrix(part.F));
    return finish(new THREE.Mesh(toCreasedNormals(geometry, THREE.MathUtils.degToRad(40)), matFor(part.piece, part.mat)));
  }
  if (part.kind === "gear") {
    // A spur gear: an involute-ish tooth outline round the pitch circle, a bore, extruded to its face width.
    const depth = part.depth ?? Math.max(0.25, part.r * 0.09);
    const outline: THREE.Vector2[] = [];
    for (let i = 0; i < part.teeth; i++) {
      const a0 = (i / part.teeth) * Math.PI * 2;
      const step = (Math.PI * 2) / part.teeth;
      for (const [f, rr] of [[0, part.r - depth], [0.18, part.r - depth], [0.3, part.r + depth * 0.55], [0.5, part.r + depth * 0.6], [0.62, part.r + depth * 0.55], [0.74, part.r - depth], [1, part.r - depth]] as [number, number][])
        outline.push(new THREE.Vector2(rr * Math.cos(a0 + f * step), rr * Math.sin(a0 + f * step)));
    }
    const shape = new THREE.Shape(outline);
    const bore = part.bore ?? part.r * 0.3;
    shape.holes.push(new THREE.Path(Array.from({ length: 24 }, (_, i) => new THREE.Vector2(bore * Math.cos((i / 24) * Math.PI * 2), bore * Math.sin((i / 24) * Math.PI * 2)))));
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: part.s1 - part.s0, bevelEnabled: false, curveSegments: 4 });
    applyBasis(geometry, new THREE.Matrix4().makeBasis(v3(part.F.u).normalize(), v3(part.F.v).normalize(), v3(part.F.a).normalize()));
    geometry.translate(...(v3(part.F.o).addScaledVector(v3(part.F.a), part.s0).toArray() as [number, number, number]));
    return finish(new THREE.Mesh(toCreasedNormals(geometry, THREE.MathUtils.degToRad(30)), matFor(part.piece, part.mat)));
  }
  if (part.kind === "torus") {
    const torus = new THREE.Mesh(new THREE.TorusGeometry(part.R, part.r, 12, 64), matFor(part.piece, part.mat));
    torus.applyMatrix4(new THREE.Matrix4().makeBasis(v3(part.F.u).normalize(), v3(part.F.v).normalize(), v3(part.F.a).normalize()));
    torus.position.copy(v3(part.F.o).addScaledVector(v3(part.F.a), part.s));
    return finish(torus);
  }
  if (part.kind === "studs") {
    // Many short cylinders (bolts, holes, pegs) as one mesh: each stands on its centre along its axis.
    const all = part.list.map(([c, a]) => {
      const one = new THREE.CylinderGeometry(part.r, part.r, part.h, part.sides).toNonIndexed();
      one.translate(0, part.h / 2, 0);
      one.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v3(a).normalize()));
      return one.translate(c[0], c[1], c[2]);
    });
    return finish(new THREE.Mesh(toCreasedNormals(mergeGeometries(all)!, THREE.MathUtils.degToRad(40)), matFor(part.piece, part.mat)));
  }
  if (part.kind === "boxes") {
    // Many small boxes in one frame (fins, tubes, clips) as one mesh.
    const all = part.list.map(([u0, v0, s0, u1, v1, s1]) => new THREE.BoxGeometry(u1 - u0, v1 - v0, s1 - s0).translate((u0 + u1) / 2, (v0 + v1) / 2, (s0 + s1) / 2));
    const geometry = mergeGeometries(all)!;
    applyBasis(geometry, new THREE.Matrix4().makeBasis(v3(part.F.u).normalize(), v3(part.F.v).normalize(), v3(part.F.a).normalize()));
    geometry.translate(part.F.o[0], part.F.o[1], part.F.o[2]);
    return finish(new THREE.Mesh(geometry, matFor(part.piece, part.mat)));
  }
  if (part.kind === "helmet") {
    // Generic helmet: shell, a red band round it, a dark visor facing forward (+x).
    const group = new THREE.Group();
    const shell = new THREE.Mesh(new THREE.SphereGeometry(part.r, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.62), matFor(part.piece, "helmet"));
    shell.rotation.x = Math.PI / 2;
    shell.scale.set(1, 1.12, 1);
    const band = new THREE.Mesh(new THREE.TorusGeometry(part.r * 0.97, part.r * 0.07, 10, 64), matFor(part.piece, "red"));
    band.position.z = -part.r * 0.05;
    // Sphere angles: phi = pi faces +x (forward); theta from the crown down.
    const visor = new THREE.Mesh(new THREE.SphereGeometry(part.r * 1.015, 32, 16, Math.PI - 0.62, 1.24, Math.PI * 0.36, Math.PI * 0.17), matFor(part.piece, "visor"));
    visor.rotation.x = Math.PI / 2;
    visor.scale.set(1, 1.12, 1);
    group.add(shell, band, visor);
    group.position.copy(v3(part.c));
    return finish(group);
  }
  if (part.kind === "tube" && /\.(leg|pushrod|trackrod)$/.test(part.name)) {
    // Suspension members are streamlined carbon blades on the real car: an ellipse about 4.5 cm by 1.2 cm,
    // its long axis lying flat across the airflow.
    const a = v3(part.points[0]);
    const b = v3(part.points[part.points.length - 1]);
    const d = new THREE.Vector3().subVectors(b, a);
    const length = d.length();
    d.normalize();
    let flat = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 0, 1));
    if (flat.lengthSq() < 1e-6) flat = new THREE.Vector3(1, 0, 0);
    flat.normalize();
    const thin = new THREE.Vector3().crossVectors(flat, d).normalize();
    const blade = new THREE.CylinderGeometry(1, 1, length, 20, 1, false);
    blade.scale(part.name.endsWith(".leg") ? 2.3 : 1.4, 1, part.name.endsWith(".leg") ? 0.6 : 0.7);
    const mesh = new THREE.Mesh(blade, matFor(part.piece, part.name.endsWith(".leg") ? "carbon" : part.mat));
    mesh.applyMatrix4(new THREE.Matrix4().makeBasis(flat, d, thin));
    mesh.position.copy(a).addScaledVector(d, length / 2);
    return finish(mesh);
  }
  if (part.kind === "ball" && /(balljoint|innerball|pushball|rockerball|trackball|rackball)$/.test(part.name)) {
    // Spherical bearings, smaller and darker than the drawing's legible balls.
    const ball = new THREE.Mesh(new THREE.SphereGeometry(part.r * 0.7, 16, 12), matFor(part.piece, "ti"));
    ball.position.copy(v3(part.c));
    return finish(ball);
  }
  if (part.kind === "tube" && part.mats) {
    const base = matFor(part.piece, part.mats[3]) as THREE.MeshPhysicalMaterial;
    const tinted = base.clone();
    tinted.color.set("#ffffff");
    tinted.map = heatStrip(part.mats.map((name) => `#${(matFor(part.piece, name) as THREE.MeshPhysicalMaterial).color.getHexString()}`));
    return finish(new THREE.Mesh(tubeGeometry(part), tinted));
  }
  if (part.kind === "box" && part.name.endsWith(".mirror")) {
    // Mirrors: a rounded pod fitted to the drawing's box.
    const size = [0, 1, 2].map((i) => part.max[i] - part.min[i]);
    const pod = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 16), matFor(part.piece, part.mat));
    pod.scale.set(size[0] * 0.7, size[1] * 1.15, size[2] * 0.85);
    pod.position.set((part.min[0] + part.max[0]) / 2, (part.min[1] + part.max[1]) / 2, (part.min[2] + part.max[2]) / 2);
    return finish(pod);
  }
  let mesh: THREE.Mesh;
  if (part.kind === "sweep") {
    const caps = part.caps.map((c) => matFor(part.piece, !c || c === "open" ? part.mat : c));
    const geometry = sweepGeometry(part);
    // One mesh per material (sides, first cap, last cap); a well (the cockpit) and a livery field each become
    // their own mesh too.
    const group = new THREE.Group();
    const all = geometry.getIndex()!.array;
    const shade = geometry.getAttribute("color");
    const paint = geometry.getAttribute("paint");
    geometry.deleteAttribute("color");
    geometry.deleteAttribute("paint");
    const add = (indices: number[], material: THREE.Material) => {
      if (!indices.length) return;
      const piece = new THREE.BufferGeometry();
      for (const name of Object.keys(geometry.attributes)) piece.setAttribute(name, geometry.getAttribute(name));
      piece.setIndex(indices);
      group.add(new THREE.Mesh(piece, material));
    };
    [matFor(part.piece, part.mat), caps[0], caps[1]].forEach((material, k) => {
      const g = geometry.groups[k];
      if (!g || !g.count) return;
      const tris = Array.from(all.slice(g.start, g.start + g.count));
      if (k === 0 && (shade || paint)) {
        const outside: number[] = [];
        const inside: number[] = [];
        const livery: number[] = [];
        // The sides come as quads (two triangles each): sort whole quads, so a field that starts between two
        // stations ends in a straight edge rather than in triangle teeth.
        const avg = (a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, i: number) => {
          const quad = new Set(tris.slice(i, i + 6));
          let sum = 0;
          for (const v of quad) sum += a.getX(v);
          return sum / quad.size;
        };
        for (let i = 0; i < tris.length; i += 6) {
          const to = shade && avg(shade, i) < 0.6 ? inside : paint && part.paint && avg(paint, i) > 0.5 ? livery : outside;
          to.push(...tris.slice(i, i + 6));
        }
        add(outside, material);
        add(inside, matFor(part.piece, part.interior ?? "carbon2"));
        if (part.paint) add(livery, matFor(part.piece, part.paint));
      } else add(tris, material);
    });
    return finish(group);
  } else {
    let geometry: THREE.BufferGeometry;
    let position: THREE.Vector3 | null = null;
    if (part.kind === "loft") geometry = loftGeometry(part);
    else if (part.kind === "lathe") geometry = latheGeometry(part);
    else if (part.kind === "tube") geometry = tubeGeometry(part);
    else if (part.kind === "ball") {
      geometry = new THREE.SphereGeometry(part.r, 20, 14);
      position = v3(part.c);
    } else {
      const size = [0, 1, 2].map((i) => part.max[i] - part.min[i]);
      const r = Math.max(0.05, Math.min(part.r || 0.4, ...size.map((d) => d / 2 - 0.01)));
      geometry = new RoundedBoxGeometry(size[0], size[1], size[2], 2, r);
      position = new THREE.Vector3((part.min[0] + part.max[0]) / 2, (part.min[1] + part.max[1]) / 2, (part.min[2] + part.max[2]) / 2);
    }
    mesh = new THREE.Mesh(geometry, matFor(part.piece, part.kind === "tube" && part.mats ? part.mats[3] : part.mat));
    if (position) mesh.position.copy(position);
  }
  return finish(mesh);
}

// A 13 in magnesium wheel after photographs of the 2000s' cars: a bare lip stepping down to the well, forked spokes set
// back from the rim's edge, and the brake's dark drum showing between them.
function forkedWheel(part: Extract<Part, { kind: "lathe" }>, matFor: (piece: string, name: string) => THREE.Material) {
  const { forks, nut, metal = "rim", lip = "polish", disc, split = [0.4, 1], deep = 0, broad = 1 } = part.wheel as { forks: number; nut: string; metal?: string; lip?: string; disc?: string; split?: [number, number]; deep?: number; broad?: number };
  const group = new THREE.Group();
  const [s0, r] = part.profile[0];
  const edge = part.profile[part.profile.length - 1][0];
  const out = Math.sign(edge - s0) || 1;
  // deep: how much further in than the lip the spokes and the hub stand (a rear wheel's dish); broad: their width.
  let face = edge;
  const m = frameMatrix(part.F);
  const lathe = (points: [number, number][], mat: string, crease = 30) => {
    const g = new THREE.LatheGeometry(points.map(([a, s]) => new THREE.Vector2(a, face + s * out)), 96);
    g.applyMatrix4(m);
    group.add(new THREE.Mesh(toCreasedNormals(g, THREE.MathUtils.degToRad(crease)), matFor(part.piece, mat)));
    return group.children[group.children.length - 1];
  };
  // Lip: a rolled edge, a flat, and the step down into the well.
  lathe([[r - 0.5, 0.2], [r + 0.5, 0.5], [r + 0.9, 0.9], [r + 0.5, 1.25], [r - 0.1, 1.1], [r - 0.6, 0.5], [r - 1.0, 0.3], [r - 1.2, -0.8], [r - 1.5, -1.2]], lip, 40);
  lathe([[r - 1.5, -1.2], [r - 2.1, -1.4], [r - 2.3 - deep * 0.06, -5.4 - deep], [r - 3 - deep * 0.06, -6 - deep]], metal);
  face = edge - deep * out;
  lathe([[r - 1.6, -9], [0.05, -9]], "black");
  // Forked spokes: a stem from the hub that parts in two on its way to the well (split: how far out, how wide apart).
  const hub = 4;
  const end = r - 2 - deep * 0.06;
  const fork = hub + (end - hub) * split[0];
  const place = new THREE.Matrix4().copy(m);
  const bar = (a0: number, r0: number, a1: number, r1: number, w: number) => {
    const p = new THREE.Vector2(Math.cos(a0) * r0, Math.sin(a0) * r0);
    const q = new THREE.Vector2(Math.cos(a1) * r1, Math.sin(a1) * r1);
    const l = p.distanceTo(q);
    const g = new RoundedBoxGeometry(l + 0.6, w, 1.5, 2, 0.28);
    g.applyMatrix4(new THREE.Matrix4().makeTranslation((p.x + q.x) / 2, (p.y + q.y) / 2, face - 3.6 * out).multiply(new THREE.Matrix4().makeRotationZ(Math.atan2(q.y - p.y, q.x - p.x))));
    // The lathe's frame turns about its y axis: x and y of the wheel's plane go to its x and z.
    g.applyMatrix4(new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1));
    if (g.index) g.setIndex([...g.index.array].reverse());
    g.applyMatrix4(place);
    g.computeVertexNormals();
    group.add(new THREE.Mesh(g, matFor(part.piece, metal)));
  };
  for (let i = 0; i < forks; i++) {
    const a = (i / forks) * Math.PI * 2;
    const d = (Math.PI / forks / 2.1) * split[1];
    bar(a, hub - 0.6, a, fork, (split[0] > 0.6 ? 1.35 : 1.15) * broad);
    bar(a, fork, a - d, end, 0.8 * broad);
    bar(a, fork, a + d, end, 0.8 * broad);
  }
  lathe([[hub, -4.4], [hub, -2.9], [hub - 0.5, -2.5], [3, -2.4], [2.9, -3.2], [2.2, -3.3]], metal);
  // The painted disc some 2009 cars wore over the spokes, open round the nut; its own name lets a decal find it alone.
  if (disc) lathe([[r - 2.4, -2.6], [r - 2.5, -1.9], [5.1, -1.9], [4.7, -2.2], [4.7, -3]], disc).userData.part = `${part.name}.disc`;
  lathe([[2.3, -3.6], [2.3, -1.4], [1.9, -1.1], [1.2, -1.1], [1.1, -2.2], [0.05, -2.2]], nut, 25);
  return group;
}

// A BBS-style wheel face where the drawing has a flat rim disc: a dished face, ten spokes and a polished lip.
function wheelFace(part: Extract<Part, { kind: "lathe" }>, matFor: (piece: string, name: string) => THREE.Material) {
  const group = new THREE.Group();
  const [s0, r] = part.profile[0];
  const s1 = part.profile[part.profile.length - 1][0];
  const out = Math.sign(s1 - s0) || 1;
  const face = s1;
  const dish = new THREE.LatheGeometry(
    [
      [r, face],
      [r - 0.6, face - 0.35 * out],
      [r - 1.6, face - 1.5 * out],
      [5.2, face - 2.4 * out],
      [0.01, face - 2.4 * out],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    72,
  );
  dish.applyMatrix4(frameMatrix(part.F));
  group.add(new THREE.Mesh(toCreasedNormals(dish, THREE.MathUtils.degToRad(30)), matFor(part.piece, "rim")));
  const basis = new THREE.Matrix4().makeBasis(v3(part.F.u).normalize(), v3(part.F.v).normalize(), v3(part.F.a).normalize());
  const centre = (s: number) => v3(part.F.o).addScaledVector(v3(part.F.a), s);
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2;
    const spoke = new THREE.Mesh(new RoundedBoxGeometry(r - 6.2, 1.5, 1.1, 2, 0.3), matFor(part.piece, "rim"));
    const local = new THREE.Matrix4().makeRotationZ(angle).multiply(new THREE.Matrix4().makeTranslation((r - 6.2) / 2 + 5, 0, 0));
    spoke.applyMatrix4(new THREE.Matrix4().copy(basis).multiply(local));
    spoke.position.add(centre(face - 1.0 * out));
    group.add(spoke);
  }
  const lip = new THREE.Mesh(new THREE.TorusGeometry(r - 0.3, 0.32, 8, 96), matFor(part.piece, "polish"));
  lip.applyMatrix4(basis);
  lip.position.copy(centre(face - 0.1 * out));
  group.add(lip);
  return group;
}

// A 2026 wheel after photographs of the car: a carbon ring closes the outer face down to the spokes' roots, dished
// inward; the spokes stand back inside it, flared at both ends, in front of the dark brake drum, round a deep-ribbed
// centre-lock nut in its anodised colour. `band` paints the ring round the spokes in colours that run into one another
// ([degrees from the front, anticlockwise seen from outside on the left; colour]), `collar` the ring round the nut.
function dishedWheel(part: Extract<Part, { kind: "lathe" }>, matFor: (piece: string, name: string) => THREE.Material) {
  const group = new THREE.Group();
  const { spokes, nut, tip, collar, band } = part.wheel as { spokes: number; nut: string; tip?: string; collar?: string; band?: [number, string][] };
  const face = part.profile[part.profile.length - 1][0];
  const R = part.profile[0][1];
  const frame = frameMatrix(part.F);
  const turn = (points: [number, number][], name: string, crease = 35, steps = 96) => {
    const geometry = new THREE.LatheGeometry(points.map(([r, s]) => new THREE.Vector2(r, face + s)), steps);
    geometry.applyMatrix4(frame);
    group.add(new THREE.Mesh(toCreasedNormals(geometry, THREE.MathUtils.degToRad(crease)), matFor(part.piece, name)));
  };
  turn([[R - 0.2, -2.5], [R, -0.5], [R - 0.7, 0], [R - 1.6, -0.2], [R - 2, -1], [R - 3.4, -1.2]], "spoke");
  turn([[R - 3.4, -1.2], [R - 3.9, -0.6], [R - 4.6, -0.5], [R - 5.8, -1.1], [R - 7, -2.2], [R - 7.6, -3.2], [R - 7.8, -4.2]], "carbon");
  if (band) {
    const steps = 144;
    const ring = new THREE.LatheGeometry([[R - 4.2, -0.35], [R - 4.6, -0.3], [R - 5.8, -0.9], [R - 7, -2], [R - 7.9, -3], [R - 8.8, -4.4]].map(([r, s]) => new THREE.Vector2(r, face + s)), steps);
    ring.applyMatrix4(frame);
    const pos = ring.getAttribute("position");
    const colors = new Float32Array(pos.count * 3);
    const stops = band.map(([deg, hex]) => [deg, new THREE.Color(hex)] as const);
    for (let i = 0; i < pos.count; i++) {
      // The same way round on both sides of the car, as seen from outside it.
      const deg = ((Math.atan2(pos.getZ(i) - part.F.o[2], pos.getX(i) - part.F.o[0]) * 180) / Math.PI + 360) % 360;
      let k = stops.length - 1;
      while (k > 0 && stops[k][0] > deg) k--;
      const [d0, c0] = stops[k];
      const [d1, c1] = k + 1 < stops.length ? stops[k + 1] : ([stops[0][0] + 360, stops[0][1]] as const);
      const c = c0.clone().lerp(c1, (deg - d0) / (d1 - d0));
      colors.set([c.r, c.g, c.b], i * 3);
    }
    ring.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    group.add(new THREE.Mesh(ring, matFor(part.piece, "rimband")));
  }
  if (collar) turn([[7.6, -4.9], [7.4, -4.4], [6.4, -4.3], [6.2, -4.8]], collar);
  turn([[R - 7.8, -4.2], [R - 7.8, -10]], "pad");
  turn([[R - 7.8, -9.6], [6, -8.6], [0.01, -8.6]], "void");
  const basis = new THREE.Matrix4().makeBasis(v3(part.F.u).normalize(), v3(part.F.v).normalize(), v3(part.F.a).normalize());
  const rOut = R - 7.1;
  // One spoke along +x: a broad flat blade, widest where it meets the hub and the ring.
  const half = (r: number) => 1.75 + 0.8 * Math.max(0, (8 - r) / 4) ** 2 + 1.5 * Math.max(0, (r - 11) / (rOut - 11)) ** 2;
  const rs = Array.from({ length: 15 }, (_, i) => 4 + ((rOut - 4) * i) / 14);
  const shape = new THREE.Shape([...rs.map((r) => new THREE.Vector2(r, -half(r))), ...rs.map((r) => new THREE.Vector2(r, half(r))).reverse()]);
  for (let i = 0; i < spokes; i++) {
    const spoke = new THREE.ExtrudeGeometry(shape, { depth: 0.8, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.35, bevelSegments: 3 });
    const pos = spoke.getAttribute("position");
    // The spokes lean: their outer ends stand nearer the face than the hub.
    for (let j = 0; j < pos.count; j++) pos.setZ(j, pos.getZ(j) + face - 6.6 + 0.16 * (Math.hypot(pos.getX(j), pos.getY(j)) - 4));
    spoke.applyMatrix4(new THREE.Matrix4().makeRotationZ(((i + 0.25) / spokes) * Math.PI * 2));
    applyBasis(spoke, basis);
    spoke.translate(part.F.o[0], part.F.o[1], part.F.o[2]);
    group.add(new THREE.Mesh(toCreasedNormals(spoke, THREE.MathUtils.degToRad(40)), matFor(part.piece, "spoke")));
  }
  turn([[5.6, -7], [5.3, -4.9], [4.5, -4.6]], "spoke");
  // The nut: a ribbed crown and its safety pin.
  const crown = new THREE.Shape(Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2; const r = i % 4 < 2 ? 4.1 : 3.5; return new THREE.Vector2(r * Math.cos(a), r * Math.sin(a)); }));
  const ribbed = new THREE.ExtrudeGeometry(crown, { depth: 2, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.3, bevelSegments: 2 });
  ribbed.translate(0, 0, face - 5.4);
  applyBasis(ribbed, basis);
  ribbed.translate(part.F.o[0], part.F.o[1], part.F.o[2]);
  group.add(new THREE.Mesh(toCreasedNormals(ribbed, THREE.MathUtils.degToRad(35)), matFor(part.piece, nut)));
  turn([[2.5, -3.2], [2.3, -2.2], [1.6, -1.9], [1.5, -1.7]], "black", 35, 32);
  turn([[1.4, -2], [1.3, -1.3], [0.7, -1], [0.01, -1]], tip ?? "black", 60, 24);
  return group;
}

// Fewer draw calls for a car of many small parts: within an assembly, the meshes of one material and one label become
// one mesh. Parts that carry a decal stay whole (the decal is cut on that part alone).
function mergeMeshes(pieces: Record<string, THREE.Group>, keep: Set<string>) {
  for (const group of Object.values(pieces)) {
    group.updateMatrixWorld(true);
    const sets = new Map<string, THREE.Mesh[]>();
    group.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || Array.isArray(mesh.material) || keep.has(mesh.userData.part) || mesh.geometry.attributes.color || !mesh.geometry.attributes.uv) return;
      const key = `${mesh.material.name}|${mesh.userData.label ?? ""}`;
      (sets.get(key) ?? sets.set(key, []).get(key)!).push(mesh);
    });
    for (const meshes of sets.values()) {
      if (meshes.length < 2) continue;
      const geometries = meshes.map((mesh) => {
        const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
        for (const name of Object.keys(geometry.attributes)) if (!["position", "normal", "uv"].includes(name)) geometry.deleteAttribute(name);
        applyBasis(geometry, mesh.matrixWorld);
        return geometry;
      });
      const one = new THREE.Mesh(mergeGeometries(geometries)!, meshes[0].material);
      one.castShadow = one.receiveShadow = true;
      one.userData = { ...meshes[0].userData };
      for (const mesh of meshes) (mesh.removeFromParent(), mesh.geometry.dispose());
      for (const geometry of geometries) geometry.dispose();
      group.add(one);
    }
  }
}

// ---------- the view ----------
// A model made in Blender (machines/<slug>/blender): load its GLB. Shown by default where one exists; ?gltf=0 or a
// failed load falls back to the part data.
export async function loadGltf(url: string) {
  const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import("three/examples/jsm/loaders/GLTFLoader.js"), import("three/examples/jsm/libs/meshopt_decoder.module.js")]);
  return (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url)).scene;
}

// Sort a glTF scene's meshes into the explode pieces, with the site's own materials, as buildPart does for parts.
function addGltf(scene: THREE.Object3D, pieces: Record<string, THREE.Group>, matFor: (piece: string, name: string) => THREE.Material) {
  scene.updateMatrixWorld(true);
  const meshes: THREE.Mesh[] = [];
  scene.traverse((o) => (o as THREE.Mesh).isMesh && meshes.push(o as THREE.Mesh));
  for (const mesh of meshes) {
    // The extras sit on the node; gltfpack hangs the mesh one level below it, under its dequantize transform.
    let node: THREE.Object3D | null = mesh;
    while (node && !node.userData.piece) node = node.parent;
    const { piece, label, mat } = (node?.userData ?? {}) as { piece?: string; label?: string; mat?: string };
    if (!piece) continue;
    // The file is quantized (gltfpack): back to plain floats in world units, like the part geometry.
    const geometry = new THREE.BufferGeometry();
    for (const [name, attr] of Object.entries(mesh.geometry.attributes)) {
      const n = attr.itemSize;
      const out = new Float32Array(attr.count * n);
      const get = [attr.getX, attr.getY, attr.getZ, attr.getW];
      for (let i = 0; i < attr.count; i++) for (let k = 0; k < n; k++) out[i * n + k] = get[k].call(attr, i);
      geometry.setAttribute(name, new THREE.BufferAttribute(out, n));
    }
    geometry.setIndex(mesh.geometry.index);
    geometry.applyMatrix4(mesh.matrixWorld);
    mesh.geometry = geometry;
    mesh.position.set(0, 0, 0);
    mesh.rotation.set(0, 0, 0);
    mesh.scale.set(1, 1, 1);
    const material = matFor(piece, mat ?? (mesh.material as THREE.Material).name);
    // A labelled control gets its own material, so it can light up alone when pointed at.
    mesh.material = label ? material.clone() : material;
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData = { piece, ...(label ? { label } : {}) };
    (pieces[piece] ??= Object.assign(new THREE.Group(), { name: piece })).add(mesh);
  }
}

// ---------- logos as decals ----------
// A decal's box reaches through thin parts (a wing endplate) to their far face, where the artwork would read
// mirrored: keep only the triangles that face the way the artwork was projected from.
function facing(geometry: THREE.BufferGeometry, towards: THREE.Vector3, least = 0.15) {
  const pos = geometry.getAttribute("position");
  const keep: number[] = [];
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i);
    b.fromBufferAttribute(pos, i + 1);
    c.fromBufferAttribute(pos, i + 2);
    if (c.sub(b).cross(a.sub(b)).normalize().dot(towards) > least) keep.push(i, i + 1, i + 2);
  }
  const out = new THREE.BufferGeometry();
  for (const name of Object.keys(geometry.attributes)) {
    const src = geometry.getAttribute(name);
    const data = new Float32Array(keep.length * src.itemSize);
    keep.forEach((v, k) => {
      for (let j = 0; j < src.itemSize; j++) data[k * src.itemSize + j] = src.array[v * src.itemSize + j];
    });
    out.setAttribute(name, new THREE.BufferAttribute(data, src.itemSize));
  }
  geometry.dispose();
  return out;
}

// The triangles of `target` that can take a decal: those the projector's box touches and that face it. Cutting a decal
// copies and clips every triangle it is given, and most of a car's body lies outside any one logo.
function nearBox(target: THREE.Mesh, centre: THREE.Vector3, basis: THREE.Matrix4, size: THREE.Vector3, least = 0.15) {
  const source = target.geometry as THREE.BufferGeometry;
  const pos = source.getAttribute("position");
  const normal = source.getAttribute("normal");
  const index = source.index;
  const m = basis.clone().setPosition(centre).invert().multiply(target.matrixWorld).elements;
  const [hx, hy, hz] = [size.x / 2, size.y / 2, size.z / 2];
  const local = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    local[i * 3] = m[0] * v.x + m[4] * v.y + m[8] * v.z + m[12];
    local[i * 3 + 1] = m[1] * v.x + m[5] * v.y + m[9] * v.z + m[13];
    local[i * 3 + 2] = m[2] * v.x + m[6] * v.y + m[10] * v.z + m[14];
  }
  const keep: number[] = [];
  const count = index ? index.count : pos.count;
  const outside = (a: number, b: number, c: number, h: number) => (local[a] > h && local[b] > h && local[c] > h) || (local[a] < -h && local[b] < -h && local[c] < -h);
  for (let i = 0; i < count; i += 3) {
    const [a, b, c] = index ? [index.getX(i), index.getX(i + 1), index.getX(i + 2)] : [i, i + 1, i + 2];
    const [p, q, r] = [a * 3, b * 3, c * 3];
    if (outside(p, q, r, hx) || outside(p + 1, q + 1, r + 1, hy) || outside(p + 2, q + 2, r + 2, hz)) continue;
    // The same test as `facing`, a little looser: clipping rounds the corners.
    const [ux, uy, uz] = [local[r] - local[q], local[r + 1] - local[q + 1], local[r + 2] - local[q + 2]];
    const [wx, wy, wz] = [local[p] - local[q], local[p + 1] - local[q + 1], local[p + 2] - local[q + 2]];
    const [nx, ny, nz] = [uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx];
    if (nz < (least - 0.02) * Math.hypot(nx, ny, nz)) continue;
    keep.push(a, b, c);
  }
  const out = new THREE.BufferGeometry();
  for (const [name, src] of [["position", pos], ["normal", normal]] as const) {
    if (!src) continue;
    const data = new Float32Array(keep.length * 3);
    keep.forEach((a, k) => data.set([src.getX(a), src.getY(a), src.getZ(a)], k * 3));
    out.setAttribute(name, new THREE.BufferAttribute(data, 3));
  }
  const mesh = new THREE.Mesh(out);
  mesh.matrixWorld.copy(target.matrixWorld);
  return mesh;
}

function areaOf(geometry: THREE.BufferGeometry) {
  const pos = geometry.getAttribute("position");
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  let area = 0;
  for (let i = 0; i < pos.count; i += 3) {
    b.fromBufferAttribute(pos, i + 1);
    area += c.fromBufferAttribute(pos, i + 2).sub(b).cross(a.fromBufferAttribute(pos, i).sub(b)).length() / 2;
  }
  return area;
}

// SVG artwork as a texture, rasterised at `px` on its long side; tint repaints it in one colour, knockout first
// clears its white so the paint underneath shows through.
const artworks = new Map<string, Promise<{ texture: THREE.Texture; aspect: number } | null>>();
function artwork(url: string, tint?: string, knockout = false, px = 1024) {
  const key = `${url}|${tint ?? ""}|${knockout}|${px}`;
  if (!artworks.has(key))
    artworks.set(
      key,
      (async () => {
        try {
          // Give the SVG a pixel size from its viewBox, so the browser rasterises it sharply.
          const doc = new DOMParser().parseFromString(await (await fetch(url)).text(), "image/svg+xml");
          const svg = doc.documentElement;
          const box = (svg.getAttribute("viewBox") ?? "").split(/[\s,]+/).map(Number);
          const w = box.length === 4 ? box[2] : parseFloat(svg.getAttribute("width") ?? "100");
          const h = box.length === 4 ? box[3] : parseFloat(svg.getAttribute("height") ?? "100");
          // Without a viewBox the drawing would not scale with the new size.
          if (box.length !== 4) svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
          const scale = px / Math.max(w, h);
          svg.setAttribute("width", String(Math.round(w * scale)));
          svg.setAttribute("height", String(Math.round(h * scale)));
          const blob = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" }));
          const img = new Image();
          await new Promise((ok, fail) => ((img.onload = ok), (img.onerror = fail), (img.src = blob)));
          URL.revokeObjectURL(blob);
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const g = canvas.getContext("2d")!;
          g.drawImage(img, 0, 0);
          if (knockout) {
            const pixels = g.getImageData(0, 0, canvas.width, canvas.height);
            const d = pixels.data;
            for (let i = 0; i < d.length; i += 4) if (d[i] > 225 && d[i + 1] > 225 && d[i + 2] > 225) d[i + 3] = 0;
            g.putImageData(pixels, 0, 0);
          }
          if (tint) {
            g.globalCompositeOperation = "source-in";
            g.fillStyle = tint;
            g.fillRect(0, 0, canvas.width, canvas.height);
          }
          const texture = new THREE.CanvasTexture(canvas);
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = 8;
          return { texture, aspect: canvas.width / canvas.height };
        } catch {
          return null;
        }
      })(),
    );
  return artworks.get(key)!;
}

// Project each placement's artwork onto its part: a ray from `from` along `dir`, in model coordinates, finds the
// surface. `frame(mesh)` is the object whose local coordinates are model coordinates (an assembly at rest, or a
// whole scaled model); each decal is added to it. Returns the number of decal meshes made.
export async function addDecals(
  list: NonNullable<MeshData["logos"]>,
  { targets, frame, material: register, limit = 1024, apart = false }: { targets: (part: string) => THREE.Mesh[]; frame: (mesh: THREE.Mesh) => THREE.Object3D; material?: (m: THREE.MeshPhysicalMaterial, frame: THREE.Object3D) => void; limit?: number; apart?: boolean },
) {
  const ray = new THREE.Raycaster();
  let count = 0;
  const placements = list.flatMap((p): (typeof p & { flip?: boolean })[] => (p.both ? [p, { ...p, from: [p.from[0], -p.from[1], p.from[2]] as typeof p.from, at: p.at && ([p.at[0], -p.at[1], p.at[2]] as typeof p.from), dir: [p.dir[0], -p.dir[1], p.dir[2]] as typeof p.dir, up: p.up && ([p.up[0], -p.up[1], p.up[2]] as typeof p.dir), flip: p.mirror }] : [{ ...p, flip: p.mirror }]));
  let since = performance.now();
  for (const p of placements) {
    const look = await artwork(p.url, p.tint, p.knockout, Math.min(p.px ?? 1024, limit));
    // Cutting decals is heavy: let the page scroll and draw between them.
    if (performance.now() - since > 12) {
      await new Promise((done) => setTimeout(done));
      since = performance.now();
    }
    const meshes = targets(p.part);
    if (!look || !meshes.length) continue;
    const space = frame(meshes[0]);
    // A model that turns on a stand is cut apart from it, so every visit cuts the same triangles.
    const stand = apart ? space.parent : null;
    stand?.remove(space);
    count += cut(p, look, meshes, space);
    stand?.add(space);
  }
  return count;

  function cut(p: (typeof placements)[number], look: NonNullable<Awaited<ReturnType<typeof artwork>>>, meshes: THREE.Mesh[], space: THREE.Object3D) {
    let count = 0;
    space.updateWorldMatrix(true, true);
    const from = space.localToWorld(v3(p.from));
    const dir = v3(p.dir).transformDirection(space.matrixWorld);
    ray.set(from, dir);
    const centre = p.at ? space.localToWorld(v3(p.at)) : ray.intersectObjects(meshes, false)[0]?.point;
    if (!centre) return 0;
    const up = v3(p.up ?? (Math.abs(p.dir[2]) > 0.7 ? [-1, 0, 0] : [0, 0, 1])).transformDirection(space.matrixWorld);
    // The decal's z points out of the surface, towards the viewer; its y is the artwork's top.
    const z = dir.clone().negate();
    const x = up.clone().cross(z).normalize();
    const y = z.clone().cross(x);
    const basis = new THREE.Matrix4().makeBasis(x, y, z);
    const orientation = new THREE.Euler().setFromRotationMatrix(basis);
    // Sizes are in model units; the frame's scale (a scale model) carries over to world units.
    const k = new THREE.Vector3().setFromMatrixScale(space.matrixWorld).x;
    const size = new THREE.Vector3(p.width, p.width / look.aspect, p.depth ?? Math.max(6, p.width * 0.6)).multiplyScalar(k);
    const material = new THREE.MeshPhysicalMaterial({ map: look.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: p.paint ? -2 : -4, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.08 });
    if (p.paint === "gloss") material.setValues({ roughness: 0.45, clearcoat: 1, clearcoatRoughness: 0.04 });
    if (p.paint === "satin") material.setValues({ roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.42 });
    if (p.paint === "metal") material.setValues({ roughness: 0.38, metalness: 0.6, clearcoat: 1, clearcoatRoughness: 0.05 });
    if (p.paint === "matt") material.setValues({ roughness: 0.85, clearcoat: 0 });
    register?.(material, space);
    const inverse = space.matrixWorld.clone().invert();
    for (const target of meshes) {
      const near = nearBox(target, centre, basis, size, p.facing);
      if (!near.geometry.getAttribute("position").count) continue;
      const geometry = facing(new DecalGeometry(near, centre, orientation, size), z, p.facing);
      near.geometry.dispose();
      // A box that only grazes a part leaves a needle triangle whose direction is rounding noise: no decal under 5 mm².
      if (areaOf(geometry) < 0.05 * k * k) {
        geometry.dispose();
        continue;
      }
      if (p.flip) {
        const uv = geometry.getAttribute("uv");
        for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
      }
      geometry.applyMatrix4(inverse);
      const decal = new THREE.Mesh(geometry, material);
      decal.userData = { ...target.userData, part: undefined, label: undefined, logo: p.url };
      decal.renderOrder = p.paint ? 1 : 2;
      space.add(decal);
      count++;
    }
    return count;
  }
}

export function mount(root: HTMLElement, data: MeshData, text: Text, cutaway: string) {
  const canvasHost = root.querySelector<HTMLElement>("[data-canvas]")!;
  const readout = root.querySelector<HTMLElement>("[data-readout3d]")!;
  const buttons = [...root.querySelectorAll<HTMLButtonElement>("[data-group3d]")];
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(1.75, window.devicePixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // Neutral keeps a paint's own colour under bright reflections (ACES washed the reds out to pink).
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.85;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  canvasHost.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  // The HDR studio drives every reflection; the page's own stage gradient shows through the transparent canvas.
  const studio = studioEquirect();
  scene.environment = studio;
  scene.environmentIntensity = 0.85;
  void pmrem;

  // Stage: a soft radial backdrop in the page's own stage colours, redrawn when the theme changes.
  const backdrop = document.createElement("canvas");
  backdrop.width = backdrop.height = 256;
  const backTexture = new THREE.CanvasTexture(backdrop);
  backTexture.colorSpace = THREE.SRGBColorSpace;
  const paintBackdrop = () => {
    const css = getComputedStyle(root);
    const g = backdrop.getContext("2d")!;
    const grad = g.createRadialGradient(128, 100, 10, 128, 128, 190);
    grad.addColorStop(0, css.getPropertyValue("--stage-hi").trim() || "#ffffff");
    grad.addColorStop(1, css.getPropertyValue("--stage-lo").trim() || "#e6e6e3");
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    backTexture.needsUpdate = true;
    wake();
  };
  scene.background = null;

  // Key light from high front-left, casting soft shadows onto the plinth; a cool fill from behind.
  const key = new THREE.DirectionalLight("#fff6ea", 2.2);
  key.position.set(260, 520, 300);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 6;
  key.shadow.bias = -0.0004;
  // Off the surface by a few texels, or curved paint speckles itself with its own softened shadow.
  key.shadow.normalBias = 1;
  const sc = key.shadow.camera as THREE.OrthographicCamera;
  sc.left = -320; sc.right = 320; sc.top = 260; sc.bottom = -260; sc.near = 50; sc.far = 1500;
  scene.add(key);
  const rim = new THREE.DirectionalLight("#cfe0ff", 0.8);
  rim.position.set(-400, 260, -300);
  scene.add(rim);

  const material = makeMaterials(data.mats);
  const root3 = new THREE.Group();
  root3.rotation.x = -Math.PI / 2; // world z up → three y up
  scene.add(root3);

  // One group per assembly, so an explode is a translation of that group.
  const pieces: Record<string, THREE.Group> = {};
  const pieceMaterials: Record<string, THREE.MeshPhysicalMaterial[]> = {};
  const matFor = (piece: string, name: string) => {
    // Each assembly gets its own copies, so hovering or selecting one can tint it alone.
    const key = `${piece}:${name}`;
    const cache = (matFor as any).cache ?? ((matFor as any).cache = new Map<string, THREE.MeshPhysicalMaterial>());
    if (!cache.has(key)) {
      const copy = material(name).clone();
      cache.set(key, copy);
      (pieceMaterials[piece] ??= []).push(copy);
    }
    return cache.get(key)!;
  };
  if (data.gltf) addGltf(data.gltf, pieces, matFor);
  else
    for (const part of data.parts) {
      const group = (pieces[part.piece] ??= Object.assign(new THREE.Group(), { name: part.piece }));
      group.add(buildPart(part, matFor));
    }
  if (data.merge) mergeMeshes(pieces, new Set((data.logos ?? []).map((p) => p.part)));
  // Controls with a label (steering-wheel switches and the like): light up and explain on hover.
  const labelled = new Map<string, THREE.Mesh[]>();
  for (const group of Object.values(pieces))
    group.traverse((o) => {
      const id = o.userData.label as string | undefined;
      if (id && (o as THREE.Mesh).isMesh) (labelled.get(id) ?? labelled.set(id, []).get(id)!).push(o as THREE.Mesh);
    });
  const tip = root.querySelector<HTMLElement>("[data-tip]");
  const legend = [...root.parentElement!.querySelectorAll<HTMLElement>("[data-label]")];
  let lit: string | null = null;
  function light(id: string | null, at?: { x: number; y: number }) {
    if (id !== lit) {
      for (const [key, meshes] of labelled)
        for (const mesh of meshes)
          for (const m of (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as THREE.MeshPhysicalMaterial[]) {
            m.userData.base ??= { color: m.emissive.clone(), intensity: m.emissiveIntensity };
            if (key === id) {
              m.emissive.set("#ffb21a");
              m.emissiveIntensity = Math.max(0.6, m.userData.base.intensity);
            } else {
              m.emissive.copy(m.userData.base.color);
              m.emissiveIntensity = m.userData.base.intensity;
            }
          }
      legend.forEach((el) => el.toggleAttribute("data-on", el.dataset.label === id));
      lit = id;
      wake();
    }
    const info = id ? text.labels?.[id] : null;
    if (tip) {
      if (info && at) {
        tip.innerHTML = `<b>${info.name}</b><span>${info.does}</span>`;
        tip.style.left = `${at.x}px`;
        tip.style.top = `${at.y}px`;
        tip.hidden = false;
      } else tip.hidden = true;
    }
    if (info) readout.textContent = `${info.name} · ${info.does}`;
    else if (!selected && !hovered) readout.textContent = text.rest;
  }
  legend.forEach((el) => {
    el.addEventListener("pointerenter", () => light(el.dataset.label!));
    el.addEventListener("focus", () => light(el.dataset.label!));
    el.addEventListener("pointerleave", () => light(null));
    el.addEventListener("blur", () => light(null));
  });

  for (const [id, group] of Object.entries(pieces)) {
    const k = data.scale3d?.[id];
    if (k) group.scale.set(k[0], k[1], k[2]);
    root3.add(group);
  }

  // ---------- logos (decals) ----------
  // Each decal goes into its part's assembly, so it comes away with it. Off with ?logos=0.
  if (data.logos?.length && !/\blogos=0\b/.test(location.search))
    void addDecals(data.logos, {
      targets: (name) => {
        const out: THREE.Mesh[] = [];
        for (const group of Object.values(pieces)) group.traverse((o) => (o as THREE.Mesh).isMesh && o.userData.part === name && out.push(o as THREE.Mesh));
        return out;
      },
      frame: (mesh) => pieces[mesh.userData.piece],
      // Livery artwork is sharp enough for a close look on a desktop; a phone's screen shows half of that.
      limit: Math.min(screen.width, screen.height) < 700 ? 1536 : 3072,
      material: (m, frame) => (pieceMaterials[frame.name] ??= []).push(m),
    }).then((count) => {
      root.dataset.logos = String(count);
      wake();
    });

  // Staging. The whole car keeps the drawing's view and its plinth; a single system (engine, gearbox,
  // steering wheel) is fitted to its own size on a plinth of its own.
  const auto = Boolean(data.stage?.auto);
  const box = new THREE.Box3().setFromObject(root3);
  const centre = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const span = auto ? Math.max(size.x, size.y, size.z) : 600;
  const plinthW = auto ? size.x * 1.35 + span * 0.1 : Math.max(560, size.x + 36);
  const plinthD = auto ? size.z * 1.35 + span * 0.1 : 240;
  const plinthH = auto ? span * 0.025 : 10;
  const plinth = new THREE.Mesh(new RoundedBoxGeometry(plinthW, plinthD, plinthH, 4, plinthH * 0.4), new THREE.MeshPhysicalMaterial({ color: "#2b2f35", roughness: 0.42, metalness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.4 }));
  // root3 turns z up into y up: a plinth in world (x, y) under the model.
  plinth.position.set(centre.x, auto ? -centre.z : 0, auto ? box.min.y - plinthH / 2 - span * 0.02 : -5);
  plinth.receiveShadow = true;
  root3.add(plinth);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(span * 8, span * 8), new THREE.ShadowMaterial({ opacity: 0.12 }));
  ground.position.set(plinth.position.x, plinth.position.y, plinth.position.z - plinthH / 2 - span * 0.002);
  ground.receiveShadow = true;
  root3.add(ground);
  const under = new THREE.DirectionalLight("#f4f7ff", 2.6);
  under.position.set(centre.x - span * 0.6, box.min.y - span, centre.z + span * 0.8);
  under.target.position.copy(centre);
  under.visible = false;
  scene.add(under, under.target);
  if (auto) {
    const k = span / 600;
    key.position.set(centre.x + 260 * k, centre.y + 520 * k, centre.z + 300 * k);
    key.target.position.copy(centre);
    scene.add(key.target);
    Object.assign(sc, { left: -span, right: span, top: span, bottom: -span, near: span * 0.05, far: span * 4 });
    sc.updateProjectionMatrix();
    rim.position.set(centre.x - 400 * k, centre.y + 260 * k, centre.z - 300 * k);
  }

  // Camera: the car on the drawing's azimuth and elevation; a system at its own framing.
  const target = auto ? centre.clone() : new THREE.Vector3(centre.x, 26, 0);
  // ?view=az,el[,zoom] fixes the camera (and stops the idle tour), so a shot can be repeated against a photograph.
  const view = (new URLSearchParams(window.location.search).get("view") ?? "").split(",").map(Number).filter((n) => Number.isFinite(n));
  const az = THREE.MathUtils.degToRad(view.length >= 2 ? view[0] : data.stage?.az ?? 57);
  const el = THREE.MathUtils.degToRad(view.length >= 2 ? view[1] : data.stage?.el ?? 24);
  const distance = auto ? span * (view[2] ?? data.stage?.zoom ?? 2.1) : 760 * (view[2] ?? 1);
  const camera = new THREE.PerspectiveCamera(28, 1, auto ? span * 0.01 : 5, auto ? span * 20 : 6000);
  // World (x, y) maps to three (x, -z).
  camera.position.set(target.x + distance * Math.cos(el) * Math.cos(az), target.y + distance * Math.sin(el), target.z - distance * Math.cos(el) * Math.sin(az));
  const controls = new OrbitControls(camera, renderer.domElement);
  // A sideways drag turns the model; an upward one still scrolls the page, so a phone is never caught in the view.
  renderer.domElement.style.touchAction = "pan-y";
  controls.target.copy(target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = auto ? span * 0.6 : 420;
  controls.maxDistance = auto ? span * 5 : 1800;
  const lowest = THREE.MathUtils.degToRad(auto ? 120 : 86);
  controls.maxPolarAngle = lowest;
  controls.enablePan = false;
  controls.autoRotateSpeed = 0.55;
  controls.update();

  // Ambient occlusion makes parts sit into each other the way they do in a photograph.
  // The composer draws into its own target, which the renderer's antialias flag does not reach: ask for samples here,
  // or every edge is jagged.
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
  composer.addPass(new RenderPass(scene, camera));
  const ao = new GTAOPass(scene, camera, 1, 1);
  ao.updateGtaoMaterial({ radius: 12, distanceExponent: 1.6, thickness: 6, scale: 1.1, samples: 16 });
  ao.blendIntensity = 0.85;
  composer.addPass(ao);
  composer.addPass(new OutputPass());

  // ---------- explode ----------
  const SPRING = data.spring;
  const ids = data.stagger;
  const state = Object.fromEntries(ids.map((id) => [id, { x: 0, v: 0, target: 0, pending: null as null | { value: number; at: number } }]));
  const groupOf: Record<string, string> = {};
  for (const id of ids) {
    const owners = Object.entries(data.groups).filter(([, list]) => list.includes(id)).sort((a, b) => a[1].length - b[1].length);
    // A part in no group belongs to the chassis; a single-system model has no chassis group, so its base is not pickable.
    const own = owners.length ? owners[0][0] : text.groups.chassis ? "chassis" : null;
    if (own) groupOf[id] = own;
  }
  if (text.groups.chassis) groupOf.chassis = "chassis";
  // Clicking the engine cover takes the bodywork off; the engine group lifts it too.
  if (ids.includes("cover") && data.groups.bodywork) groupOf.cover = "bodywork";
  let clock = 0;
  let selected: string | null = null;
  let hovered: string | null = null;

  function openGroup(id: string | null) {
    const want = new Set(id ? data.groups[id] : []);
    const opening = ids.filter((p) => want.has(p) && state[p].target !== 1 && state[p].pending?.value !== 1);
    const closing = ids.filter((p) => !want.has(p) && (state[p].target !== 0 || state[p].pending));
    const wait = closing.length && opening.length ? 0.32 : 0;
    closing.reverse().forEach((p, i) => (state[p].pending = { value: 0, at: clock + (still.matches ? 0 : i * SPRING.stagger) }));
    opening.forEach((p, i) => (state[p].pending = { value: 1, at: clock + (still.matches ? 0 : wait + i * SPRING.stagger) }));
    wake();
  }
  function tint() {
    for (const [piece, list] of Object.entries(pieceMaterials)) {
      const g = groupOf[piece];
      const on = selected && (selected === "chassis" ? piece === "chassis" : data.groups[selected].includes(piece));
      const hot = !on && hovered && (hovered === "chassis" ? piece === "chassis" : data.groups[hovered].includes(piece));
      for (const m of list) {
        if (m.name === "lamp" || m.emissiveIntensity > 1) continue;
        m.emissive.set(on ? (data.glow ?? "#160404") : hot ? "#1c1c1c" : "#000000");
      }
      void g;
    }
    wake();
  }
  function select(id: string | null) {
    if (selected === id) return;
    selected = id;
    root.dataset.selected = id ?? "";
    buttons.forEach((b) => b.toggleAttribute("data-on", b.dataset.group3d === id));
    readout.textContent = id ? text.groups[id].say : text.rest;
    openGroup(id);
    tint();
  }
  function activate(id: string | null) {
    if (!id) return select(null);
    if (selected === id) {
      if (id === "engine") return void (window.location.href = cutaway);
      return select(null);
    }
    select(id);
  }

  // ---------- picking ----------
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const pick = (event: PointerEvent) => {
    const box = renderer.domElement.getBoundingClientRect();
    pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, -((event.clientY - box.top) / box.height) * 2 + 1);
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(Object.values(pieces), true)[0];
    return hit ? groupOf[hit.object.userData.piece] ?? null : null;
  };
  let down: { x: number; y: number } | null = null;
  renderer.domElement.addEventListener("pointerdown", (e) => {
    // Under a finger the model only turns: the start of a page scroll must not tilt it.
    const tilt = controls.getPolarAngle();
    controls.minPolarAngle = e.pointerType === "touch" ? tilt : 0;
    controls.maxPolarAngle = e.pointerType === "touch" ? tilt : lowest;
    down = { x: e.clientX, y: e.clientY };
    stopTour();
  });
  renderer.domElement.addEventListener("pointerup", (e) => {
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 5) activate(pick(e));
    down = null;
  });
  renderer.domElement.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" || e.buttons) return;
    const id = pick(e); // also aims the ray at the pointer
    if (labelled.size) {
      const box = renderer.domElement.getBoundingClientRect();
      const hit = ray.intersectObjects(Object.values(pieces), true)[0];
      const control = (hit?.object.userData.label as string | undefined) ?? null;
      light(control, { x: e.clientX - box.left, y: e.clientY - box.top });
    }
    if (id !== hovered) {
      hovered = id;
      renderer.domElement.style.cursor = id ? "pointer" : "grab";
      if (!selected) readout.textContent = id ? text.groups[id].name : text.rest;
      tint();
    }
  });
  buttons.forEach((b) => b.addEventListener("click", () => (stopTour(), activate(b.dataset.group3d!))));
  renderer.domElement.addEventListener("pointerleave", () => labelled.size && light(null));
  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape") select(null);
    else if (e.key === " " && text.groups.chassis) select(selected === "chassis" ? null : "chassis");
    else return;
    e.preventDefault();
  });
  document.addEventListener("keydown", (e) => e.key === "Escape" && selected && select(null));

  // Idle tour: a slow turn until someone touches the model.
  let touring = !still.matches && view.length < 2;
  let idle = 0;
  function stopTour() {
    touring = false;
    controls.autoRotate = false;
    clearTimeout(idle);
    idle = window.setTimeout(() => {
      if (still.matches) return;
      touring = true;
      wake();
    }, 6000);
  }
  controls.addEventListener("start", stopTour);
  controls.addEventListener("change", wake);

  // ---------- loop (renders only while something moves) ----------
  let frame = 0;
  let last = 0;
  let visible = true;
  function resize() {
    const w = canvasHost.clientWidth;
    const h = canvasHost.clientHeight;
    renderer.setSize(w, h, false);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(w, h);
    camera.aspect = w / h;
    // A narrow view widens the lens so the whole car stays in the frame.
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(14)) * Math.max(1, 1.75 / camera.aspect)));
    camera.updateProjectionMatrix();
    wake();
  }
  function steer(s: (typeof state)[string], dt: number) {
    if (s.pending && clock >= s.pending.at) (s.target = s.pending.value), (s.pending = null);
    if (still.matches) return (s.x = s.target), (s.v = 0), s.pending !== null;
    for (let i = 0; i < SPRING.substeps; i++) {
      const h = dt / SPRING.substeps;
      s.v += ((s.target - s.x) * SPRING.stiffness - s.v * SPRING.damping) * h;
      s.x += s.v * h;
    }
    if (Math.abs(s.target - s.x) < 2e-4 && Math.abs(s.v) < 2e-4) return (s.x = s.target), (s.v = 0), s.pending !== null;
    return true;
  }
  function tick(now: number) {
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    clock += dt;
    let moving = false;
    for (const id of ids) if (steer(state[id], dt)) moving = true;
    for (const id of ids) {
      const g = pieces[id];
      if (g) g.position.copy(v3(data.pieces[id].move).multiplyScalar(state[id].x));
    }
    root.dataset.open = String(ids.filter((id) => state[id].x > 0.5).length);
    controls.autoRotate = touring;
    const damping = controls.update();
    // From below (a floor's page) the plinth would hide the model: it steps aside, and a lamp lights the underside.
    const below = camera.position.y < box.min.y;
    plinth.visible = ground.visible = !below;
    under.visible = below;
    composer.render();
    if (selected === "engine" && !moving) readout.textContent = `${text.groups.engine.say} · ${text.openEngine}`;
    frame = visible && (moving || touring || damping) ? requestAnimationFrame(tick) : 0;
  }
  function wake() {
    if (!frame && visible) {
      last = 0;
      frame = requestAnimationFrame(tick);
    }
  }
  new ResizeObserver(resize).observe(canvasHost);
  new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    if (visible) wake();
  }).observe(root);
  resize();
  readout.textContent = text.rest;
  root.dataset.ready = "1";
  root.dataset.open = "0";
  root.dataset.selected = "";
  // A link like ?part=gearbox (from the home showcase) opens with that system already off.
  const asked = new URLSearchParams(window.location.search).get("part");
  if (asked && data.groups[asked]) {
    root.scrollIntoView({ block: "center" });
    window.setTimeout(() => select(asked), 350);
  }
  (window as any).__car3d = { camera, scene, controls, select, light, renderer, state: () => ({ selected, open: root.dataset.open }) };
}
