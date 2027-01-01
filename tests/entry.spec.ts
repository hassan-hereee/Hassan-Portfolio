import { expect, test, type Page } from "@playwright/test";

async function expectUnlocked(page: Page) {
  await expect(page.locator(".intro")).toBeHidden();
  await expect(page.locator("body")).not.toHaveCSS("overflow-y", "hidden");
  await expect(page.locator("html")).not.toHaveCSS("overflow-y", "hidden");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

test("the name and skip control work even when the app bundles fail", async ({ page }) => {
  await page.route(/\/_next\/static\/chunks\/.*\.js(\?|$)/, (route) => route.abort());
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const skip = page.getByRole("button", { name: "Skip intro" });
  await expect(skip).toBeVisible();
  await expect(skip).toBeFocused({ timeout: 1000 });
  await expect(page.getByRole("dialog", { name: /Hassan Irfan/i })).toBeVisible();
  await skip.click();
  await expect(page.locator(".intro")).toBeHidden({ timeout: 600 });
  await expectUnlocked(page);
});

test("a slow hydration cannot hold the viewer on the opening screen", async ({ page }) => {
  await page.route(/\/_next\/static\/chunks\/.*\.js(\?|$)/, (route) => route.abort());
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".intro")).toBeVisible();
  await expect(page.locator(".intro")).toBeHidden({ timeout: 3500 });
  await expectUnlocked(page);
});

test("a phone can load both portraits without the full desktop originals", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [route, selector] of [["/#main", ".person img"], ["/about", ".about img"]]) {
    await page.goto(route);
    const photo = await page.locator(selector).evaluate(async (img: HTMLImageElement) => {
      await img.decode();
      return { selected: img.currentSrc, original: img.src, width: img.naturalWidth, display: img.clientWidth };
    });
    expect(photo.selected).not.toBe(photo.original);
    expect(photo.width).toBeGreaterThanOrEqual(photo.display - 1);
  }
});

test("opening the homepage defers distant film posters until the reel approaches", async ({ page }) => {
  test.skip(!await page.evaluate(() => "loading" in HTMLVideoElement.prototype), "Browser lacks lazy video loading");
  const requested = new Set<string>();
  page.on("request", request => requested.add(new URL(request.url()).pathname));
  await page.goto("/#main");
  // The first project also supplies the hero thumbnail.
  const video = page.locator(".reel video").last();
  const poster = (await video.getAttribute("poster"))!;
  await expect(page.locator(".modes .scroll-scene")).toHaveAttribute("data-pinned", "");
  expect(requested.has(poster)).toBe(false);
  await video.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect.poll(() => requested.has(poster)).toBe(true);
});

test("fresh load and resize avoid screen-sized readbacks and offscreen WebGL", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    const samples: string[] = [];
    Object.assign(window, { startupCosts: samples });
    const canvas = CanvasRenderingContext2D.prototype;
    canvas.getImageData = new Proxy(canvas.getImageData, {
      apply(target, context, args) {
        if (args[2] * args[3] > innerWidth * innerHeight * 0.5) {
          samples.push(`pixel read ${args[2]}×${args[3]}`);
        }
        return Reflect.apply(target, context, args);
      },
    });
    const element = HTMLCanvasElement.prototype;
    element.getContext = new Proxy(element.getContext, {
      apply(target, context, args) {
        if (String(args[0]).includes("webgl")) samples.push("WebGL initialization");
        return Reflect.apply(target, context, args);
      },
    });
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".intro")).toBeVisible();
  const headerWidth = await page.locator("header").evaluate((el) => el.clientWidth);
  await page.setViewportSize({ width: 1270, height: 800 });
  await page.setViewportSize({ width: 1440, height: 900 });
  await expectUnlocked(page);
  await expect(page.getByRole("link", { name: "View projects" })).toBeInViewport();
  expect(await page.locator("header").evaluate((el) => el.clientWidth)).toBe(headerWidth);
  expect(await page.evaluate(() => Reflect.get(window, "startupCosts"))).toEqual([]);
});

test("Escape, motion changes and deep links leave the page usable", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".intro")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".intro")).toBeHidden({ timeout: 600 });
  await expectUnlocked(page);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator(".intro")).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expectUnlocked(page);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expectUnlocked(page);
  await page.goto("/about");
  await page.goto("/#principles");
  await expectUnlocked(page);
  await expect(page.locator("#principles")).toBeInViewport();
});

test("direct links to inner pages never inherit a homepage scroll lock", async ({ page }) => {
  for (const route of ["/about", "/trading", "/projects"]) {
    await page.goto(route);
    await expectUnlocked(page);
    await page.keyboard.press("PageDown");
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(20);
  }
});

test("the phone wordmark stays readable as it moves into the heading", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".intro")).toBeVisible();
  const collisions = await page.locator(".intro-name").evaluate((el) => {
    const animations = el.getAnimations({ subtree: true });
    animations.forEach((a) => a.pause());
    const overlap = [];
    for (let t = 950; t <= 1850; t += 25) {
      animations.forEach((a) => { a.currentTime = t; });
      const [first, last] = Array.from(el.children, (word) => word.getBoundingClientRect());
      if (first.bottom > last.top && first.right > last.left) overlap.push(t);
    }
    return overlap;
  });
  expect(collisions).toEqual([]);
});

