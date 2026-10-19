import { expect, test } from "@playwright/test";

// The 2006–08 V8 era: the Ferrari 248 F1 and its Tipo 056. A clean console is part of passing.
test.beforeEach(async ({ page }, info) => {
  info.errors = [];
  page.on("console", (message) => message.type() === "error" && info.errors.push(message.text()));
  page.on("pageerror", (error) => info.errors.push(String(error)));
});
test.afterEach(async ({}, info) => {
  expect(info.errors, "console errors").toEqual([]);
});

// Counts the canvas pixels of a colour, after scaling the 3D view down.
const countPixels = (canvas, test) =>
  canvas.evaluate((c, source) => {
    const match = new Function("r", "g", "b", `return ${source};`);
    const probe = document.createElement("canvas");
    probe.width = 96;
    probe.height = 54;
    const g = probe.getContext("2d");
    g.drawImage(c, 0, 0, 96, 54);
    const d = g.getImageData(0, 0, 96, 54).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) if (match(d[i], d[i + 1], d[i + 2])) n++;
    return n;
  }, test);

test("248 F1: the drawing renders, a click takes the rear wing off, Esc puts it back", async ({ page }) => {
  await page.goto("/en/ferrari-248f1/");
  const stage = page.locator(".f-stage");
  await expect(stage.locator("svg.f-back")).toBeVisible();
  expect(await stage.locator(".it").count()).toBeGreaterThan(150);
  await stage.scrollIntoViewIfNeeded();
  await page.locator('.f-part[data-group="rearWing"]').click();
  await expect(stage).toHaveAttribute("data-selected", "rearWing");
  await expect(stage).toHaveAttribute("data-open", "1", { timeout: 4000 });
  await page.keyboard.press("Escape");
  await expect(stage).toHaveAttribute("data-open", "0", { timeout: 4000 });
});

test("248 F1: the engine's second click opens the Tipo 056 page", async ({ page }) => {
  await page.goto("/tr/ferrari-248f1/");
  const stage = page.locator(".f-stage");
  await page.locator('.f-part[data-group="engine"]').click();
  await expect(stage).toHaveAttribute("data-open", "1", { timeout: 6000 });
  await page.locator('.f-part[data-group="engine"]').click();
  await expect(page).toHaveURL(/\/tr\/ferrari-tipo-056\/$/);
});

test("248 F1 3D: red with white fields, a part comes off, clicks across the canvas do not throw", async ({ page }) => {
  await page.goto("/en/ferrari-248f1/?view=60,22");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await expect(view).toHaveAttribute("data-cutaway", "/en/ferrari-tipo-056/");
  const canvas = view.locator("canvas");
  expect(await countPixels(canvas, "r > 120 && r > g * 2.2 && r > b * 2.2")).toBeGreaterThan(20);
  expect(await countPixels(canvas, "r > 200 && g > 200 && b > 200")).toBeGreaterThan(3);
  await view.locator('[data-group3d="frontWing"]').click();
  await expect(view).toHaveAttribute("data-open", "1", { timeout: 5000 });
  await page.keyboard.press("Escape");
  await expect(view).toHaveAttribute("data-open", "0", { timeout: 5000 });
  const box = await canvas.boundingBox();
  for (let i = 1; i < 8; i++) for (let j = 1; j < 5; j++) await page.mouse.click(box.x + (box.width * i) / 8, box.y + (box.height * j) / 5);
  await page.keyboard.press("Space");
});

test("248 F1: published figures and the 2006 V8 rules are on the page", async ({ page }) => {
  await page.goto("/en/ferrari-248f1/");
  const main = page.locator("main");
  await expect(main).toContainText("3,050 mm; tracks 1,470 mm front, 1,405 mm rear");
  await expect(main).toContainText("3.0-litre V10s replaced by 2.4-litre 90° V8s");
  await expect(main).toContainText("9 wins, 7 poles");
  await page.goto("/tr/ferrari-248f1/");
  await expect(page.locator("main")).toContainText("3.050 mm");
});

test("248 F1 gallery: credited photographs, the Turin #5 car first", async ({ page }) => {
  await page.goto("/en/ferrari-248f1/");
  const gallery = page.locator("[data-gallery]");
  await gallery.scrollIntoViewIfNeeded();
  await expect(gallery.locator("[data-slide]")).toHaveCount(9);
  await expect(gallery.locator("[data-slide]").first()).toContainText("Martini nose");
  await expect(gallery.locator("[data-slide]").first().locator(".credit")).toContainText("CC BY 2.0");
});

