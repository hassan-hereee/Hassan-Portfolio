import { expect, test, type Locator } from "@playwright/test";

// Sample visible ink, independent of backing-store size and particle count.
async function ink(canvas: Locator) {
  return canvas.evaluate((el: HTMLCanvasElement) => {
    const copy = document.createElement("canvas");
    copy.width = 160;
    copy.height = 60;
    const ctx = copy.getContext("2d")!;
    ctx.drawImage(el, 0, 0, copy.width, copy.height);
    const pixels = ctx.getImageData(0, 0, copy.width, copy.height).data;
    let total = 0, floor = 0, pattern = 0;
    for (let i = 3; i < pixels.length; i += 4) {
      const alpha = pixels[i];
      total += alpha;
      if (i >= pixels.length * .91) floor += alpha;
      pattern += alpha * i;
    }
    return { total, floor, pattern };
  });
}

async function settled(canvas: Locator) {
  let last = 0;
  await expect.poll(async () => {
    const { pattern } = await ink(canvas);
    const stable = pattern > 0 && last === pattern;
    last = pattern;
    return stable;
  }, { intervals: [125] }).toBe(true);
  return ink(canvas);
}

// Measure the visible width of a tile between gaps, in CSS pixels.
async function tileWidth(canvas: Locator) {
  return canvas.evaluate((el: HTMLCanvasElement) => {
    const { width, height } = el;
    const pixels = el.getContext("2d")!.getImageData(0, 0, width, height).data;
    const runs: number[] = [];
    for (let y = 0; y < height; y += 2) {
      let length = 0;
      for (let x = 0; x < width; x++) {
        if (pixels[(y * width + x) * 4 + 3] >= 160) length++;
        else if (length) {
          runs.push(length);
          length = 0;
        }
      }
    }
    runs.sort((a, b) => a - b);
    return (runs[Math.floor(runs.length / 2)] || 0) * el.clientWidth / width;
  });
}

async function finishEntrance(el: Locator) {
  // In WebKit the CSS entrance can finish before React installs pointer listeners.
  if (await el.page().evaluate(() => matchMedia("(prefers-reduced-motion: no-preference)").matches)) {
    await el.page().locator("html.lenis").waitFor({ state: "attached" });
  }
  await el.evaluate(async node => {
    await document.fonts.ready;
    await Promise.allSettled(node.getAnimations({ subtree: true })
      .filter(a => a.effect?.getTiming().iterations === 1).map(a => a.finished));
  });
}

test("each section has its own entrance and reduced motion skips it", async ({ page }) => {
  const entrances = new Set<string>();
  for (const route of ["/projects", "/development", "/trading", "/about", "/contact", "/projects/puzzroo"]) {
    await page.goto(route);
    const first = page.locator("h1 .type-glyph").first();
    const entrance = await first.evaluate(el => getComputedStyle(el).animationName);
    expect(entrance).not.toBe("none");
    expect(entrances.has(entrance), route).toBe(false);
    entrances.add(entrance);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("h1 .type-glyph").first()).toHaveCSS("animation-name", "none");
});

test("the touched letter breaks up, falls and turns solid again without shifting the word", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/projects");
  const title = page.getByRole("heading", { name: "Projects", level: 1 });
  await finishEntrance(title);
  const letter = title.locator(".type-glyph").nth(2);
  const original = await title.boundingBox();
  await letter.hover({ timeout: 2500 });
  const film = title.locator("canvas");
  await expect.poll(() => tileWidth(film), { intervals: [35], timeout: 700 }).toBeGreaterThanOrEqual(8);
  await expect(letter).toHaveCSS("opacity", "0");
  await expect(title.locator(".type-glyph").last()).toHaveCSS("opacity", "1");
  await expect.poll(async () => {
    const { floor, total } = await ink(film);
    return total > 0 && floor > total * .55;
  }, { intervals: [50], timeout: 2150 }).toBe(true);
  await expect(letter).toHaveCSS("opacity", "1", { timeout: 2100 });
  await expect(film).toHaveCount(0);
  expect(await title.boundingBox()).toEqual(original);
});

test("the hero, chapter headings and contact link release particles and keep navigation working", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#main");
  await expect(page.locator(".intro")).toBeHidden();
  for (const selector of [".name-line", ".work-title h2", ".closing h2"]) {
    const title = page.locator(selector).first();
    await title.scrollIntoViewIfNeeded();
    await finishEntrance(title);
    await title.locator(".type-glyph").first().hover({ timeout: 3000 });
    await expect(title.locator("canvas")).toBeVisible();
  }
  await page.locator(".closing h2 a").click();
  await expect(page).toHaveURL(/\/contact$/);
  await page.getByLabel("Your name").fill("Hassan");
  await expect(page.getByLabel("Your name")).toHaveValue("Hassan");
});

