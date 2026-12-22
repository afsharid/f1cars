import { expect, test } from "@playwright/test";

// The 2014–16 turbo hybrid era: the Mercedes F1 W05 Hybrid and its PU106A Hybrid. A clean console is part of passing.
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

test("W05: the drawing renders, a click takes the front wing off, Esc puts it back", async ({ page }) => {
  await page.goto("/en/mercedes-w05/");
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

test("W05: the caption names the split turbo, and the engine's second click opens the PU106A page", async ({ page }) => {
  await page.goto("/tr/mercedes-w05/");
  const stage = page.locator(".f-stage");
  await expect(page.locator(".iso-caption")).toContainText("kompresör motorun önünde");
  await page.locator('.f-part[data-group="engine"]').click();
  // The rear wing comes off first, then the power unit: one or two pieces are out.
  await expect(stage).toHaveAttribute("data-open", /^[12]$/, { timeout: 6000 });
  await page.locator('.f-part[data-group="engine"]').click();
  await expect(page).toHaveURL(/\/tr\/mercedes-pu106a\/$/);
});

test("W05 3D: silver with Petronas teal, a part comes off, clicks across the canvas do not throw", async ({ page }) => {
  await page.goto("/en/mercedes-w05/?view=60,22");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await expect(view).toHaveAttribute("data-cutaway", "/en/mercedes-pu106a/");
  const canvas = view.locator("canvas");
  // Teal: green and blue well above red.
  expect(await countPixels(canvas, "g > 90 && b > 80 && g > r * 1.6 && b > r * 1.4")).toBeGreaterThan(5);
  // Silver: light and nearly grey.
  expect(await countPixels(canvas, "r > 150 && Math.abs(r - g) < 18 && Math.abs(g - b) < 22")).toBeGreaterThan(20);
  await view.locator('[data-group3d="rearWing"]').click();
  await expect(view).toHaveAttribute("data-open", "1", { timeout: 5000 });
  await page.keyboard.press("Escape");
  await expect(view).toHaveAttribute("data-open", "0", { timeout: 5000 });
  const box = await canvas.boundingBox();
  for (let i = 1; i < 8; i++) for (let j = 1; j < 5; j++) await page.mouse.click(box.x + (box.width * i) / 8, box.y + (box.height * j) / 5);
  await page.keyboard.press("Space");
});

test("W05: published figures, the 2014 rules and the unpublished wheelbase are on the page", async ({ page }) => {
  await page.goto("/en/mercedes-w05/");
  const main = page.locator("main");
  await expect(main).toContainText("4,800 × 1,800 × 950 mm as published");
  await expect(main).toContainText("front wing 1,650 mm wide (from 1,800 mm); no beam wing");
  await expect(main).toContainText("19 races, 16 wins");
  await expect(main).toContainText("not published; measured on a photograph of the car from above: a wheelbase of about 3,520 mm");
  await page.goto("/tr/mercedes-w05/");
  await expect(page.locator("main")).toContainText("4.800 × 1.800 × 950 mm");
});

test("W05 gallery: credited photographs", async ({ page }) => {
  await page.goto("/en/mercedes-w05/");
  const gallery = page.locator("[data-gallery]");
  await gallery.scrollIntoViewIfNeeded();
  await expect(gallery.locator("[data-slide]")).toHaveCount(15);
  await expect(gallery.locator("[data-slide]").first().locator(".credit")).toContainText("CC BY 2.0");
});

test("W05: its 2014 logos sit on the 3D model as decals; ?logos=0 leaves them off", async ({ page }) => {
  await page.goto("/en/mercedes-w05/");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-logos", "60", { timeout: 30000 });
  await page.goto("/en/mercedes-w05/?logos=0");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await page.waitForTimeout(1500);
  await expect(view).not.toHaveAttribute("data-logos", /.+/);
});

test("Mercedes PU106A: a V6 with its turbo split front and rear, the hybrid parts explain themselves", async ({ page }) => {
  await page.goto("/en/mercedes-pu106a/");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await expect(view).toContainText("90° V6 turbo hybrid");
  // The split turbo: the compressor at the front of the engine, the turbine behind the block.
  const turbo = await page.evaluate(async () => {
    const parts = (await (await fetch("/models/mercedes-pu106a.mesh.json")).json()).parts;
    const x = (name) => parts.find((p) => p.name === name).F.o[0];
    return { compressor: x("turbo.compressor"), turbine: x("turbo.turbine"), mguh: x("mguh.motor"), primaries: parts.filter((p) => /^exhaust[NF]\.primary$/.test(p.name)).length };
  });
  expect(turbo.compressor).toBeGreaterThan(-10);
  expect(turbo.turbine).toBeLessThan(-45);
  expect(turbo.mguh).toBeLessThan(turbo.compressor);
  expect(turbo.mguh).toBeGreaterThan(turbo.turbine);
  expect(turbo.primaries).toBe(6);
  await view.locator('[data-group3d="airbox"]').click();
  await expect(view).toHaveAttribute("data-open", /[1-9]/, { timeout: 6000 });
  await view.locator('[data-label="mguh"]').first().hover();
  await expect(view.locator("[data-readout3d]")).toContainText("MGU-H");
  await page.goto("/tr/mercedes-pu106a/");
  await expect(page.locator("main")).toContainText("80 × 53 mm");
});

test("W05 system pages: the eight-speed gearbox and the rear wing without a beam wing", async ({ page }) => {
  await page.goto("/en/mercedes-w05-gearbox/");
  await expect(page.locator("main")).toContainText("8 forward + reverse");
  await page.goto("/en/mercedes-w05-rearwing/");
  await expect(page.locator("main")).toContainText("no beam wing (banned from 2014)");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await page.goto("/en/mercedes-w05/");
  for (const slug of ["mercedes-pu106a", "mercedes-w05-gearbox", "mercedes-w05-steering", "mercedes-w05-frontwing", "mercedes-w05-rearwing", "mercedes-w05-sidepods", "mercedes-w05-floor"]) await expect(page.locator(`main a[href="/en/${slug}/"]`).first()).toBeVisible();
});

test("sources page lists the W05's logos with their licences", async ({ page }) => {
  await page.goto("/en/sources/");
  const main = page.locator("main");
  await expect(main).toContainText("Petronas Logo.svg");
  await expect(main).toContainText("Logo-Swissquote.svg");
});

// The Williams FW36: the same Mercedes power unit as a customer, the Martini livery.
test("FW36: the drawing renders, a click takes the rear wing off; the engine's second click opens the shared PU106A page", async ({ page }) => {
  await page.goto("/en/williams-fw36/");
  const stage = page.locator(".f-stage");
  await expect(stage.locator("svg.f-back")).toBeVisible();
  expect(await stage.locator(".it").count()).toBeGreaterThan(150);
  await stage.scrollIntoViewIfNeeded();
  await page.locator('.f-part[data-group="rearWing"]').click();
  await expect(stage).toHaveAttribute("data-open", "1", { timeout: 4000 });
  await page.keyboard.press("Escape");
  await expect(stage).toHaveAttribute("data-open", "0", { timeout: 4000 });
  await page.locator('.f-part[data-group="engine"]').click();
  await expect(stage).toHaveAttribute("data-open", /^[12]$/, { timeout: 6000 });
  await page.locator('.f-part[data-group="engine"]').click();
  await expect(page).toHaveURL(/\/en\/mercedes-pu106a\/$/);
});

test("FW36 3D: white with the Martini stripes, its 2014 logos, the PU106A in its links", async ({ page }) => {
  await page.goto("/en/williams-fw36/?view=60,22");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await expect(view).toHaveAttribute("data-cutaway", "/en/mercedes-pu106a/");
  const canvas = view.locator("canvas");
  expect(await countPixels(canvas, "r > 200 && g > 200 && b > 200")).toBeGreaterThan(20);
  // The stripes are part of the livery's artwork: they show once the logos are on.
  await expect(view).toHaveAttribute("data-logos", "68", { timeout: 30000 });
  expect(await countPixels(canvas, "r > 150 && g < 80 && b < 80")).toBeGreaterThan(0);
  await expect(page.locator('main a[href="/en/mercedes-pu106a/"]').first()).toBeVisible();
  for (const slug of ["williams-fw36-gearbox", "williams-fw36-steering", "williams-fw36-frontwing", "williams-fw36-rearwing", "williams-fw36-sidepods", "williams-fw36-floor"]) await expect(page.locator(`main a[href="/en/${slug}/"]`).first()).toBeVisible();
});

test("FW36: the measured proportions, the record and the Martini livery are on the page", async ({ page }) => {
  await page.goto("/en/williams-fw36/");
  const main = page.locator("main");
  await expect(main).toContainText("measured on a side photograph: a wheelbase of about 3,430 mm");
  await expect(main).toContainText("1 pole (Felipe Massa, Austria), 9 podiums");
  await expect(main).toContainText("the first Martini livery on a Formula One car since the Lotus 80 of 1979");
  await page.goto("/tr/williams-fw36/");
  await expect(page.locator("main")).toContainText("3.430 mm");
  await page.goto("/en/williams-fw36-gearbox/");
  await expect(page.locator("main")).toContainText("8 forward + reverse");
  await page.goto("/en/sources/");
  await expect(page.locator("main")).toContainText("Genworth logo.svg");
});

// The Ferrari SF16-H and its 061: 2016, separate wastegate pipes, push rods at the front again.
test("SF16-H: the drawing renders, a click takes the front wing off; the engine's second click opens the 061 page", async ({ page }) => {
  await page.goto("/tr/ferrari-sf16h/");
  const stage = page.locator(".f-stage");
  await expect(stage.locator("svg.f-back")).toBeVisible();
  expect(await stage.locator(".it").count()).toBeGreaterThan(150);
  await stage.scrollIntoViewIfNeeded();
  await page.locator('.f-part[data-group="frontWing"]').click();
  await expect(stage).toHaveAttribute("data-open", "1", { timeout: 4000 });
  await page.keyboard.press("Escape");
  await expect(stage).toHaveAttribute("data-open", "0", { timeout: 4000 });
  await page.locator('.f-part[data-group="engine"]').click();
  await expect(stage).toHaveAttribute("data-open", /^[12]$/, { timeout: 6000 });
  await page.locator('.f-part[data-group="engine"]').click();
  await expect(page).toHaveURL(/\/tr\/ferrari-061\/$/);
});

test("SF16-H 3D: Ferrari red with white, its 2016 logos, a part comes off", async ({ page }) => {
  await page.goto("/en/ferrari-sf16h/?view=60,22");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await expect(view).toHaveAttribute("data-cutaway", "/en/ferrari-061/");
  const canvas = view.locator("canvas");
  expect(await countPixels(canvas, "r > 120 && r > g * 2.2 && r > b * 2.2")).toBeGreaterThan(20);
  await expect(view).toHaveAttribute("data-logos", "23", { timeout: 30000 });
  await view.locator('[data-group3d="rearWing"]').click();
  await expect(view).toHaveAttribute("data-open", "1", { timeout: 5000 });
  await page.keyboard.press("Escape");
  await expect(view).toHaveAttribute("data-open", "0", { timeout: 5000 });
});

test("SF16-H: measured proportions, the 2016 rules, the suspension change and the record are on the page", async ({ page }) => {
  await page.goto("/en/ferrari-sf16h/");
  const main = page.locator("main");
  await expect(main).toContainText("measured on a side photograph: a wheelbase of about 3,350 mm");
  await expect(main).toContainText("pushrods, after four seasons of pull rods");
  await expect(main).toContainText("the wastegate's gas through its own tailpipes");
  await expect(main).toContainText("21 races, no wins, no poles, 11 podiums");
  await page.goto("/tr/ferrari-sf16h/");
  await expect(page.locator("main")).toContainText("3.350 mm");
  for (const slug of ["ferrari-061", "ferrari-sf16h-gearbox", "ferrari-sf16h-steering", "ferrari-sf16h-frontwing", "ferrari-sf16h-rearwing", "ferrari-sf16h-sidepods", "ferrari-sf16h-floor"]) await expect(page.locator(`main a[href="/tr/${slug}/"]`).first()).toBeVisible();
});

test("Ferrari 061: the turbo behind the block, its wastegate pipes, the layout marked representative", async ({ page }) => {
  await page.goto("/en/ferrari-061/");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  const turbo = await page.evaluate(async () => {
    const parts = (await (await fetch("/models/ferrari-061.mesh.json")).json()).parts;
    const x = (name) => parts.find((p) => p.name === name).F.o[0];
    return { compressor: x("turbo.compressor"), turbine: x("turbo.turbine"), block: Math.min(...parts.filter((p) => p.name === "block.crankcase").map((p) => p.F.o[0])), wg: parts.filter((p) => /wgpipe$/.test(p.name)).length };
  });
  expect(turbo.turbine).toBeLessThan(-36);
  expect(turbo.compressor).toBeLessThan(turbo.turbine);
  expect(turbo.wg).toBe(2);
  await expect(page.locator("main")).toContainText("not published; drawn conventionally");
  await view.locator('[data-group3d="turbo"]').click();
  await expect(view).toHaveAttribute("data-open", /[1-9]/, { timeout: 6000 });
});
