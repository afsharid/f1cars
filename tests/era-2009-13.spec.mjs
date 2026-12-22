import { expect, test } from "@playwright/test";

// The 2009–13 cars (2.4 V8 with KERS, the 2009 aero rules): each car's drawing, 3D model, engine, systems,
// logos, figures and gallery. A clean console is part of passing, as in smoke.spec.mjs.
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
    slug: "brawn-bgp001",
    engine: "mercedes-fo108w",
    systems: ["gearbox", "steering", "frontwing", "rearwing", "sidepods", "floor"],
    logos: 56,
    photos: 12,
    // Paints the 3D canvas must show besides the backdrop: white bodywork and the fluorescent stripe.
    paint: (r, g, b) => g > 150 && r > 120 && b < g * 0.55,
    figures: { en: ["3,180 mm; tracks 1,470 mm front, 1,405 mm rear", "rear wing 750 mm wide and 950 mm high", "a second, shorter deck over the diffuser"], tr: ["3.180 mm", "çift difüzör"] },
    engineText: { rest: "90° V8", label: "tailpipe", says: "through the top of the bodywork" },
    sources: ["Brawn GP logo.svg", "MIG (MIG Investments, migfx.com) and Henri Lloyd"],
  },
  {
    slug: "redbull-rb7",
    engine: "renault-rs27",
    systems: ["gearbox", "steering", "frontwing", "rearwing", "sidepods", "floor"],
    logos: 21,
    photos: 10,
    // The yellow of the nose and airbox against the dark blue.
    paint: (r, g, b) => r > 170 && g > 130 && b < 90,
    figures: { en: ["the gas ran in a pipe along the floor and left level with the rear tyres", "Magneti Marelli, under the fuel cell", "pull rods at the rear"], tr: ["Magneti Marelli", "3.380 mm"] },
    engineText: { rest: "KERS", label: "kers", says: "about 82 hp" },
    sources: ["Logo of Red bull.svg", "The charging bulls are artwork with no freely licensed copy"],
  },
  {
    slug: "mclaren-mp4-27",
    engine: "mercedes-fo108z",
    systems: ["gearbox", "steering", "frontwing", "rearwing", "sidepods", "floor"],
    logos: 9,
    photos: 9,
    // Vodafone's red against the chrome silver.
    paint: (r, g, b) => r > 150 && g < 80 && b < 90,
    figures: { en: ["no step: the 2012 rules set the nose at most 550 mm high", "McLaren kept it in one smooth slope by lowering the whole chassis", "tailpipes in a set zone, much higher than in 2011"], tr: ["basamaksız", "3.360 mm"] },
    engineText: { rest: "KERS", label: "tailpipe", says: "on the sidepod's top" },
    sources: ["Vodafone logo 2017.svg", "the 2012 car carried the earlier, shaded version"],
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
    await expect(stage).toHaveAttribute("data-open", "1", { timeout: 6000 });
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

  test(`${car.engine}: a 2.4 V8, a group comes off, a part explains itself`, async ({ page }) => {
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

test("BGP 001: the double diffuser's upper deck is on the gearbox page, and the floor page points to it", async ({ page }) => {
  await page.goto("/en/brawn-bgp001-gearbox/");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await view.locator('[data-label="deck"]').hover();
  await expect(view.locator("[data-readout3d]")).toContainText("Court of Appeal");
  await page.goto("/tr/brawn-bgp001-floor/");
  await expect(page.locator("main")).toContainText("şanzıman sayfasına");
});

test("BGP 001 steering wheel: the front flap button explains the 2009 rule", async ({ page }) => {
  await page.goto("/en/brawn-bgp001-steering/");
  const view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await view.locator('[data-label="wing"]').hover();
  await expect(view.locator("[data-readout3d]")).toContainText("new in 2009");
});

test("RB7: the rear wing's DRS and the steering wheel's DRS and KERS buttons explain the 2011 rules", async ({ page }) => {
  await page.goto("/en/redbull-rb7-rearwing/");
  let view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await view.locator('[data-label="drs"]').hover();
  await expect(view.locator("[data-readout3d]")).toContainText("DRS button");
  await page.goto("/en/redbull-rb7-steering/");
  view = page.locator("[data-car3d]");
  await view.scrollIntoViewIfNeeded();
  await expect(view).toHaveAttribute("data-ready", "1", { timeout: 30000 });
  await view.locator('[data-label="kers"]').hover();
  await expect(view.locator("[data-readout3d]")).toContainText("stored under braking");
});

test("MP4-27: the stepless nose is explained on the car and front-wing pages, in both languages", async ({ page }) => {
  await page.goto("/en/mclaren-mp4-27/");
  await expect(page.locator("main")).toContainText("stepped \"platypus\" nose");
  await page.goto("/tr/mclaren-mp4-27/");
  await expect(page.locator("main")).toContainText("ornitorenk");
  await page.goto("/en/mclaren-mp4-27-frontwing/");
  await expect(page.locator("main")).toContainText("smooth, stepless nose");
});
