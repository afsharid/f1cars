// The 3D orbit view of a machine, built from the same part data as its drawing (dist-figures/<slug>.mesh.json).
// World units are 10 mm, z up; the whole model sits in one group turned so z is three.js's y.
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

type V3 = [number, number, number];
type Frame = { o: V3; a: V3; u: V3; v: V3 };
export type Part =
  | { kind: "loft"; piece: string; mat: string; name: string; F: Frame; A: [number, number][]; B: [number, number][]; s0: number; s1: number }
  | { kind: "box"; piece: string; mat: string; name: string; min: V3; max: V3; r: number }
  | { kind: "lathe"; piece: string; mat: string; name: string; F: Frame; profile: [number, number][] }
  | { kind: "ball"; piece: string; mat: string; name: string; c: V3; r: number }
  | { kind: "tube"; piece: string; mat: string; mats: string[] | null; name: string; points: V3[]; r: number }
  | { kind: "sweep"; piece: string; mat: string; name: string; F: Frame; caps: [string | null, string | null]; stations: { s: number; poly: [number, number][] }[] };
export interface MeshData {
  parts: Part[];
  mats: Record<string, string>;
  pieces: Record<string, { move: V3 }>;
  groups: Record<string, string[]>;
  stagger: string[];
  spring: { stagger: number; stiffness: number; damping: number; substeps: number };
  car: Record<string, number>;
}
interface Text {
  rest: string;
  openEngine: string;
  drag: string;
  groups: Record<string, { name: string; say: string }>;
}

const v3 = (p: number[]) => new THREE.Vector3(p[0], p[1], p[2]);

// ---------- materials ----------
export function makeMaterials(colors: Record<string, string>) {
  const out: Record<string, THREE.MeshPhysicalMaterial> = {};
  const physical = (name: string, options: THREE.MeshPhysicalMaterialParameters) => {
    out[name] = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, ...options });
    out[name].name = name;
  };
  const color = (name: string, fallback = "#808080") => new THREE.Color(colors[name] ?? fallback);
  physical("red", { color: new THREE.Color("#c00010"), roughness: 0.5, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, sheen: 0.2, sheenColor: new THREE.Color("#ff2030") });
  physical("red2", { color: new THREE.Color("#8c000a"), roughness: 0.5, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04 });
  const carbon = carbonTexture();
  physical("carbon", { color: new THREE.Color("#2a2d31"), map: carbon, roughness: 0.38, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.12 });
  physical("carbon2", { color: new THREE.Color("#1f2124"), map: carbon, roughness: 0.5, metalness: 0.1, clearcoat: 0.6, clearcoatRoughness: 0.25 });
  physical("rubber", { color: new THREE.Color("#151515"), roughness: 0.92, metalness: 0, sheen: 0.3, sheenRoughness: 0.8 });
  physical("rim", { color: new THREE.Color("#5f656c"), roughness: 0.32, metalness: 0.9 });
  physical("alu", { color: new THREE.Color("#c3c7cc"), roughness: 0.34, metalness: 1 });
  physical("mag", { color: new THREE.Color("#9a9fa4"), roughness: 0.48, metalness: 0.85 });
  physical("steel", { color: new THREE.Color("#a4abb3"), roughness: 0.28, metalness: 1 });
  physical("ti", { color: new THREE.Color("#9a9283"), roughness: 0.36, metalness: 1 });
  physical("polish", { color: new THREE.Color("#e3e6ea"), roughness: 0.1, metalness: 1 });
  physical("gold", { color: new THREE.Color("#d4a94e"), roughness: 0.26, metalness: 1 });
  physical("brake", { color: new THREE.Color("#2b2725"), roughness: 0.75, metalness: 0.1 });
  physical("black", { color: new THREE.Color("#1c1d20"), roughness: 0.55, metalness: 0.2 });
  physical("pad", { color: new THREE.Color("#202124"), roughness: 0.9, metalness: 0 });
  physical("plate", { color: new THREE.Color("#3d4249"), roughness: 0.45, metalness: 0.6 });
  physical("lamp", { color: new THREE.Color("#ff2a2a"), emissive: new THREE.Color("#ff1010"), emissiveIntensity: 1.6, roughness: 0.3 });
  physical("void", { color: new THREE.Color("#050506"), roughness: 0.9 });
  // Heat-tinted exhaust: blued and straw-coloured stainless.
  for (let i = 0; i < 6; i++) physical(`heat${i}`, { color: color(`heat${i}`), roughness: 0.3, metalness: 1, iridescence: 0.35, iridescenceIOR: 1.6 });
  return (name: string) => {
    if (!out[name]) physical(name, { color: color(name), roughness: 0.5, metalness: 0.3 });
    return out[name];
  };
}

