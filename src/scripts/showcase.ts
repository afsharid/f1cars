// Home-page coverflow: live scale models in clear display cases, side by side, the centre one large and
// turning. Click a side case to bring it to the centre; click the centre case to open its page.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { addDecals, buildPart, makeMaterials, studioEnvironment, type MeshData } from "./car3d";

export interface Item {
  id: string;
  model: string; // which machine's part data
  pieces: string[] | null; // null: every part
  title: string;
  kicker: string;
  href: string;
  lang: string;
}

const CASE = { w: 1.5, h: 0.78, d: 0.86, base: 0.07 };
const SPACING = 1.72;

export function mountShowcase(root: HTMLElement, items: Item[], start: number) {
  const host = root.querySelector<HTMLElement>("[data-stage]")!;
  const title = root.querySelector<HTMLElement>("[data-title]")!;
  const kicker = root.querySelector<HTMLElement>("[data-kicker]")!;
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(1.75, window.devicePixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(studioEnvironment(), 0.02).texture;
  scene.environmentIntensity = 0.95;
  const key = new THREE.DirectionalLight("#fff4e6", 2.0);
  key.position.set(2, 5, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight("#d8e6ff", 0.7);
  rim.position.set(-3, 2, -4);
  scene.add(rim);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 1.1, 3.9);
  camera.lookAt(0, 0.28, 0);

  // Each case has a black satin base and a clear acrylic cover.
  const baseMat = new THREE.MeshPhysicalMaterial({ color: "#121315", roughness: 0.38, metalness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  const glass = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.04, metalness: 0, transmission: 1, thickness: 0.03, ior: 1.49, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false });
  const edgeMat = new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.35 });
  const labelMat = new THREE.MeshPhysicalMaterial({ color: "#c4121c", roughness: 0.5 });

  const cases = items.map((item, index) => {
    const holder = new THREE.Group();
    const turn = new THREE.Group();
    holder.add(turn);
    // Base plate with a small red label strip at the front.
    const base = new THREE.Mesh(new RoundedBoxGeometry(CASE.w + 0.04, CASE.base, CASE.d + 0.04, 3, 0.02), baseMat);
    base.position.y = CASE.base / 2;
    holder.add(base);
    const label = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.012, 0.004), labelMat);
    label.position.set(0, CASE.base * 0.55, CASE.d / 2 + 0.022);
    holder.add(label);
    // The acrylic cover and its edges.
    const coverGeo = new RoundedBoxGeometry(CASE.w, CASE.h - CASE.base, CASE.d, 2, 0.015);
    const cover = new THREE.Mesh(coverGeo, glass);
    cover.position.y = CASE.base + (CASE.h - CASE.base) / 2;
    cover.renderOrder = 2;
    holder.add(cover);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(CASE.w, CASE.h - CASE.base, CASE.d)), edgeMat);
    edges.position.copy(cover.position);
    holder.add(edges);
    holder.userData.index = index;
    holder.traverse((o) => (o.userData.index = index));
    scene.add(holder);
    return { holder, turn, spin: 0, state: "empty" as "empty" | "loading" | "failed" | "full" };
  });

  // ---------- loading ----------
  // A model weighs 0.5 to 0.8 MB on the wire, so only the cases in view get theirs: the centre one first, then
  // its neighbours. The others stand empty until the visitor comes near them.
  let loading = 0;
  const logos: Record<string, number> = {}; // how many decals each loaded car carries, for the tests
  function reach() {
    // The inner edges of the second and third side cases, against half the view's width at their depth.
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
    if (half * (camera.position.z + 1.4) > 4) return 3;
    return half * (camera.position.z + 1.1) > 2.6 ? 2 : 1;
  }
  function load() {
    const centre = clamp(Math.round(goal), 0, items.length - 1);
    const wanted = cases
      .map((c, i) => ({ c, i, far: Math.abs(i - centre) }))
      .filter(({ c, far }) => c.state === "empty" && far <= reach())
      .sort((a, b) => a.far - b.far || b.i - a.i);
    for (const { c, i } of wanted) {
      if (loading >= 2) return;
      loading++;
      c.state = "loading";
      fill(i)
        .then(
          () => (c.state = "full"),
          (error) => {
            c.state = "failed"; // tried again on the visitor's next move
            console.warn(`showcase: ${items[i].model} did not load`, error);
          },
        )
        .then(() => {
          loading--;
          load();
        });
    }
  }
  async function fill(index: number) {
    const item = items[index];
    const response = await fetch(`/models/${item.model}.mesh.json`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data: MeshData = await response.json();
    // The model, built in world units (z up), turned so z is y, centred and scaled to fit the case.
    const model = new THREE.Group();
    const material = makeMaterials(data.mats);
    for (const part of data.parts.filter((p) => !item.pieces || item.pieces.includes(p.piece))) {
      const mesh = buildPart(part, (_piece, name) => material(name));
      const k = data.scale3d?.[part.piece];
      if (k) {
        const holder = new THREE.Group();
        holder.scale.set(k[0], k[1], k[2]);
        holder.add(mesh);
        model.add(holder);
      } else model.add(mesh);
    }
    model.rotation.x = -Math.PI / 2;
    const size = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
    model.scale.setScalar(Math.min((CASE.w * 0.86) / size.x, (CASE.d * 0.82) / size.z, ((CASE.h - CASE.base) * 0.8) / size.y));
    const scaled = new THREE.Box3().setFromObject(model);
    const centre = scaled.getCenter(new THREE.Vector3());
    model.position.set(-centre.x, CASE.base - scaled.min.y + 0.004, -centre.z);
    const mark = () => model.traverse((o) => (o.userData.index = index));
    mark();
    cases[index].turn.add(model);
    root.dataset.loaded = [...(root.dataset.loaded?.split(" ") ?? []), item.id].join(" ");
    root.dataset.ready = "1";
    wake();
    // The car's logos, as on its own page (whole cars only; a system shown alone has none).
    if (data.logos?.length && !item.pieces)
      void addDecals(data.logos, {
        targets: (name) => {
          const out: THREE.Mesh[] = [];
          model.traverse((o) => (o as THREE.Mesh).isMesh && o.userData.part === name && out.push(o as THREE.Mesh));
          return out;
        },
        frame: () => model,
        apart: true,
      }).then((count) => {
        mark();
        logos[item.id] = count;
        wake();
      });
  }

  // ---------- motion ----------
  let current = start; // the item at the centre, fractional while gliding
  let goal = start;
  let velocity = 0;
  let frame = 0;
  let last = 0;
  let visible = true;
  let tilt = new THREE.Vector2();
  let tiltGoal = new THREE.Vector2();
  const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

  function say() {
    const i = clamp(Math.round(goal), 0, items.length - 1);
    if (title.textContent !== items[i].title) {
      title.textContent = items[i].title;
      title.lang = items[i].lang;
      kicker.textContent = items[i].kicker;
    }
    root.dataset.current = items[i].id;
  }
  function layout() {
    cases.forEach((c, i) => {
      const d = i - current;
      const a = Math.abs(d);
      const scale = a < 1 ? 1 - 0.3 * a : a < 2 ? 0.7 - 0.16 * (a - 1) : 0.54 - 0.08 * Math.min(1, a - 2);
      c.holder.position.set(Math.sign(d) * (a < 1 ? a * SPACING : SPACING + (a - 1) * SPACING * 0.78), 0, -0.55 * Math.min(a, 2.5));
      c.holder.scale.setScalar(scale);
      // Side cases face slightly inward, like the reference's coverflow.
      c.holder.rotation.y = -Math.sign(d) * Math.min(1, a) * 0.32;
      c.holder.visible = a < 3.2;
    });
  }
  function tick(now: number) {
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    // A critically damped glide toward the goal.
    const k = 70;
    velocity += ((goal - current) * k - velocity * 2 * Math.sqrt(k)) * dt;
    current += velocity * dt;
    if (still.matches || (Math.abs(goal - current) < 1e-4 && Math.abs(velocity) < 1e-4)) (current = goal), (velocity = 0);
    tilt.lerp(tiltGoal, 1 - Math.exp(-dt / 0.15));
    const centre = clamp(Math.round(goal), 0, items.length - 1);
    cases.forEach((c, i) => {
      // The centre model turns slowly; the others ease back to a three-quarter view.
      if (i === centre && !still.matches) c.spin += dt * 0.45;
      else c.spin += (0.62 - (((c.spin % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2))) * (1 - Math.exp(-dt / 0.4));
      c.turn.rotation.y = c.spin + (i === centre ? tilt.x * 0.35 : 0);
      c.turn.rotation.x = i === centre ? tilt.y * 0.12 : 0;
    });
    layout();
    renderer.render(scene, camera);
    const moving = Math.abs(goal - current) > 1e-4 || tilt.distanceTo(tiltGoal) > 1e-3;
    frame = visible && (moving || !still.matches) ? requestAnimationFrame(tick) : 0;
  }
  function wake() {
    if (!frame && visible) {
      last = 0;
      frame = requestAnimationFrame(tick);
    }
  }
  function go(index: number) {
    goal = clamp(index, 0, items.length - 1);
    say();
    for (const c of cases) if (c.state === "failed") c.state = "empty";
    load();
    wake();
  }

  // ---------- input ----------
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const pick = (event: PointerEvent) => {
    const box = renderer.domElement.getBoundingClientRect();
    pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, -((event.clientY - box.top) / box.height) * 2 + 1);
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(cases.map((c) => c.holder), true)[0];
    return hit ? (hit.object.userData.index as number) : null;
  };
  let drag: { x: number; from: number; moved: boolean } | null = null;
  const el = renderer.domElement;
  el.addEventListener("pointerdown", (e) => {
    drag = { x: e.clientX, from: goal, moved: false };
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener("pointermove", (e) => {
    const box = el.getBoundingClientRect();
    tiltGoal.set(((e.clientX - box.left) / box.width - 0.5) * 2, ((e.clientY - box.top) / box.height - 0.5) * 2);
    if (drag) {
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 6) drag.moved = true;
      if (drag.moved) {
        goal = clamp(drag.from - dx / (box.width * 0.28), -0.3, items.length - 0.7);
        say();
        load();
      }
    } else el.style.cursor = pick(e) === null ? "default" : "pointer";
    wake();
  });
  el.addEventListener("pointerup", (e) => {
    if (!drag) return;
    if (drag.moved) go(Math.round(goal));
    else {
      const i = pick(e);
      if (i !== null) {
        if (i === Math.round(goal)) window.location.href = items[i].href;
        else go(i);
      }
    }
    drag = null;
  });
  el.addEventListener("pointerleave", () => tiltGoal.set(0, 0));
  root.querySelector("[data-prev]")?.addEventListener("click", () => go(Math.round(goal) - 1));
  root.querySelector("[data-next]")?.addEventListener("click", () => go(Math.round(goal) + 1));
  root.querySelector("[data-open]")?.addEventListener("click", () => (window.location.href = items[Math.round(goal)].href));
  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") go(Math.round(goal) + 1);
    else if (e.key === "ArrowLeft") go(Math.round(goal) - 1);
    else if (e.key === "Enter") window.location.href = items[Math.round(goal)].href;
    else return;
    e.preventDefault();
  });

  function resize() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Keep three cases across on narrow screens by stepping the camera back.
    camera.position.z = w < 640 ? 5.6 : 3.9;
    camera.updateProjectionMatrix();
    load();
    wake();
  }
  new ResizeObserver(resize).observe(host);
  new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    if (visible) wake();
  }).observe(root);
  resize();
  layout();
  say();
  (window as any).__showcase = { go, logos, state: () => ({ current: Math.round(goal), id: items[Math.round(goal)].id }) };
}
