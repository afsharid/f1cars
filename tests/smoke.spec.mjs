import { expect, test } from "@playwright/test";

// Collect console errors and page errors for every test; a clean console is part of passing.
test.beforeEach(async ({ page }, info) => {
  info.errors = [];
  page.on("console", (message) => message.type() === "error" && info.errors.push(message.text()));
  page.on("pageerror", (error) => info.errors.push(String(error)));
});
test.afterEach(async ({}, info) => {
  expect(info.errors, "console errors").toEqual([]);
});

for (const lang of ["tr", "en"]) {
  test(`${lang}: home lists the cars only`, async ({ page }) => {
    await page.goto(`/${lang}/`);
    const rows = page.locator(".row a");
    await expect(rows).toHaveCount(21);
    expect(await rows.evaluateAll((links) => links.map((a) => a.getAttribute("href")))).toEqual([`/${lang}/ferrari-f2004/`, `/${lang}/williams-fw26/`, `/${lang}/renault-r25/`, `/${lang}/ferrari-248f1/`, `/${lang}/ferrari-f2007/`, `/${lang}/mclaren-mp4-23/`, `/${lang}/brawn-bgp001/`, `/${lang}/redbull-rb7/`, `/${lang}/mclaren-mp4-27/`, `/${lang}/mercedes-w05/`, `/${lang}/williams-fw36/`, `/${lang}/ferrari-sf16h/`, `/${lang}/mercedes-w08/`, `/${lang}/ferrari-sf71h/`, `/${lang}/redbull-rb16b/`, `/${lang}/ferrari-f1-75/`, `/${lang}/redbull-rb19/`, `/${lang}/mclaren-mcl38/`, `/${lang}/mercedes-w17/`, `/${lang}/mclaren-mcl40/`, `/${lang}/audi-r26/`]);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
  });

  for (const path of ["about", "sources", "legal"]) {
    test(`${lang}: ${path} renders`, async ({ page }) => {
      await page.goto(`/${lang}/${path}/`);
      await expect(page.locator("h1")).toBeVisible();
    });
  }

  test(`${lang}: legal page says unofficial and not affiliated`, async ({ page }) => {
    await page.goto(`/${lang}/legal/`);
    const text = await page.locator("main").innerText();
    if (lang === "en") expect(text).toMatch(/unofficial[\s\S]*not affiliated with[\s\S]*Formula 1[\s\S]*Ferrari/i);
    else expect(text).toMatch(/resmî olmayan[\s\S]*Formula 1[\s\S]*Ferrari[\s\S]*hiçbir bağı yoktur/i);
  });

  test(`${lang}: V10 cutaway renders and runs`, async ({ page }) => {
    await page.goto(`/${lang}/ferrari-tipo-053/`);
    const svg = page.locator(".v10-stage svg.iso-svg");
    await expect(svg).toBeVisible();
    const box = await svg.boundingBox();
    expect(box.width).toBeGreaterThan(300);
    await svg.scrollIntoViewIfNeeded();
    const readout = page.locator("[data-readout]");
    const first = await readout.innerText();
    await page.waitForTimeout(700);
    expect(await readout.innerText()).not.toBe(first);
  });
}

test("F2004: renders, a click explodes, Esc reassembles", async ({ page }) => {
  await page.goto("/en/ferrari-f2004/");
  const stage = page.locator(".f-stage");
  await expect(stage.locator("svg.f-back")).toBeVisible();
  expect(await stage.locator(".it").count()).toBeGreaterThan(150);
  await expect(stage).toHaveAttribute("data-open", "0");

  // Click a sidepod in the drawing itself: both pods come off.
  await stage.scrollIntoViewIfNeeded();
  const pod = stage.locator('.it[data-piece="podN"]').first();
  const box = await pod.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(stage).toHaveAttribute("data-selected", "bodywork");
  await expect(stage).toHaveAttribute("data-open", "2", { timeout: 4000 });
  const moved = await stage.locator('.it[data-piece="podN"]').first().getAttribute("transform");
  expect(moved).toMatch(/translate/);

  await page.keyboard.press("Escape");
  await expect(stage).toHaveAttribute("data-selected", "");
  await expect(stage).toHaveAttribute("data-open", "0", { timeout: 4000 });
  await expect(stage.locator('.it[data-piece="podN"]').first()).not.toHaveAttribute("transform", /translate/, { timeout: 4000 });
});

