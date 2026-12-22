import { expect, test } from "@playwright/test";

// The 2017–21 cars (2,000 mm wide, wider tyres, the 2018 halo, free barge boards; 1.6 V6 turbo hybrids): each
// car's drawing, 3D model, power unit, systems, logos, figures and gallery. A clean console is part of passing, as in
// smoke.spec.mjs.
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
    slug: "mercedes-w08",
    engine: "mercedes-m08",
    systems: ["gearbox", "steering", "frontwing", "rearwing", "sidepods", "floor"],
    logos: 76,
    photos: 12,
    // The Petronas teal against the silver.
    paint: (r, g, b) => g > 120 && b > 110 && r < 90,
    figures: { en: ["cars 2,000 mm wide (from 1,800 mm)", "3,726 mm (en.wikipedia, after F1.com) or 3,760 mm", "none: the cockpit is open, as on every 2017 car"], tr: ["2.000 mm genişlikte", "halo'su yoktu"] },
    engineText: { rest: "90° V6", label: "compressor", says: "front of the engine" },
    sources: ["EPSON-Logo.svg", "Qualcomm Logo pre-2018.svg"],
  },
  {
    slug: "ferrari-sf71h",
    engine: "ferrari-062evo",
    systems: ["gearbox", "steering", "frontwing", "rearwing", "sidepods", "floor"],
    logos: 85,
    photos: 12,
    // Ferrari red.
    paint: (r, g, b) => r > 150 && g < 60 && b < 60,
    figures: { en: ["tracks 1,600 mm front and 1,550 mm rear (F1Technical)", "3,621 mm (en.wikipedia) or 3,678 mm (it.wikipedia)", "compulsory from 2018: a titanium hoop over the cockpit"], tr: ["2018'den beri zorunlu", "1.600, arkada 1.550 mm"] },
    engineText: { rest: "90° V6", label: "compressor", says: "Ferrari did not publish where it sits" },
    sources: ["Ray-Ban logo 2.svg", "UPS Logo Shield 2017.svg"],
  },
  {
    slug: "redbull-rb16b",
    engine: "honda-ra621h",
    systems: ["gearbox", "steering", "frontwing", "rearwing", "sidepods", "floor"],
    logos: 109,
    photos: 12,
    // Red Bull's red against the matt dark blue.
    paint: (r, g, b) => r > 150 && g < 70 && b < 90,
    figures: { en: ["the floor's edge ahead of the rear tyres cut 100 mm inboard into a diagonal", "about 3,650 mm, is measured on a side photograph", "the 2021 drivers' title (Max Verstappen, 395.5 points)"], tr: ["yüksek rake", "3.650 mm"] },
    engineText: { rest: "90° V6", label: "head", says: "narrower valve angle" },
    sources: ["Tezos logo.svg", "Esso textlogo.svg"],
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

  test(`${car.engine}: a 1.6 V6 turbo hybrid, a group comes off, a part explains itself`, async ({ page }) => {
    await page.goto(`/en/${car.engine}/`);
    const view = page.locator("[data-car3d]");
    await view.scrollIntoViewIfNeeded();
    await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
    await expect(view).toContainText(car.engineText.rest);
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

test("W08: the 2017 barge boards and T-wing explain themselves on their pages", async ({ page }) => {
  await page.goto("/en/mercedes-w08-sidepods/");
  let view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await view.locator('[data-label="bargeboard"]').hover();
  await expect(view.locator("[data-readout3d]")).toContainText("with a serrated wing below");
  await page.goto("/tr/mercedes-w08-rearwing/");
  await expect(page.locator("main")).toContainText("T-kanat");
});

test("SF71H: the halo and the 2018 bans are explained on the car and rear-wing pages", async ({ page }) => {
  await page.goto("/en/ferrari-sf71h/");
  await expect(page.locator(".iso-caption")).toContainText("Over the cockpit stands the halo, compulsory from 2018");
  await expect(page.locator("main")).toContainText("on the SF71H painted red, and from the Spanish Grand Prix carrying the mirrors");
  await page.goto("/tr/ferrari-sf71h-rearwing/");
  await expect(page.locator("main")).toContainText("köpekbalığı yüzgecini ve T-kanadı kaldırdı");
});

test("RB16B: the 2021 floor, rake and barge boards are explained, and Honda is in the notices", async ({ page }) => {
  await page.goto("/en/redbull-rb16b-floor/");
  await expect(page.locator("main")).toContainText("its rear high, so the whole floor worked as a larger diffuser");
  await page.goto("/tr/redbull-rb16b-sidepods/");
  await expect(page.locator("main")).toContainText("2022'den itibaren tabana dayalı yeni kurallar onları kaldırdı");
  await page.goto("/en/legal/");
  await expect(page.locator("main")).toContainText("Honda Motor Co.");
});