test("reloading partway through the work restores the reading position", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Escape");
  await expectUnlocked(page);
  await page.locator("#work").evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect(page.locator("#work")).toBeInViewport();
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator(".intro")).toBeHidden({ timeout: 700 });
  await expect(page.locator("#work")).toBeInViewport();
});

test("featured work expands for keyboard visitors and holds the selected project", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.keyboard.press("Escape");
  await expectUnlocked(page);
  const project = page.locator(".feature-link");
  const thumbnail = project.locator("img").first();
  await expect(thumbnail).toBeVisible();
  const original = await thumbnail.evaluate((img) => img.getBoundingClientRect().width);
  await project.focus();
  await expect.poll(() => thumbnail.evaluate((img) => img.getBoundingClientRect().width),
    { timeout: 1400 }).toBeGreaterThan(original * 1.5);
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Enter");
  await expect(project).toHaveAttribute("href", "/projects/crushsvg");
  await page.mouse.move(30, 35);
  await page.waitForFunction(() => new Promise((resolve) => {
    const animations = document.querySelector(".feature")!.getAnimations({ subtree: true });
    Promise.all(animations.filter((a) => a.playState === "running" && a.effect?.getTiming().iterations === 1)
      .map((a) => a.finished.catch(() => {}))).then(() => resolve(true));
  }));
  await expect(project).toHaveAttribute("href", "/projects/crushsvg");
});

test("the full entry assembles both words, then reveals the centered portrait and moving waves", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const intro = page.getByRole("dialog", { name: "Hassan Irfan" });
  await expect(intro).toBeVisible({ timeout: 1200 });
  await expect(intro.locator(".intro-word")).toHaveCount(2);
  await expect.poll(() => intro.evaluate(el =>
    el.getAnimations({ subtree: true }).filter(a => a.playState === "running").length,
  )).toBeGreaterThan(3);
  await expectUnlocked(page);
  await expect.poll(() => page.locator(".waves").first().evaluate(el =>
    el.getAnimations({ subtree: true }).some(a => a.playState === "running"),
  )).toBe(true);
  for (const [width, height] of [[1440, 900], [1920, 1080], [768, 1024], [390, 844], [320, 640]]) {
    await page.setViewportSize({ width, height });
    const portrait = await page.locator(".portrait").boundingBox();
    // Use the actual space between the gutters; a desktop scrollbar can
    // occupy a significant fraction of a 320px viewport.
    const hero = await page.locator(".hero").boundingBox();
    const center = portrait!.x + portrait!.width / 2;
    expect(Math.abs(center - hero!.width / 2), `portrait at ${width}px`).toBeLessThan(hero!.width * 0.035);
    const heading = await page.locator(".name-line > span").evaluateAll(words =>
      words.map(word => word.getBoundingClientRect().top),
    );
    expect(Math.abs(heading[0] - heading[1])).toBeLessThan(2);
  }
});

test("a deliberate pause persists across visits and visitors can replay the entrance", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Escape");
  await expectUnlocked(page);
  await page.getByRole("button", { name: "Pause animations" }).click();
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator(".intro")).toBeHidden({ timeout: 500 });
  await page.getByRole("button", { name: "Resume animations" }).click();
  await page.getByRole("button", { name: "Replay intro" }).click();
  await expect(page.getByRole("button", { name: "Skip intro" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expectUnlocked(page);
  await expect(page.getByRole("button", { name: "Replay intro" })).toBeFocused();
});

for (const [width, height] of [[390, 844], [1440, 900]]) {
  test(`try featured work and keep the selected project at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.keyboard.press("Escape");
    await expectUnlocked(page);
    const feature = page.getByRole("complementary", { name: "Featured projects" });
    await expect(feature.getByRole("button", { name: "Preview Puzzroo" })).toBeInViewport({ ratio: 1 });
    await feature.getByRole("button", { name: "Next featured project" }).click();
    const open = feature.getByRole("button", { name: "Preview CrushSVG" });
    await open.click();
    const dialog = page.getByRole("dialog", { name: "CrushSVG preview" });
    await expect(dialog.getByRole("slider", { name: "Raster percentage" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(open).toBeFocused();
    const work = page.getByRole("region", { name: "Selected work" });
    await work.scrollIntoViewIfNeeded();
    await expect(work.getByRole("button", { name: "Preview CrushSVG" })).toBeVisible();
    await work.getByRole("button", { name: "Next work preview" }).click();
    await expect(feature.locator(".feature-link")).toHaveAttribute("href", "/projects/priority-plus");
    await feature.locator(".feature-link").click();
    await expect(page).toHaveURL(/priority-plus$/);
    await page.goBack();
    await expect(feature.locator(".feature-link")).toHaveAttribute("href", "/projects/priority-plus");
  });
}