test("Ferrari Tipo 056: a 90° V8 set against the V10, a group comes off, a part explains itself", async ({ page }) => {
  await page.goto("/en/ferrari-tipo-056/");
  const main = page.locator("main");
  await expect(main).toContainText("two cylinders fewer");
  await expect(main).toContainText("Tipo 053 (2004): 2,997 cc, 10 cylinders");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await expect(view).toContainText("90° V8");
  // Four exhaust primaries a bank: eight in all (the V10 has ten).
  const primaries = await page.evaluate(async () => (await (await fetch("/models/ferrari-tipo-056.mesh.json")).json()).parts.filter((p) => /^exhaust[NF]\.primary$/.test(p.name)).length);
  expect(primaries).toBe(8);
  await view.locator('[data-group3d="airbox"]').click();
  await expect(view).toHaveAttribute("data-open", /[1-9]/, { timeout: 6000 });
  await view.locator('[data-label="camcover"]').hover();
  await expect(view.locator("[data-readout3d]")).toContainText("the 053's were red");
});

test("sources page lists the 248 F1's logos with their licences", async ({ page }) => {
  await page.goto("/en/sources/");
  const main = page.locator("main");
  await expect(main).toContainText("Martini Logo.svg");
});

test("F2007: the drawing renders, a click takes the front wing off; the engine's second click opens its 2007 V8", async ({ page }) => {
  await page.goto("/tr/ferrari-f2007/");
  const stage = page.locator(".f-stage");
  expect(await stage.locator(".it").count()).toBeGreaterThan(150);
  await page.locator('.f-part[data-group="frontWing"]').click();
  await expect(stage).toHaveAttribute("data-open", "1", { timeout: 4000 });
  await page.keyboard.press("Escape");
  await expect(stage).toHaveAttribute("data-open", "0", { timeout: 4000 });
  await page.locator('.f-part[data-group="engine"]').click();
  await expect(stage).toHaveAttribute("data-open", "1", { timeout: 6000 });
  await page.locator('.f-part[data-group="engine"]').click();
  await expect(page).toHaveURL(/\/tr\/ferrari-tipo-056-2007\/$/);
});

test("F2007 3D: all red, a part comes off", async ({ page }) => {
  await page.goto("/en/ferrari-f2007/?view=60,22");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await expect(view).toHaveAttribute("data-cutaway", "/en/ferrari-tipo-056-2007/");
  expect(await countPixels(view.locator("canvas"), "r > 120 && r > g * 2.2 && r > b * 2.2")).toBeGreaterThan(20);
  await view.locator('[data-group3d="rearWing"]').click();
  await expect(view).toHaveAttribute("data-open", "1", { timeout: 5000 });
});

test("F2007: the longer wheelbase, the 2007 rules and the titles are on the page", async ({ page }) => {
  await page.goto("/en/ferrari-f2007/");
  const main = page.locator("main");
  await expect(main).toContainText("3,135 mm, 85 mm longer than the 248 F1's");
  await expect(main).toContainText("engines limited to 19,000 rpm");
  await expect(main).toContainText("the drivers' title for Kimi Räikkönen");
  await page.goto("/tr/ferrari-f2007/");
  await expect(page.locator("main")).toContainText("3.135 mm");
});

test("F2007 gallery and the 2007 V8 page", async ({ page }) => {
  await page.goto("/en/ferrari-f2007/");
  const gallery = page.locator("[data-gallery]");
  await gallery.scrollIntoViewIfNeeded();
  await expect(gallery.locator("[data-slide]")).toHaveCount(10);
  await page.goto("/en/ferrari-tipo-056-2007/");
  await expect(page.locator("main")).toContainText("frozen by the rules");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
});

test("MP4-23: the drawing renders; the engine's second click opens the Mercedes FO 108V", async ({ page }) => {
  await page.goto("/tr/mclaren-mp4-23/");
  const stage = page.locator(".f-stage");
  expect(await stage.locator(".it").count()).toBeGreaterThan(150);
  await page.locator('.f-part[data-group="engine"]').click();
  await expect(stage).toHaveAttribute("data-open", "1", { timeout: 6000 });
  await page.locator('.f-part[data-group="engine"]').click();
  await expect(page).toHaveURL(/\/tr\/mercedes-fo108v\/$/);
});

test("MP4-23 3D: silver with red-orange, a part comes off", async ({ page }) => {
  await page.goto("/en/mclaren-mp4-23/?view=60,22");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await expect(view).toHaveAttribute("data-cutaway", "/en/mercedes-fo108v/");
  const canvas = view.locator("canvas");
  expect(await countPixels(canvas, "r > 170 && g > 30 && g < 120 && b < 90")).toBeGreaterThan(3);
  expect(await countPixels(canvas, "Math.abs(r - g) < 18 && Math.abs(g - b) < 18 && r > 120 && r < 235")).toBeGreaterThan(20);
  await view.locator('[data-group3d="frontWing"]').click();
  await expect(view).toHaveAttribute("data-open", "1", { timeout: 5000 });
});

test("MP4-23: published figures, the 2008 rules and the unpublished tracks are on the page", async ({ page }) => {
  await page.goto("/en/mclaren-mp4-23/");
  const main = page.locator("main");
  await expect(main).toContainText("4,630 × 1,800 × 950 mm");
  await expect(main).toContainText("3,100 mm; tracks not published");
  await expect(main).toContainText("no traction control");
  await page.goto("/en/mercedes-fo108v/");
  await expect(page.locator("main")).toContainText("representative V8");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
});