test("F2004: a second click puts a system back", async ({ page }) => {
  await page.goto("/en/ferrari-f2004/");
  const stage = page.locator(".f-stage");
  const wing = page.locator('.f-part[data-group="frontWing"]');
  await wing.click();
  await expect(stage).toHaveAttribute("data-open", "1", { timeout: 4000 });
  await wing.click();
  await expect(stage).toHaveAttribute("data-open", "0", { timeout: 4000 });
});

test("F2004: the chassis takes everything off; the engine's second click opens the V10", async ({ page }) => {
  await page.goto("/tr/ferrari-f2004/");
  const stage = page.locator(".f-stage");
  await page.locator('.f-part[data-group="chassis"]').click();
  await expect(stage).toHaveAttribute("data-open", "10", { timeout: 6000 });
  await page.locator('.f-part[data-group="engine"]').click();
  await expect(stage).toHaveAttribute("data-open", "1", { timeout: 6000 });
  await page.locator('.f-part[data-group="engine"]').click();
  await expect(page).toHaveURL(/\/tr\/ferrari-tipo-053\/$/);
});

test("theme toggle switches the figure's theme", async ({ page }) => {
  await page.goto("/en/ferrari-f2004/");
  const before = await page.locator("body").getAttribute("data-theme");
  await page.locator("[data-theme-toggle]").click();
  const after = await page.locator("body").getAttribute("data-theme");
  expect(after).not.toBe(before);
});

test("F2004 3D: renders, a drag turns it, a part comes off and Esc puts it back", async ({ page }) => {
  await page.goto("/en/ferrari-f2004/");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 20000 });
  const canvas = view.locator("canvas");
  await expect(canvas).toBeVisible();
  // The canvas has drawn something other than the backdrop.
  const lit = await canvas.evaluate((c) => {
    const probe = document.createElement("canvas");
    probe.width = 64;
    probe.height = 36;
    const g = probe.getContext("2d");
    g.drawImage(c, 0, 0, 64, 36);
    const d = g.getImageData(0, 0, 64, 36).data;
    let red = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i] > 120 && d[i + 1] < 70 && d[i + 2] < 70) red++;
    return red;
  });
  expect(lit).toBeGreaterThan(5);
  // A drag turns the camera.
  const before = await page.evaluate(() => window.__car3d.camera.position.toArray());
  const box = await canvas.boundingBox();
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.55, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(400);
  const after = await page.evaluate(() => window.__car3d.camera.position.toArray());
  expect(Math.hypot(after[0] - before[0], after[2] - before[2])).toBeGreaterThan(20);
  // A part button takes its system off; Esc puts it back.
  await view.locator('[data-group3d="frontWing"]').click();
  await expect(view).toHaveAttribute("data-open", "1", { timeout: 5000 });
  await page.keyboard.press("Escape");
  await expect(view).toHaveAttribute("data-open", "0", { timeout: 5000 });
});

test("home showcase: models render, arrows move, the centre opens its page", async ({ page }) => {
  await page.goto("/en/");
  const show = page.locator("[data-showcase]");
  await show.scrollIntoViewIfNeeded();
  await expect(show).toHaveAttribute("data-ready", "1", { timeout: 20000 });
  await expect(show).toHaveAttribute("data-current", "ferrari-f2004");
  await show.locator("[data-next]").click();
  await expect(show).toHaveAttribute("data-current", "williams-fw26");
  await show.locator("[data-title]").click();
  await expect(page).toHaveURL(/\/en\/williams-fw26\/$/);
});

