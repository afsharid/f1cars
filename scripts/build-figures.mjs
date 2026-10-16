// Build every machine's figure, prove its geometry, and check its line ends.
//   node scripts/build-figures.mjs [--no-audit] [--no-lines] [--only slug,slug]
// Fails (exit 1) on any audit problem or any floating line end.
import { spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const argv = process.argv.slice(2);
const audit = !argv.includes("--no-audit");
const lines = !argv.includes("--no-lines");
const onlyAt = argv.indexOf("--only");
const only = onlyAt >= 0 ? argv[onlyAt + 1].split(",") : null;

const slugs = readdirSync(join(ROOT, "machines"), { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(join(ROOT, "machines", entry.name, "build.mjs")))
  .map((entry) => entry.name)
  .filter((slug) => !only || only.includes(slug));

function run(args, label) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, args, { cwd: ROOT });
    let out = "";
    child.stdout.on("data", (chunk) => (out += chunk));
    child.stderr.on("data", (chunk) => (out += chunk));
    child.on("exit", (code) => resolve({ code, out, label }));
  });
}

mkdirSync(join(ROOT, "shots"), { recursive: true });
const failures = [];
// Detailed 3D models of single systems (engine, gearbox, steering wheel, aero parts): one script each.
const models = readdirSync(join(ROOT, "machines"), { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(join(ROOT, "machines", entry.name, "model3d.mjs")))
  .map((entry) => entry.name)
  .filter((slug) => !only || only.includes(slug));
for (const result of await Promise.all(models.map((slug) => run([join("machines", slug, "model3d.mjs")], `${slug} 3D model`)))) {
  console.log(`• ${result.label}: ${result.code === 0 ? "ok" : "FAILED"}\n  ${result.out.trim().split("\n").slice(-1)[0]}`);
  if (result.code !== 0) failures.push(result.label);
}
const builds = await Promise.all(slugs.map((slug) => run([join("machines", slug, "build.mjs"), ...(audit ? ["--audit"] : [])], `${slug} build${audit ? " + audit" : ""}`)));
// Blender-made GLBs (scripts/blender, machines/<slug>/blender), committed next to their machine: served with the
// part data, and shown in the 3D view by default.
for (const entry of readdirSync(join(ROOT, "machines"), { withFileTypes: true })) {
  const glb = join(ROOT, "machines", entry.name, `${entry.name}.glb`);
  if (entry.isDirectory() && existsSync(glb)) copyFileSync(glb, join(ROOT, "public", "models", `${entry.name}.glb`));
  // Logo artwork for the 3D decals.
  const logos = join(ROOT, "machines", entry.name, "logos");
  if (entry.isDirectory() && existsSync(logos)) {
    const out = join(ROOT, "public", "models", "logos", entry.name);
    mkdirSync(out, { recursive: true });
    for (const file of readdirSync(logos)) if (file.endsWith(".svg")) copyFileSync(join(logos, file), join(out, file));
  }
}
for (const result of builds) {
  const tail = result.out.trim().split("\n").slice(-3).join("\n  ");
  console.log(`• ${result.label}: ${result.code === 0 ? "ok" : "FAILED"}\n  ${tail}`);
  if (result.code !== 0) {
    failures.push(result.label);
    if (audit) console.log(result.out.split("\n").filter((line) => /: [1-9]\d* /.test(line)).join("\n"));
  }
}

if (lines) {
  // One headless Chrome at a time keeps the check steady on a busy machine.
  for (const slug of slugs) {
    for (const page of [`${slug}.html`, `${slug}-light.html`]) {
      // Headless Chrome sometimes misses its 20 s start window on a busy machine; that is retried, a real failure is not.
      let result;
      for (let attempt = 0; attempt < 3; attempt++) {
        result = await run([join("kit", "scripts", "lines.mjs"), join("dist-figures", page), "--out", join("shots", `lines-${page.replace(".html", "")}.png`)], `${page} lines`);
        if (!/Chrome did not start/.test(result.out)) break;
      }
      const verdict = result.out.match(/line ends: (\d+) of/);
      const ok = result.code === 0 && verdict && verdict[1] === "0" && /console: clean/.test(result.out);
      console.log(`• ${result.label}: ${ok ? "0 floating" : "FAILED"}${ok ? "" : `\n${result.out.trim()}`}`);
      if (!ok) failures.push(result.label);
    }
  }
}

if (failures.length) {
  console.error(`\nfigures failed: ${failures.join(", ")}`);
  process.exit(1);
}
console.log(`\nfigures ok: ${slugs.join(", ")}`);
