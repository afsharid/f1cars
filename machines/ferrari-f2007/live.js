const D = __DATA__;
const T = D.t;
const root = document.querySelector(".f2007");
const stage = root.querySelector(".f-stage");
const car = stage.querySelector(".f-car");
const readout = root.querySelector("[data-readout]");
const hint = root.querySelector("[data-hint]");
const live = root.querySelector("[data-live]");
const buttons = [...root.querySelectorAll(".f-part")];
const still = matchMedia("(prefers-reduced-motion: reduce)");

const nodes = [...car.querySelectorAll(".it")].map((el) => ({
  el,
  piece: el.dataset.piece,
  key: Number(el.dataset.k),
  m: el.dataset.m.split(",").map(Number),
  shown: "",
}));
for (const node of nodes) node.lift = node.m[0] * D.V[0] + node.m[1] * D.V[1] + node.m[2] * D.V[2];
let order = nodes.map((_, index) => index);

const PIECE_IDS = D.stagger;
const SPRING = D.spring;
const piece = Object.fromEntries(PIECE_IDS.map((id) => [id, { x: 0, v: 0, target: 0, pending: null }]));
// Which group a click on a piece selects. Pieces in several groups pick their smallest one.
const groupOf = {};
for (const id of PIECE_IDS) {
  const owners = Object.entries(D.groups).filter(([, list]) => list.includes(id)).sort((a, b) => a[1].length - b[1].length);
  groupOf[id] = owners.length ? owners[0][0] : "chassis";
}
groupOf.chassis = "chassis";

let clock = 0;
let selected = null;
let frame = 0;
let last = 0;
let visible = false;
let hovered = null;

function say(text) {
  if (readout.textContent !== text) readout.textContent = text;
}
function announce(text) {
  if (live.textContent !== text) live.textContent = text;
}

// Open exactly the pieces of one group (staggered in the page's order) and close the rest.
function openGroup(id) {
  const want = new Set(id ? D.groups[id] : []);
  const opening = PIECE_IDS.filter((p) => want.has(p) && piece[p].target !== 1 && piece[p].pending?.value !== 1);
  const closing = PIECE_IDS.filter((p) => !want.has(p) && (piece[p].target !== 0 || piece[p].pending));
  // Close first, last-out first back; open after, in stagger order, once the others have started home.
  const wait = closing.length && opening.length ? 0.32 : 0;
  closing.reverse().forEach((p, index) => (piece[p].pending = { value: 0, at: clock + (still.matches ? 0 : index * SPRING.stagger) }));
  opening.forEach((p, index) => (piece[p].pending = { value: 1, at: clock + (still.matches ? 0 : wait + index * SPRING.stagger) }));
  run();
}

function mark(id) {
  const on = new Set(id ? (id === "chassis" ? ["chassis"] : D.groups[id]) : []);
  for (const node of nodes) {
    if (on.has(node.piece)) node.el.setAttribute("data-on", "");
    else node.el.removeAttribute("data-on");
  }
  if (id) stage.setAttribute("data-focus", "");
  else stage.removeAttribute("data-focus");
  buttons.forEach((button) => (button.dataset.group === id ? button.setAttribute("data-on", "") : button.removeAttribute("data-on")));
}

function select(id) {
  if (selected === id) return;
  selected = id;
  stage.dataset.selected = id ?? "";
  mark(id);
  openGroup(id);
  const text = id ? T.groups[id].say : T.rest;
  announce(id ? `${T.groups[id].name}: ${T.groups[id].say}` : T.rest);
  say(text);
}

function activate(id) {
  if (!id) return select(null);
  if (selected === id) {
    if (id === "engine") {
      window.location.href = D.cutaway;
      return;
    }
    return select(null);
  }
  select(id);
}

function hover(id) {
  if (hovered === id) return;
  hovered = id;
  const on = new Set(id ? (id === "chassis" ? ["chassis"] : D.groups[id]) : []);
  for (const node of nodes) {
    if (on.has(node.piece)) node.el.setAttribute("data-hot", "");
    else node.el.removeAttribute("data-hot");
  }
  if (id && !selected) stage.setAttribute("data-hover", "");
  else stage.removeAttribute("data-hover");
  if (!selected) say(id ? T.groups[id].name : T.rest);
}