test("a ?part= link opens the 3D car with that system off", async ({ page }) => {
  await page.goto("/tr/ferrari-f2004/?part=gearbox");
  const view = page.locator("[data-car3d]");
  await expect(view).toHaveAttribute("data-selected", "gearbox", { timeout: 20000 });
  await expect(view).toHaveAttribute("data-open", "2", { timeout: 6000 });
});

test("F2004 gallery: credited photographs, arrows move", async ({ page }) => {
  await page.goto("/en/ferrari-f2004/");
  const gallery = page.locator("[data-gallery]");
  await gallery.scrollIntoViewIfNeeded();
  await expect(gallery.locator("[data-slide]")).toHaveCount(11);
  await expect(gallery.locator("[data-slide]").first().locator(".credit")).toContainText("CC BY-SA 2.0");
  await gallery.locator("[data-next]").click();
  await expect(gallery).toHaveAttribute("data-index", "1", { timeout: 4000 });
});

for (const slug of ["ferrari-f2004-steering", "ferrari-f2004-gearbox", "ferrari-tipo-053", "ferrari-f2004-frontwing", "ferrari-f2004-rearwing", "ferrari-f2004-sidepods", "ferrari-f2004-floor", "bmw-p84", "williams-fw26-gearbox", "williams-fw26-steering", "williams-fw26-frontwing", "williams-fw26-rearwing", "williams-fw26-sidepods", "williams-fw26-floor", "renault-rs25", "renault-r25-gearbox", "renault-r25-steering", "renault-r25-frontwing", "renault-r25-rearwing", "renault-r25-sidepods", "renault-r25-floor", "ferrari-tipo-056", "ferrari-248f1-gearbox", "ferrari-248f1-steering", "ferrari-248f1-frontwing", "ferrari-248f1-rearwing", "ferrari-248f1-sidepods", "ferrari-248f1-floor", "ferrari-tipo-056-2007", "ferrari-f2007-gearbox", "ferrari-f2007-steering", "ferrari-f2007-frontwing", "ferrari-f2007-rearwing", "ferrari-f2007-sidepods", "ferrari-f2007-floor", "mercedes-fo108v", "mclaren-mp4-23-gearbox", "mclaren-mp4-23-steering", "mclaren-mp4-23-frontwing", "mclaren-mp4-23-rearwing", "mclaren-mp4-23-sidepods", "mclaren-mp4-23-floor"]) {
  test(`${slug}: 3D model loads and a group comes off`, async ({ page }) => {
    await page.goto(`/en/${slug}/`);
    const view = page.locator("[data-car3d]");
    await view.scrollIntoViewIfNeeded();
    await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
    const first = view.locator("[data-group3d]").first();
    await first.click();
    await expect(view).not.toHaveAttribute("data-open", "0", { timeout: 6000 });
    // Pointing at and clicking every part, the base included, and pressing Space must not throw.
    const box = await view.locator("canvas").first().boundingBox();
    for (let i = 1; i < 8; i++) {
      for (let j = 1; j < 5; j++) {
        await page.mouse.click(box.x + (box.width * i) / 8, box.y + (box.height * j) / 5);
      }
    }
    await page.keyboard.press("Space");
  });
}

test("steering wheel: pointing at a control in the list explains it", async ({ page }) => {
  await page.goto("/tr/ferrari-f2004-steering/");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await view.locator('[data-label="pit"]').hover();
  await expect(view.locator("[data-readout3d]")).toContainText("Pit limiti");
});

test("FW26: the drawing renders, a click takes the front wing off, Esc puts it back", async ({ page }) => {
  await page.goto("/en/williams-fw26/");
  const stage = page.locator(".f-stage");
  await expect(stage.locator("svg.f-back")).toBeVisible();
  expect(await stage.locator(".it").count()).toBeGreaterThan(150);
  await stage.scrollIntoViewIfNeeded();
  // The walrus tusks belong to the front wing: clicking one takes the wing off.
  const tusk = stage.locator('.it[data-piece="frontWing"]').first();
  const box = await tusk.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(stage).toHaveAttribute("data-selected", "frontWing");
  await expect(stage).toHaveAttribute("data-open", "1", { timeout: 4000 });
  await page.keyboard.press("Escape");
  await expect(stage).toHaveAttribute("data-open", "0", { timeout: 4000 });
});

