import { expect, test } from "@playwright/test";

// The 2026 cars (a wheelbase of 3,400 mm and a width of 1,900 mm, a flatter floor, three-element wings whose flaps move
// for Straight Mode, no beam wing, spoked rims inside an annular disc; 1.6 V6 turbo hybrids with a 350 kW MGU-K, no
// MGU-H, on sustainable fuel): each car's drawing, 3D model, power unit, systems, logos, figures and gallery. A clean
// console is part of passing, as in smoke.spec.mjs.
test.beforeEach(async ({ page }, info) => {
  info.errors = [];
  page.on("console", (message) => message.type() === "error" && info.errors.push(message.text()));
  page.on("pageerror", (error) => info.errors.push(String(error)));
});
test.afterEach(async ({}, info) => {
  expect(info.errors, "console errors").toEqual([]);
});

const CARS = [
  {
    slug: "mercedes-w17",
    engine: "mercedes-m17",
    systems: ["gearbox", "steering", "frontwing", "rearwing", "sidepods", "floor"],
    logos: 35,
    photos: 12,
    // The Petronas green line and the silver nose on the black car: count the silver.
    paint: (r, g, b) => r > 150 && g > 150 && b > 150 && Math.abs(r - b) < 25 && r < 235,
    figures: { en: ["12 wins (Antonelli in China, Japan, Miami, Canada, Monaco, Belgium, Italy, Spain and the United States, Russell in Australia, Austria and Azerbaijan)", "under 5,505 × 1,900 × 970 mm", "3,400 mm, the 2026 rules' maximum", "the MGU-H gone, the MGU-K up from 120 to 350 kW"], tr: ["607 puan", "aktif aerodinamik", "MGU-K 120'den 350 kW'a çıktı"] },
    engineText: { rest: "350 kW MGU-K, no MGU-H", label: "mguk", says: "nearly three times 2025's 120 kW" },
    sources: ["CrowdStrike logo.svg", "INEOS logo.svg"],
  },
];