function steer(state, dt, calm) {
  if (state.pending && clock >= state.pending.at) {
    state.target = state.pending.value;
    state.pending = null;
  }
  if (calm) {
    state.x = state.target;
    state.v = 0;
    return state.pending !== null;
  }
  for (let index = 0; index < SPRING.substeps; index++) {
    const h = dt / SPRING.substeps;
    state.v += ((state.target - state.x) * SPRING.stiffness - state.v * SPRING.damping) * h;
    state.x += state.v * h;
  }
  if (Math.abs(state.target - state.x) < 2e-4 && Math.abs(state.v) < 2e-4) {
    state.x = state.target;
    state.v = 0;
    return state.pending !== null;
  }
  return true;
}

function place() {
  for (const node of nodes) {
    const share = piece[node.piece].x;
    const tx = (D.EX[0] * node.m[0] + D.EY[0] * node.m[1] + D.EZ[0] * node.m[2]) * share;
    const ty = (D.EX[1] * node.m[0] + D.EY[1] * node.m[1] + D.EZ[1] * node.m[2]) * share;
    const text = share === 0 ? "" : `translate(${tx.toFixed(2)} ${ty.toFixed(2)})`;
    if (text !== node.shown) {
      node.shown = text;
      if (text) node.el.setAttribute("transform", text);
      else node.el.removeAttribute("transform");
    }
  }
  const next = nodes.map((_, index) => index).sort((a, b) => nodes[a].key + nodes[a].lift * piece[nodes[a].piece].x - (nodes[b].key + nodes[b].lift * piece[nodes[b].piece].x));
  if (next.some((index, at) => index !== order[at])) {
    const fragment = document.createDocumentFragment();
    for (const index of next) fragment.appendChild(nodes[index].el);
    car.appendChild(fragment);
    order = next;
  }
  const open = PIECE_IDS.filter((id) => piece[id].x > 0.5).length;
  stage.dataset.open = String(open);
}

function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  clock += dt;
  const calm = still.matches;
  let moving = false;
  for (const id of PIECE_IDS) if (steer(piece[id], dt, calm)) moving = true;
  place();
  if (selected === "engine" && !moving) say(`${T.groups.engine.say} · ${T.openEngine}`);
  frame = moving && (visible || calm) ? requestAnimationFrame(tick) : 0;
}

function run() {
  if (!frame) {
    last = 0;
    frame = requestAnimationFrame(tick);
  }
}

new IntersectionObserver((entries) => {
  visible = entries[entries.length - 1].isIntersecting;
  if (visible) run();
}, { rootMargin: "120px 0px" }).observe(stage);

function groupAt(event) {
  const hit = document.elementFromPoint(event.clientX, event.clientY);
  const item = hit && hit.closest ? hit.closest(".it") : null;
  if (!item || !stage.contains(item)) return null;
  return groupOf[item.dataset.piece] ?? null;
}

stage.addEventListener("pointermove", (event) => {
  if (event.pointerType === "touch") return;
  hover(groupAt(event));
});
stage.addEventListener("pointerleave", () => hover(null));
stage.addEventListener("click", (event) => {
  activate(groupAt(event));
});
buttons.forEach((button) => {
  button.addEventListener("click", () => activate(button.dataset.group));
  button.addEventListener("pointerenter", () => hover(button.dataset.group));
  button.addEventListener("pointerleave", () => hover(null));
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && selected) {
    event.preventDefault();
    select(null);
  }
});
stage.addEventListener("keydown", (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const index = selected ? D.order.indexOf(selected) : -1;
  if (event.key === "ArrowRight" || event.key === "ArrowDown") select(D.order[Math.min(D.order.length - 1, index + 1)]);
  else if (event.key === "ArrowLeft" || event.key === "ArrowUp") select(index <= 0 ? null : D.order[index - 1]);
  else if (event.key === " ") select(selected === "chassis" ? null : "chassis");
  else if (event.key === "Enter" && selected) activate(selected);
  else return;
  event.preventDefault();
});

const touch = matchMedia("(hover: none)");
const wording = () => hint && (hint.textContent = touch.matches ? T.hintTouch : hint.textContent);
wording();
place();
say(T.rest);