test("FW26: the engine's second click opens the BMW P84 page", async ({ page }) => {
  await page.goto("/tr/williams-fw26/");
  const stage = page.locator(".f-stage");
  await page.locator('.f-part[data-group="engine"]').click();
  await expect(stage).toHaveAttribute("data-open", "1", { timeout: 6000 });
  await page.locator('.f-part[data-group="engine"]').click();
  await expect(page).toHaveURL(/\/tr\/bmw-p84\/$/);
});

test("FW26 3D: renders in its livery, a part comes off, clicks across the canvas do not throw", async ({ page }) => {
  await page.goto("/en/williams-fw26/");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await expect(view).toHaveAttribute("data-cutaway", "/en/bmw-p84/");
  const canvas = view.locator("canvas");
  // The canvas has drawn the dark blue of the livery, not just the backdrop.
  const blue = await canvas.evaluate((c) => {
    const probe = document.createElement("canvas");
    probe.width = 96;
    probe.height = 54;
    const g = probe.getContext("2d");
    g.drawImage(c, 0, 0, 96, 54);
    const d = g.getImageData(0, 0, 96, 54).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 2] > 60 && d[i + 2] > d[i] * 1.6 && d[i + 2] > d[i + 1] * 1.2) n++;
    return n;
  });
  expect(blue).toBeGreaterThan(5);
  await view.locator('[data-group3d="frontWing"]').click();
  await expect(view).toHaveAttribute("data-open", "1", { timeout: 5000 });
  await page.keyboard.press("Escape");
  await expect(view).toHaveAttribute("data-open", "0", { timeout: 5000 });
  const box = await canvas.boundingBox();
  for (let i = 1; i < 8; i++) for (let j = 1; j < 5; j++) await page.mouse.click(box.x + (box.width * i) / 8, box.y + (box.height * j) / 5);
  await page.keyboard.press("Space");
});

test("FW26 gallery: credited photographs", async ({ page }) => {
  await page.goto("/en/williams-fw26/");
  const gallery = page.locator("[data-gallery]");
  await gallery.scrollIntoViewIfNeeded();
  await expect(gallery.locator("[data-slide]")).toHaveCount(11);
  await expect(gallery.locator("[data-slide]").first().locator(".credit")).toContainText("CC BY 2.0");
});

test("home showcase: whole cars only, in historical order: the two 2004 cars, the R25, the 248 F1, the F2007, the MP4-23, then the 2009-13, 2014-16, 2017-21, 2022-25 and 2026 cars", async ({ page }) => {
  await page.goto("/en/");
  const items = JSON.parse(await page.locator("[data-showcase] [data-items]").textContent());
  expect(items.map((item) => item.id)).toEqual(["ferrari-f2004", "williams-fw26", "renault-r25", "ferrari-248f1", "ferrari-f2007", "mclaren-mp4-23", "brawn-bgp001", "redbull-rb7", "mclaren-mp4-27", "mercedes-w05", "williams-fw36", "ferrari-sf16h", "mercedes-w08", "ferrari-sf71h", "redbull-rb16b", "ferrari-f1-75", "redbull-rb19", "mclaren-mcl38", "mercedes-w17", "mclaren-mcl40", "audi-r26"]);
});