// A 2x2 twill weave as a small tiling texture.
function carbonTexture() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#3a3d42";
  g.fillRect(0, 0, size, size);
  const cell = size / 8;
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) {
      const on = (x + y) % 4 < 2;
      const grad = g.createLinearGradient(x * cell, y * cell, (x + (on ? 1 : 0)) * cell, (y + (on ? 0 : 1)) * cell);
      grad.addColorStop(0, on ? "#4a4e54" : "#2c2f33");
      grad.addColorStop(1, on ? "#383b40" : "#25282b");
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
  const body = part.mat.startsWith("red") || part.name.includes("tub") || part.name.includes("nose") || part.name.includes("pod");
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
  const at = (s: number, [x, y]: [number, number]) => v3(F.o).addScaledVector(v3(F.a), s).addScaledVector(v3(F.u), x).addScaledVector(v3(F.v), y);
  const positions: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  stations.forEach((st, k) => {
    let along = 0;
    st.poly.forEach((p, i) => {
      const q = at(st.s, p);
      positions.push(q.x, q.y, q.z);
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
    const c = at(st.s, [cx, cy]);
    positions.push(c.x, c.y, c.z);
    uvs.push(0, 0);
    st.poly.forEach((p) => {
      const q = at(st.s, p);
      positions.push(q.x, q.y, q.z);
      uvs.push(p[0] / 12, p[1] / 12);
    });
    for (let i = 0; i < n; i++) {
      const a = base + 1 + i;
      const b = base + 1 + ((i + 1) % n);
      if (reverse) index.push(base, a, b);
      else index.push(base, b, a);
    }
  };
  void capStart;
  cap(0, flip);
  const firstCap = index.length - sideCount;
  cap(stations.length - 1, !flip);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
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
export function buildPart(part: Part, matFor: (piece: string, name: string) => THREE.Material) {
  let mesh: THREE.Mesh;
  if (part.kind === "sweep") {
    const caps = part.caps.map((c) => matFor(part.piece, c ?? part.mat));
    mesh = new THREE.Mesh(sweepGeometry(part), [matFor(part.piece, part.mat), caps[0], caps[1]]);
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
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.piece = part.piece;
  return mesh;
}

// ---------- the view ----------
export function mount(root: HTMLElement, data: MeshData, text: Text, cutaway: string) {
  const canvasHost = root.querySelector<HTMLElement>("[data-canvas]")!;
  const readout = root.querySelector<HTMLElement>("[data-readout3d]")!;
  const buttons = [...root.querySelectorAll<HTMLButtonElement>("[data-group3d]")];
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(1.75, window.devicePixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  canvasHost.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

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
  scene.background = backTexture;
  new MutationObserver(paintBackdrop).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  // Key light from high front-left, casting soft shadows onto the plinth; a cool fill from behind.
  const key = new THREE.DirectionalLight("#fff6ea", 2.2);
  key.position.set(260, 520, 300);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 6;
  key.shadow.bias = -0.0004;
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

  // Plinth: a dark satin slab with a polished edge strip.
  const plinth = new THREE.Mesh(new RoundedBoxGeometry(560, 240, 10, 4, 4), new THREE.MeshPhysicalMaterial({ color: "#2b2f35", roughness: 0.42, metalness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.4 }));
  plinth.position.set(0, 0, -5);
  plinth.receiveShadow = true;
  root3.add(plinth);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.ShadowMaterial({ opacity: 0.12 }));
  ground.position.z = -17;
  ground.receiveShadow = true;
  root3.add(ground);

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
  for (const part of data.parts) {
    const group = (pieces[part.piece] ??= Object.assign(new THREE.Group(), { name: part.piece }));
    group.add(buildPart(part, matFor));
  }
  for (const group of Object.values(pieces)) root3.add(group);

  // Camera on the drawing's azimuth and elevation, so the first view matches the figure.
  const camera = new THREE.PerspectiveCamera(28, 1, 5, 6000);
  const target = new THREE.Vector3(-10, 22, 0);
  const az = THREE.MathUtils.degToRad(57);
  const el = THREE.MathUtils.degToRad(24);
  const distance = 760;
  // World (x, y) maps to three (x, -z).
  camera.position.set(target.x + distance * Math.cos(el) * Math.cos(az), target.y + distance * Math.sin(el), target.z - distance * Math.cos(el) * Math.sin(az));
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 420;
  controls.maxDistance = 1800;
  controls.maxPolarAngle = THREE.MathUtils.degToRad(86);
  controls.enablePan = false;
  controls.autoRotateSpeed = 0.55;
  controls.update();

  // Ambient occlusion makes parts sit into each other the way they do in a photograph.
  const composer = new EffectComposer(renderer);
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
    groupOf[id] = owners.length ? owners[0][0] : "chassis";
  }
  groupOf.chassis = "chassis";
  // Clicking the engine cover takes the bodywork off; the engine group lifts it too.
  if (ids.includes("cover")) groupOf.cover = "bodywork";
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
        m.emissive.set(on ? "#3a0a0a" : hot ? "#262626" : "#000000");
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
    down = { x: e.clientX, y: e.clientY };
    stopTour();
  });
  renderer.domElement.addEventListener("pointerup", (e) => {
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 5) activate(pick(e));
    down = null;
  });
  renderer.domElement.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" || e.buttons) return;
    const id = pick(e);
    if (id !== hovered) {
      hovered = id;
      renderer.domElement.style.cursor = id ? "pointer" : "grab";
      if (!selected) readout.textContent = id ? text.groups[id].name : text.rest;
      tint();
    }
  });
  buttons.forEach((b) => b.addEventListener("click", () => (stopTour(), activate(b.dataset.group3d!))));
  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape") select(null);
    else if (e.key === " ") select(selected === "chassis" ? null : "chassis");
    else return;
    e.preventDefault();
  });
  document.addEventListener("keydown", (e) => e.key === "Escape" && selected && select(null));

  // Idle tour: a slow turn until someone touches the model.
  let touring = !still.matches;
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
  paintBackdrop();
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
  (window as any).__car3d = { camera, controls, select, state: () => ({ selected, open: root.dataset.open }) };
}
