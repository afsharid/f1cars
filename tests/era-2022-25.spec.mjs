import { expect, test } from "@playwright/test";

// The 2022–25 ground-effect cars (Venturi tunnels under the floor, 18 in wheels with covers, a four-element front
// wing joined to the nose, a beam wing; 1.6 V6 turbo hybrids on E10, frozen): each car's drawing, 3D model, power
// unit, systems, logos, figures and gallery. A clean console is part of passing, as in smoke.spec.mjs.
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
    slug: "ferrari-f1-75",
    engine: "ferrari-066-7",
    systems: ["gearbox", "steering", "frontwing", "rearwing", "sidepods", "floor"],
    logos: 36,
    photos: 12,
    // Ferrari red.
    paint: (r, g, b) => r > 150 && g < 60 && b < 60,
    figures: { en: ["the model uses the 3,600 mm the rules allow at most", "the floor's underside shaped into two Venturi tunnels", "18 in wheels with covers and over-wheel winglets", "4 wins (Leclerc in Bahrain, Australia and Austria, Sainz in Britain)"], tr: ["iki Venturi tüneli", "kapaklı ve üst kanatçıklı 18 inç jantlar", "554 puan"] },
    engineText: { rest: "90° V6", label: "compressor", says: "Ferrari alone kept the turbo's halves together" },
    sources: ["Ray-Ban logo.svg", "Banco santander logo.svg"],
  },
  {
    slug: "redbull-rb19",
    engine: "honda-rbpth001",
    systems: ["gearbox", "steering", "frontwing", "rearwing", "sidepods", "floor"],
    logos: 41,
    photos: 12,
    // The matt dark blue (the yellow nose tip is too small to count on a phone).
    paint: (r, g, b) => b > r + 10 && b > g && r < 70 && b > 45 && b < 120,
    figures: { en: ["21 wins (Verstappen 19, Pérez 2)", "the floor edges raised 15 mm and the diffuser throat 10 mm", "pull rods at the front, pushrods at the rear", "built by Honda Racing Corporation under the Red Bull Powertrains name"], tr: ["22 yarışta 21 galibiyet", "aşağı akış", "çekme, arkada itme çubukları"] },
    engineText: { rest: "90° V6", label: "block", says: "modified for E10" },
    sources: ["Bybit Logo.svg", "Square Cash app logo.svg"],
  },
  {
    slug: "mclaren-mcl38",
    engine: "mercedes-m15",
    systems: ["gearbox", "steering", "frontwing", "rearwing", "sidepods", "floor"],
    logos: 35,
    photos: 12,
    // Papaya orange.
    paint: (r, g, b) => r > 200 && g > 90 && g < 170 && b < 70,
    figures: { en: ["6 wins (Norris in Miami, Zandvoort, Singapore and Abu Dhabi, Piastri in Hungary and Baku)", "the deep \"waterslide\" channel along its top", "pull rods at the front, pushrods at the rear", "798 kg at least without fuel"], tr: ["666 puan", "su kaydırağı", "önde çekme, arkada itme çubukları"] },
    engineText: { rest: "90° V6", label: "shield", says: "wraps the turbine's top" },
    sources: ["OKX logo.svg", "Google Chrome icon (February 2022).svg"],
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

test("MCL38: the waterslide sidepods, the mini-DRS and the customer M15 are explained, in both languages", async ({ page }) => {
  await page.goto("/en/mclaren-mcl38-sidepods/");
  await expect(page.locator("main")).toContainText("brought to the MCL60 at Singapore 2023");
  await page.goto("/tr/mclaren-mcl38-rearwing/");
  await expect(page.locator("main")).toContainText("mini-DRS");
  await page.goto("/en/mercedes-m15/");
  await expect(page.locator("main")).toContainText("the first customer engine to do so since Brawn's in 2009");
  await page.goto("/en/mclaren-mcl38/");
  await expect(page.locator(".iso-caption")).toContainText("the 3D model above carries the car's 2024 sponsor logos and the anthracite engine cover");
});

test("RB19: the downwash sidepods, the 2023 floor and the Honda RBPT unit are explained, in both languages", async ({ page }) => {
  await page.goto("/en/redbull-rb19-sidepods/");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await view.locator('[data-label="pod"]').hover();
  await expect(view.locator("[data-readout3d]")).toContainText('its top ramps down to the floor (the "downwash")');
  await expect(page.locator("main")).toContainText("The Ferrari F1-75 took the opposite road, scooping its tops into a channel");
  await page.goto("/tr/redbull-rb19-floor/");
  await expect(page.locator("main")).toContainText("taban kenarları 15 mm, difüzör boğazı 10 mm yükseltildi");
  await page.goto("/en/honda-rbpth001/");
  await expect(page.locator("main")).toContainText("built and run by Honda Racing Corporation under the Red Bull Powertrains name");
  await page.goto("/en/legal/");
  await expect(page.locator("main")).toContainText("Red Bull Powertrains");
});

test("F1-75: the tunnels, porpoising and the bathtub sidepods are explained on its pages, in both languages", async ({ page }) => {
  await page.goto("/en/ferrari-f1-75-floor/");
  let view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await view.locator('[data-label="fence"]').hover();
  await expect(view.locator("[data-readout3d]")).toContainText("the work the barge boards did until 2021");
  await expect(page.locator("main")).toContainText("the car sinks, the tunnels stall, the car rises, and it bounces along the straight");
  await page.goto("/tr/ferrari-f1-75-floor/");
  await expect(page.locator("main")).toContainText("porpoising");
  await page.goto("/en/ferrari-f1-75-sidepods/");
  await expect(page.locator("main")).toContainText("The Red Bull RB19 took the opposite road: a downwash ramp");
  await page.goto("/tr/ferrari-f1-75-sidepods/");
  await expect(page.locator("main")).toContainText("Küvet");
  await page.goto("/en/ferrari-f1-75-frontwing/");
  await expect(page.locator("main")).toContainText("up to four elements, 1,950 mm wide");
  await page.goto("/en/ferrari-f1-75-rearwing/");
  await expect(page.locator("main")).toContainText("the beam wing is back after eight years");
  await page.goto("/en/ferrari-f1-75/");
  await expect(page.locator(".iso-caption")).toContainText("each behind the cover the rules require, the fronts under their winglets");
});