for (const [car, parts] of [["ferrari-f2004", ["ferrari-tipo-053", "ferrari-f2004-gearbox", "ferrari-f2004-steering", "ferrari-f2004-frontwing", "ferrari-f2004-rearwing", "ferrari-f2004-sidepods", "ferrari-f2004-floor"]], ["williams-fw26", ["bmw-p84", "williams-fw26-gearbox", "williams-fw26-steering", "williams-fw26-frontwing", "williams-fw26-rearwing", "williams-fw26-sidepods", "williams-fw26-floor"]], ["renault-r25", ["renault-rs25", "renault-r25-gearbox", "renault-r25-steering", "renault-r25-frontwing", "renault-r25-rearwing", "renault-r25-sidepods", "renault-r25-floor"]], ["ferrari-248f1", ["ferrari-tipo-056", "ferrari-248f1-gearbox", "ferrari-248f1-steering", "ferrari-248f1-frontwing", "ferrari-248f1-rearwing", "ferrari-248f1-sidepods", "ferrari-248f1-floor"]], ["ferrari-f2007", ["ferrari-tipo-056-2007", "ferrari-f2007-gearbox", "ferrari-f2007-steering", "ferrari-f2007-frontwing", "ferrari-f2007-rearwing", "ferrari-f2007-sidepods", "ferrari-f2007-floor"]], ["mclaren-mp4-23", ["mercedes-fo108v", "mclaren-mp4-23-gearbox", "mclaren-mp4-23-steering", "mclaren-mp4-23-frontwing", "mclaren-mp4-23-rearwing", "mclaren-mp4-23-sidepods", "mclaren-mp4-23-floor"]]]) {
  test(`${car}: its page links to its engine and every system`, async ({ page }) => {
    await page.goto(`/tr/${car}/`);
    for (const slug of parts) await expect(page.locator(`a[href="/tr/${slug}/"]`).first()).toBeAttached();
  });
}

test("FW26 steering wheel: pointing at a control in the list explains it", async ({ page }) => {
  await page.goto("/tr/williams-fw26-steering/");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await view.locator('[data-label="pit"]').hover();
  await expect(view.locator("[data-readout3d]")).toContainText("Pit limiti");
});

test("BMW P84: the Blender model is the default, ?gltf=0 falls back to the part data", async ({ page }) => {
  await page.goto("/en/bmw-p84/?gltf=0");
  const fallback = page.locator("[data-car3d]");
  await fallback.scrollIntoViewIfNeeded();
  await expect(fallback).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await expect(fallback).toHaveAttribute("data-source", "parts");
});

test("BMW P84: the Blender model loads, a group comes off, a part explains itself", async ({ page }) => {
  await page.goto("/en/bmw-p84/");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await expect(view).toHaveAttribute("data-source", "gltf");
  // Every mesh from the GLB sits in one of the model's explode pieces; the labelled ones carry their label.
  const found = await page.evaluate(() => {
    const pieces = new Set(), labels = new Set();
    window.__car3d.scene.traverse((o) => {
      if (!o.isMesh || !o.userData.piece) return;
      pieces.add(o.userData.piece);
      if (o.userData.label) labels.add(o.userData.label);
    });
    return { pieces: [...pieces].sort(), labels: labels.size };
  });
  expect(found.pieces).toEqual(["airbox", "ancillary", "block", "camcovers", "clutch", "exhaustF", "exhaustN", "front", "heads", "intake"]);
  expect(found.labels).toBe(17);
  await view.locator('[data-group3d="camcovers"]').click();
  await expect(view).toHaveAttribute("data-open", /[1-9]/, { timeout: 6000 });
  await view.locator('[data-label="trumpet"]').hover();
  await expect(view.locator("[data-readout3d]")).toContainText("Intake trumpet");
});

// Logos as decals on the 3D cars; ?logos=0 leaves them off.
for (const [car, count] of [["ferrari-f2004", 69], ["williams-fw26", 64], ["renault-r25", 75], ["ferrari-248f1", 61], ["ferrari-f2007", 54], ["mclaren-mp4-23", 67]]) {
  test(`${car}: its season's logos sit on the 3D model as decals`, async ({ page }) => {
    await page.goto(`/en/${car}/`);
    const view = page.locator("[data-car3d]");
    await view.scrollIntoViewIfNeeded();
    await expect(view).toHaveAttribute("data-logos", String(count), { timeout: 30000 });
  });
  test(`${car}: ?logos=0 leaves the logos off`, async ({ page }) => {
    await page.goto(`/en/${car}/?logos=0`);
    const view = page.locator("[data-car3d]");
    await view.scrollIntoViewIfNeeded();
    await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
    await page.waitForTimeout(1500);
    await expect(view).not.toHaveAttribute("data-logos", /.+/);
  });
}

