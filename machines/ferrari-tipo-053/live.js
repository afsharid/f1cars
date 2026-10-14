
const D = __DATA__;
const P = D.P;
const T = D.t;
const K = { iso, pathOf, solidSvg, lineSvg, dotsSvg };
const SECTION = makeSection(K, G, P);
const stage = document.querySelector(".v10-stage");
const liveG = stage.querySelector("[data-live]");
const readout = document.querySelector("[data-readout]");
const still = matchMedia("(prefers-reduced-motion: reduce)");

const IDLE = 4000;
const MAX = 18300;
const STROKE_M = 0.03975;
const state = { theta: D.theta0, rpm: MAX, throttle: 1, target: 1, hold: false, clock: 0 };
let frame = 0;
let last = 0;
let visible = false;
let touring = !still.matches;
let tourClock = 0;
let idleTimer = 0;
let lastText = "";

const rpmOf = (throttle) => IDLE + (MAX - IDLE) * throttle;
// Tour: a slow blip from part throttle to the limiter and back.
function tourAt(t) {
  const c = t % 14;
  if (c < 3) return 0.18;
  if (c < 7) return 0.18 + 0.82 * ((c - 3) / 4) ** 1.6;
  if (c < 10) return 1;
  return 1 - 0.82 * Math.min(1, (c - 10) / 2.2);
}

function say() {
  const rpm = Math.round(state.rpm / 10) * 10;
  const fires = Math.round((state.rpm / 60) * 5);
  const speed = ((2 * STROKE_M * state.rpm) / 60).toFixed(1);
  const deg = (state.theta * 180) / Math.PI;
  const stroke = strokeOf(cycleOf(deg, 1));
  const text = `${rpm.toLocaleString(T.locale)} ${T.rpm} · ${fires.toLocaleString(T.locale)} ${T.fires} · ${speed.replace(".", T.decimal)} m/s · 1R ${T.strokes[stroke]}`;
  if (text !== lastText) {
    readout.textContent = text;
    lastText = text;
  }
}

function draw() {
  liveG.innerHTML = SECTION.frame(state.theta, state.throttle);
  say();
}

function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  const calm = still.matches;
  if (touring) {
    tourClock += dt;
    state.target = tourAt(tourClock);
  }
  state.throttle = calm ? state.target : state.throttle + (state.target - state.throttle) * (1 - Math.exp(-dt / 0.12));
  const goal = rpmOf(state.throttle);
  state.rpm = calm ? goal : state.rpm + (goal - state.rpm) * (1 - Math.exp(-dt / 0.45));
  // Slowed so the limiter is about one turn a second; the readout keeps the true speed.
  const revsPerSecond = state.rpm / MAX;
  if (!state.hold && !calm) state.theta = (state.theta + revsPerSecond * 2 * Math.PI * dt) % (4 * Math.PI);
  draw();
  frame = visible && !calm ? requestAnimationFrame(tick) : 0;
}
function run() {
  if (!frame && visible) {
    last = 0;
    frame = requestAnimationFrame(tick);
  }
  if (still.matches) draw();
}
function takeOver() {
  touring = false;
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    if (still.matches) return;
    touring = true;
    tourClock = 0;
    run();
  }, 4000);
}
function setTarget(value) {
  state.target = Math.min(1, Math.max(0, value));
  stage.setAttribute("aria-valuenow", String(Math.round(rpmOf(state.target))));
  stage.setAttribute("aria-valuetext", `${Math.round(rpmOf(state.target)).toLocaleString(T.locale)} ${T.rpm}`);
  run();
}

new IntersectionObserver((entries) => {
  visible = entries[entries.length - 1].isIntersecting;
  if (visible) run();
}, { rootMargin: "120px 0px" }).observe(stage);

stage.addEventListener("pointermove", (event) => {
  if (event.pointerType === "touch" && !event.buttons) return;
  const box = stage.getBoundingClientRect();
  takeOver();
  setTarget((event.clientX - box.left - box.width * 0.1) / (box.width * 0.8));
});
stage.addEventListener("pointerdown", (event) => {
  const box = stage.getBoundingClientRect();
  takeOver();
  setTarget((event.clientX - box.left - box.width * 0.1) / (box.width * 0.8));
});
stage.addEventListener("pointerleave", () => {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    if (still.matches) return;
    touring = true;
    tourClock = 0;
    run();
  }, 3600);
});
stage.addEventListener("keydown", (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const step = event.shiftKey ? 0.25 : 0.1;
  const from = state.target;
  if (event.key === "ArrowRight" || event.key === "ArrowUp") setTarget(from + step);
  else if (event.key === "ArrowLeft" || event.key === "ArrowDown") setTarget(from - step);
  else if (event.key === "Home") setTarget(0);
  else if (event.key === "End") setTarget(1);
  else if (event.key === " " || event.key === "Enter") {
    state.hold = !state.hold;
    run();
  } else return;
  event.preventDefault();
  takeOver();
});
still.addEventListener?.("change", () => {
  touring = !still.matches;
  run();
});
draw();