for (const car of CARS) {
  test(`${car.slug}: the drawing renders, a click takes the front wing off, Esc puts it back`, async ({ page }) => {
    await page.goto(`/en/${car.slug}/`);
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

  test(`${car.slug}: the engine's second click opens the ${car.engine} page`, async ({ page }) => {
    await page.goto(`/tr/${car.slug}/`);
    const stage = page.locator(".f-stage");
    await page.locator('.f-part[data-group="engine"]').click();
    // The rear wing comes off first, then the engine: one or two pieces are out.
    await expect(stage).toHaveAttribute("data-open", /^[12]$/, { timeout: 6000 });
    await page.locator('.f-part[data-group="engine"]').click();
    await expect(page).toHaveURL(new RegExp(`/tr/${car.engine}/$`));
  });

  test(`${car.slug} 3D: renders in its livery, a part comes off, clicks across the canvas do not throw`, async ({ page }) => {
    await page.goto(`/en/${car.slug}/`);
    const view = page.locator("[data-car3d]");
    await view.scrollIntoViewIfNeeded();
    await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
    await expect(view).toHaveAttribute("data-cutaway", `/en/${car.engine}/`);
    const canvas = view.locator("canvas");
    const seen = await canvas.evaluate((c, test) => {
      const paint = new Function("r", "g", "b", `return (${test})(r, g, b);`);
      const probe = document.createElement("canvas");
      probe.width = 160;
      probe.height = 90;
      const g = probe.getContext("2d");
      g.drawImage(c, 0, 0, 160, 90);
      const d = g.getImageData(0, 0, 160, 90).data;
      let n = 0;
      for (let i = 0; i < d.length; i += 4) if (paint(d[i], d[i + 1], d[i + 2])) n++;
      return n;
    }, car.paint.toString());
    expect(seen).toBeGreaterThan(5);
    await view.locator('[data-group3d="rearWing"]').click();
    await expect(view).toHaveAttribute("data-open", "1", { timeout: 5000 });
    await page.keyboard.press("Escape");
    await expect(view).toHaveAttribute("data-open", "0", { timeout: 5000 });
    const box = await canvas.boundingBox();
    for (let i = 1; i < 8; i++) for (let j = 1; j < 5; j++) await page.mouse.click(box.x + (box.width * i) / 8, box.y + (box.height * j) / 5);
    await page.keyboard.press("Space");
  });

  test(`${car.slug}: its page links to its engine and every system`, async ({ page }) => {
    await page.goto(`/tr/${car.slug}/`);
    for (const slug of [car.engine, ...car.systems.map((s) => `${car.slug}-${s}`)]) await expect(page.locator(`a[href="/tr/${slug}/"]`).first()).toBeAttached();
  });

  test(`${car.slug}: its season's logos sit on the 3D model; ?logos=0 leaves them off`, async ({ page }) => {
    await page.goto(`/en/${car.slug}/`);
    let view = page.locator("[data-car3d]");
    await view.scrollIntoViewIfNeeded();
    await expect(view).toHaveAttribute("data-logos", String(car.logos), { timeout: 30000 });
    await page.goto(`/en/${car.slug}/?logos=0`);
    view = page.locator("[data-car3d]");
    await view.scrollIntoViewIfNeeded();
    await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
    await page.waitForTimeout(1500);
    await expect(view).not.toHaveAttribute("data-logos", /.+/);
  });

  test(`${car.slug}: published figures and the era's rules are on the page, in both languages`, async ({ page }) => {
    for (const lang of ["en", "tr"]) {
      await page.goto(`/${lang}/${car.slug}/`);
      const main = page.locator("main");
      for (const text of car.figures[lang]) await expect(main).toContainText(text);
    }
  });

  test(`${car.slug} gallery: credited photographs`, async ({ page }) => {
    await page.goto(`/en/${car.slug}/`);
    const gallery = page.locator("[data-gallery]");
    await gallery.scrollIntoViewIfNeeded();
    await expect(gallery.locator("[data-slide]")).toHaveCount(car.photos);
    await expect(gallery.locator("[data-slide]").first().locator(".credit")).toContainText(/CC BY/);
  });

  test(`${car.engine}: a 2026 V6 turbo hybrid without an MGU-H, a group comes off, a part explains itself`, async ({ page }) => {
    await page.goto(`/en/${car.engine}/`);
    const view = page.locator("[data-car3d]");
    await view.scrollIntoViewIfNeeded();
    await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
    await expect(view).toContainText(car.engineText.rest);
    await expect(view.locator('[data-group3d="mguh"]')).toHaveCount(0);
    await view.locator('[data-group3d="airbox"]').click();
    await expect(view).toHaveAttribute("data-open", /[1-9]/, { timeout: 6000 });
    await view.locator(`[data-label="${car.engineText.label}"]`).hover();
    await expect(view.locator("[data-readout3d]")).toContainText(car.engineText.says);
  });

  for (const system of car.systems) {
    test(`${car.slug}-${system}: 3D model loads and a group comes off`, async ({ page }) => {
      await page.goto(`/en/${car.slug}-${system}/`);
      const view = page.locator("[data-car3d]");
      await view.scrollIntoViewIfNeeded();
      await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
      await view.locator("[data-group3d]").first().click();
      await expect(view).not.toHaveAttribute("data-open", "0", { timeout: 6000 });
      const box = await view.locator("canvas").first().boundingBox();
      for (let i = 1; i < 8; i++) for (let j = 1; j < 5; j++) await page.mouse.click(box.x + (box.width * i) / 8, box.y + (box.height * j) / 5);
      await page.keyboard.press("Space");
    });
  }

  test(`sources page lists the ${car.slug} logos with their licences`, async ({ page }) => {
    await page.goto("/en/sources/");
    for (const text of car.sources) await expect(page.locator("main")).toContainText(text);
  });
}

test("W17: the 2026 rules' active wings, the flatter floor and the M17 without an MGU-H are explained, in both languages", async ({ page }) => {
  await page.goto("/en/mercedes-w17-rearwing/");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await view.locator('[data-label="brace"]').hover();
  await expect(view.locator("[data-readout3d]")).toContainText("where the beam wing was until 2025");
  await expect(page.locator("main")).toContainText("drop the flap into Straight Mode in under 400 ms");
  await page.goto("/tr/mercedes-w17-frontwing/");
  await expect(page.locator("main")).toContainText("Düz Modu");
  await page.goto("/en/mercedes-w17-floor/");
  await expect(page.locator("main")).toContainText("may rise only to 165 mm at its exit");
  await page.goto("/en/mercedes-m17/");
  await expect(page.locator("main")).toContainText("the MGU-H gone from the turbo shaft");
  await page.goto("/en/mercedes-w17/");
  await expect(page.locator(".iso-caption")).toContainText("whether the M17 keeps that layout is not published");
});