test("legal page: the logos are trademarks shown for historical accuracy", async ({ page }) => {
  await page.goto("/en/legal/");
  await expect(page.locator("main")).toContainText("shown only for historical accuracy");
  await page.goto("/tr/legal/");
  await expect(page.locator("main")).toContainText("tarihsel doğruluk için");
});

// Two halves: Chrome does not shut down cleanly after drawing all 21 cars in one page.
for (const [from, to, logos] of [[0, 10, 696], [11, 20, 942]]) {
  test(`home showcase: cars ${from + 1} to ${to + 1} load when their turn comes, with their logos`, async ({ page }) => {
    test.setTimeout(90000);
    await page.goto("/en/");
    const show = page.locator("[data-showcase]");
    await show.scrollIntoViewIfNeeded();
    await expect(show).toHaveAttribute("data-ready", "1", { timeout: 20000 });
    const ids = JSON.parse(await show.locator("[data-items]").textContent()).map((item) => item.id).slice(from, to + 1);
    await page.evaluate((i) => window.__showcase.go(i), from);
    for (const id of ids) {
      await expect(show).toHaveAttribute("data-current", id);
      await expect(show).toHaveAttribute("data-loaded", new RegExp(`(^| )${id}( |$)`), { timeout: 20000 });
      if (id !== ids.at(-1)) await show.locator("[data-next]").click();
    }
    await expect.poll(() => page.evaluate((ids) => ids.reduce((sum, id) => sum + (window.__showcase.logos[id] ?? 0), 0), ids), { timeout: 60000 }).toBe(logos);
  });
}

test("home showcase: only the cars in view are downloaded at first; a failed one is tried again", async ({ page }) => {
  const asked = [];
  page.on("request", (r) => /\/models\/.*\.mesh\.json$/.test(r.url()) && asked.push(r.url().split("/").pop()));
  await page.route("**/models/williams-fw26.mesh.json", (route) => route.fulfill({ contentType: "application/json", body: "{" }), { times: 1 });
  await page.goto("/en/");
  const show = page.locator("[data-showcase]");
  await show.scrollIntoViewIfNeeded();
  await expect(show).toHaveAttribute("data-ready", "1", { timeout: 20000 });
  await page.waitForLoadState("networkidle");
  expect(asked[0]).toBe("ferrari-f2004.mesh.json");
  expect(asked.length).toBeLessThanOrEqual(4);
  await show.locator("[data-next]").click();
  await expect(show).toHaveAttribute("data-loaded", /williams-fw26/, { timeout: 20000 });
});

test("R25: the drawing renders, a click takes the front wing off, Esc puts it back", async ({ page }) => {
  await page.goto("/en/renault-r25/");
  const stage = page.locator(".f-stage");
  await expect(stage.locator("svg.f-back")).toBeVisible();
  expect(await stage.locator(".it").count()).toBeGreaterThan(150);
  await stage.scrollIntoViewIfNeeded();
  await page.locator('.f-part[data-group="frontWing"]').click();
  await expect(stage).toHaveAttribute("data-selected", "frontWing");
  await expect(stage).toHaveAttribute("data-open", "1", { timeout: 4000 });
  await page.keyboard.press("Escape");
  await expect(stage).toHaveAttribute("data-open", "0", { timeout: 4000 });
});

test("R25: the engine's second click opens the Renault RS25 page", async ({ page }) => {
  await page.goto("/tr/renault-r25/");
  const stage = page.locator(".f-stage");
  await page.locator('.f-part[data-group="engine"]').click();
  await expect(stage).toHaveAttribute("data-open", "1", { timeout: 6000 });
  await page.locator('.f-part[data-group="engine"]').click();
  await expect(page).toHaveURL(/\/tr\/renault-rs25\/$/);
});