test("a fast sweep, resize or pause leaves the heading readable", async ({ page }) => {
  await page.goto("/development");
  const title = page.getByRole("heading", { level: 1, name: "Development" });
  await finishEntrance(title);
  const glyphs = title.locator(".type-glyph");
  await expect(glyphs).toHaveCount(11, { timeout: 2200 });
  const width = (await title.boundingBox())!.width;
  await glyphs.first().hover();
  // A visitor may stop on the first letter before brushing across the line.
  await expect(title.locator("canvas")).toBeVisible();
  await expect(title.locator("canvas")).toHaveCount(0);
  await glyphs.last().hover();
  await expect(glyphs.nth(5)).toHaveCSS("opacity", "0");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(title.locator("canvas")).toHaveCount(0);
  await expect(glyphs.nth(5)).toHaveCSS("opacity", "1");
  expect((await title.boundingBox())!.width).toBeLessThan(width);
  await glyphs.nth(3).hover();
  await expect(title.locator("canvas")).toBeVisible();
  await page.getByRole("button", { name: "Pause animations" }).click();
  await expect(title.locator("canvas")).toHaveCount(0);
  await expect(glyphs.nth(3)).toHaveCSS("opacity", "1");
  await glyphs.last().hover();
  await expect(title.locator("canvas")).toHaveCount(0);
});

for (const condition of ["reduced motion", "unavailable canvas"]) {
  test(`solid headings stay readable with ${condition}`, async ({ page }) => {
    if (condition === "reduced motion") {
      await page.emulateMedia({ reducedMotion: "reduce" });
    } else {
      await page.addInitScript(() => {
        HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, {
          apply(target, canvas, args) {
            if (args[0] === "2d") return null;
            return Reflect.apply(target, canvas, args);
          },
        });
      });
    }
    await page.goto("/about");
    const title = page.getByRole("heading", { name: "Hassan Irfan", level: 1 });
    await finishEntrance(title);
    const letter = title.locator(".type-glyph").first();
    await letter.hover({ timeout: 2800 });
    await expect(letter).toHaveCSS("opacity", "1");
    await expect(title.locator("canvas")).toHaveCount(0);
  });
}

for (const [subject, selector] of [
  ["mode lettering", ".mode-display .particles"],
  ["footer monogram", ".signature .particles"],
]) {
  test(`${subject} falls to the floor and reforms under a stationary mouse`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/#work");
    await expect(page.locator(".modes .scroll-scene")).toHaveAttribute("data-pinned", "");
    const canvas = page.locator(selector);
    await canvas.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
    const original = await settled(canvas);
    expect(await tileWidth(canvas)).toBeGreaterThanOrEqual(6);
    const bounds = (await canvas.boundingBox())!;
    await page.mouse.move(bounds.x + bounds.width * .31, bounds.y + bounds.height * .5);
    await expect.poll(async () => (await ink(canvas)).floor, {
      intervals: [45], timeout: 2000,
    }).toBeGreaterThan(original.floor + original.total * .018);
    await expect.poll(() => ink(canvas), { timeout: 2600 }).toEqual(original);
  });
}

test("the mode name and monogram stay readable when drawing is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = new Proxy(original, {
      apply(target, canvas, args) {
        if (canvas.classList.contains("particles")) return null;
        return Reflect.apply(target, canvas, args);
      },
    });
  });
  await page.goto("/#work");
  await page.getByRole("tab", { name: "Trade" }).click();
  await expect(page.locator(".mode-display h2")).toHaveCSS("opacity", "1");
  await expect(page.locator(".signature .mark")).toHaveCSS("opacity", "1");
});

test.describe("touch lettering", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test("a tap on a two-line heading keeps the page scrollable", async ({ page }) => {
    await page.goto("/contact");
    const title = page.getByRole("heading", { level: 1, name: "Get in touch" });
    await finishEntrance(title);
    await title.locator(".type-glyph").last().tap({ timeout: 2500 });
    await expect(title.locator("canvas")).toBeVisible();
    await expect(title).toHaveCSS("touch-action", "auto");
    await page.evaluate(() => window.scrollBy({ top: innerHeight, behavior: "instant" }));
    await expect(title.locator("canvas")).toHaveCount(0);
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(250);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  test("tapping the dotted type during entry scatters it and pausing restores the text", async ({ page }) => {
    await page.goto("/#work");
    await expect(page.locator(".modes .scroll-scene")).toHaveAttribute("data-pinned", "");
    await page.getByRole("tab", { name: "Trade" }).tap();
    const field = page.locator(".mode-display .particles");
    // WebKit can center the tab with the artwork still below the viewport.
    await field.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(field).toHaveAttribute("data-painted", "");
    await field.tap();
    // Ignore the first lift off the floor; the tap must create a new landing.
    const tapped = Date.now();
    await expect.poll(async () => {
      if (Date.now() - tapped < 370) return false;
      const { floor, total } = await ink(field);
      return total > 0 && floor / total > .045;
    }, { intervals: [380, 50], timeout: 1400 }).toBe(true);
    await page.getByRole("button", { name: "Pause animations" }).tap();
    await expect(field).toBeHidden();
    await expect(page.locator(".mode-display h2")).toHaveCSS("opacity", "1");
    await expect(page.locator(".mode-display h2")).toHaveText("Trade");
  });
});