test("R25 3D: renders in its blue and yellow livery, a part comes off, clicks across the canvas do not throw", async ({ page }) => {
  await page.goto("/en/renault-r25/");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await expect(view).toHaveAttribute("data-cutaway", "/en/renault-rs25/");
  const canvas = view.locator("canvas");
  // The canvas has drawn both livery colours, not just the backdrop.
  const seen = await canvas.evaluate((c) => {
    const probe = document.createElement("canvas");
    probe.width = 96;
    probe.height = 54;
    const g = probe.getContext("2d");
    g.drawImage(c, 0, 0, 96, 54);
    const d = g.getImageData(0, 0, 96, 54).data;
    let blue = 0, yellow = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 2] > 90 && d[i + 2] > d[i] * 1.6 && d[i + 2] > d[i + 1] * 1.05) blue++;
      if (d[i] > 120 && d[i + 1] > 90 && d[i + 2] < d[i + 1] * 0.6) yellow++;
    }
    return { blue, yellow };
  });
  expect(seen.blue).toBeGreaterThan(5);
  expect(seen.yellow).toBeGreaterThan(5);
  await view.locator('[data-group3d="rearWing"]').click();
  await expect(view).toHaveAttribute("data-open", "1", { timeout: 5000 });
  await page.keyboard.press("Escape");
  await expect(view).toHaveAttribute("data-open", "0", { timeout: 5000 });
  const box = await canvas.boundingBox();
  for (let i = 1; i < 8; i++) for (let j = 1; j < 5; j++) await page.mouse.click(box.x + (box.width * i) / 8, box.y + (box.height * j) / 5);
  await page.keyboard.press("Space");
});

test("R25: published figures and the 2005 rules are on the page", async ({ page }) => {
  await page.goto("/en/renault-r25/");
  const main = page.locator("main");
  await expect(main).toContainText("3,100 mm; tracks 1,450 mm front, 1,400 mm rear");
  await expect(main).toContainText("front wing 50 mm higher, rear wing 150 mm further forward");
  await page.goto("/tr/renault-r25/");
  await expect(page.locator("main")).toContainText("3.100 mm");
});

test("R25 gallery: credited photographs", async ({ page }) => {
  await page.goto("/en/renault-r25/");
  const gallery = page.locator("[data-gallery]");
  await gallery.scrollIntoViewIfNeeded();
  await expect(gallery.locator("[data-slide]")).toHaveCount(13);
  await expect(gallery.locator("[data-slide]").first().locator(".credit")).toContainText("CC BY-SA 4.0");
});

test("Renault RS25: a 72° V10, a group comes off, a part explains itself", async ({ page }) => {
  await page.goto("/en/renault-rs25/");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await expect(view).toContainText("72° V10");
  await view.locator('[data-group3d="airbox"]').click();
  await expect(view).toHaveAttribute("data-open", /[1-9]/, { timeout: 6000 });
  await view.locator('[data-label="tailpipe"]').hover();
  await expect(view.locator("[data-readout3d]")).toContainText("swan neck");
});

test("sources page lists the R25's logos with their licences", async ({ page }) => {
  await page.goto("/en/sources/");
  const main = page.locator("main");
  await expect(main).toContainText("Mild Seven (Japan Tobacco)");
  await expect(main).toContainText("Telefonica-Logo.svg");
});

test("phone: one-line menu, the model above the introduction, touch wording", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phone layout");
  await page.goto("/en/mercedes-w17/");
  const tops = await page.locator(".site-head nav a").evaluateAll((links) => links.map((a) => Math.round(a.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBe(1);
  const model = await page.locator(".car3d-canvas").boundingBox();
  const intro = await page.locator(".machine-top .lede").boundingBox();
  expect(model.y).toBeLessThan(500);
  expect(intro.y).toBeGreaterThan(model.y + model.height);
  await expect(page.locator(".car3d-hint.for-touch")).toBeVisible();
  await expect(page.locator(".car3d-hint.for-mouse")).toBeHidden();
});
