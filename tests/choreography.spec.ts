import { expect, test, type Locator } from "@playwright/test";

// Measure the real sticky interval, independent of font size or screen height.
async function scrollScene(scene: Locator, fraction: number) {
  return scene.evaluate(async (el, amount) => {
    const frame = el.firstElementChild as HTMLElement;
    const inset = parseFloat(getComputedStyle(frame).top);
    const travel = el.clientHeight - frame.offsetHeight;
    window.scrollTo({
      top: scrollY + el.getBoundingClientRect().top - inset + travel * amount,
      behavior: "instant",
    });
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    return frame.getBoundingClientRect().top;
  }, fraction);
}

test("home holds the modes through the last step, releases, and adapts to rotation", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#principles");
  const scene = page.locator(".modes .scroll-scene");
  await expect(scene).toHaveAttribute("data-pinned", "");
  const first = await scrollScene(scene, .06);
  await expect(page.getByRole("tab", { name: "Engineer" })).toHaveAttribute("aria-selected", "true");
  const last = await scrollScene(scene, .95);
  await expect(page.getByRole("tab", { name: "Create" })).toHaveAttribute("aria-selected", "true");
  expect(Math.abs(last - first)).toBeLessThan(2);
  expect(last).toBeGreaterThanOrEqual((await page.locator(".mast").boundingBox())!.height);
  expect(await scrollScene(scene, 1.15)).toBeLessThan(last - 30);
  await scrollScene(scene, .35);
  await expect(page.getByRole("tab", { name: "Trade" })).toHaveAttribute("aria-selected", "true");
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.locator(".scroll-scene[data-pinned]")).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(scene.locator(":scope > :first-child")).toHaveCSS("position", "sticky");
  await scrollScene(scene, .6);
  await expect(page.getByRole("tab", { name: "Secure" })).toBeInViewport({ ratio: 1 });
  await expect(page.locator(".mode-copy a")).toBeInViewport({ ratio: 1 });
  await page.getByRole("button", { name: "Pause animations" }).click();
  await expect(page.locator(".scroll-scene[data-pinned]")).toHaveCount(0);
  await expect(page.locator(".mode-copy a")).toBeInViewport();
});

test("stack, chart and case study complete their sequences before scrolling away", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const [url, stage, active, final] of [
    ["/development", ".stack", "button[aria-pressed=true]", "Infrastructure"],
    ["/trading/gbpusd", ".explore-grid", ".step-buttons", "Replay"],
    ["/projects/puzzroo", ".walkthrough", "figcaption", "The upgrade overview"],
  ]) {
    await page.goto(url);
    const scene = page.locator(".scroll-scene").filter({ has: page.locator(stage) });
    await expect(scene).toHaveAttribute("data-pinned", "");
    const first = await scrollScene(scene, .05);
    const last = await scrollScene(scene, .94);
    expect(Math.abs(last - first)).toBeLessThan(2);
    await expect(scene.locator(active)).toContainText(final);
    await expect(scene.locator(active)).toBeInViewport({ ratio: 1 });
  }
  await page.getByRole("button", { name: "Previous screen" }).click();
  await page.evaluate(() => scrollBy({ top: 12, behavior: "instant" }));
  await expect(page.locator("figcaption")).toContainText("Daily challenges");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".scroll-scene[data-pinned]")).toHaveCount(0);
  await expect(page.locator("figcaption")).toBeInViewport();
});

test("resuming animations keeps the reader at the footer without browser scroll anchoring", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#principles");
  await page.addStyleTag({ content: "html, body { overflow-anchor: none; }" });
  await expect(page.locator(".films .scroll-scene")).toHaveAttribute("data-pinned", "");
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  const footer = page.locator("footer");
  const original = (await footer.boundingBox())!.y;
  await page.getByRole("button", { name: "Pause animations" }).click();
  await expect(page.locator("[data-pinned]")).toHaveCount(0);
  expect(Math.abs((await footer.boundingBox())!.y - original)).toBeLessThan(2);
  await page.getByRole("button", { name: "Resume animations" }).click();
  await expect(page.locator(".films .scroll-scene")).toHaveAttribute("data-pinned", "");
  expect(Math.abs((await footer.boundingBox())!.y - original)).toBeLessThan(2);
});

test("longer chart labels and screen captions keep the same sticky frame on phones", async ({ page }) => {
  for (const [width, height, url, selector] of [
    [390, 844, "/#principles", ".market-intro"],
    [390, 844, "/trading/xauusd", ".explorer"],
    [360, 740, "/projects/priority-plus", ".study"],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto(url);
    const scene = page.locator(`${selector} .scroll-scene`);
    await expect(scene).toHaveAttribute("data-pinned", "");
    const first = await scrollScene(scene, .05);
    for (const at of [.28, .55, .76, .95]) {
      await scrollScene(scene, at);
      const frame = await scene.locator(".scene-frame").boundingBox();
      expect(Math.abs(frame!.y - first), url).toBeLessThan(2);
      expect(frame!.y + frame!.height, url).toBeLessThan(height);
      await expect(scene).toHaveAttribute("data-pinned", "");
    }
  }
});

test("laptop film reel finishes when the pointer is resting on a preview", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/#principles");
  const scene = page.locator(".films .scroll-scene");
  await expect(scene).toHaveAttribute("data-pinned", "");
  await scrollScene(scene, .06);
  const poster = scene.locator(".film-screen").first();
  await poster.hover();
  await expect(poster.locator("video")).toHaveJSProperty("paused", false);
  await scrollScene(scene, .94);
  const reel = scene.locator(".reel");
  await expect.poll(() => reel.evaluate(el =>
    Math.abs(el.scrollWidth - el.clientWidth - el.scrollLeft))).toBeLessThan(2);
});

test("inner page entrances and closing follow client navigation, including sibling studies", async ({ page }) => {
  await page.goto("/projects/puzzroo");
  for (const title of ["Puzzroo", "CrushSVG", "Priority Plus"]) {
    if (title !== "Puzzroo") await page.locator(".next-study").click();
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(page.locator(".page-head .waves")).toBeAttached();
    await page.locator(".study-body .prose").first().scrollIntoViewIfNeeded();
    await expect(page.locator(".study-body .prose").first()).toHaveClass(/in-view/);
  }
  await page.locator("footer").scrollIntoViewIfNeeded();
  await expect(page.locator("footer")).toHaveClass(/in-view/);
  await page.getByRole("banner").getByRole("link", { name: "About" }).click();
  await expect(page.locator(".about .page-head .waves")).toBeAttached();
  await page.locator(".prose-list section").last().scrollIntoViewIfNeeded();
  await expect(page.locator(".prose-list section").last()).toHaveClass(/in-view/);
});

test("contact shares the home clock and the form is immediately usable on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/contact");
  await expect(page.locator(".contact time")).toHaveText(/^\d\d:\d\d:\d\d$/);
  await page.getByLabel("Your name").fill("Portfolio test");
  await expect(page.getByLabel("Your name")).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.getByRole("button", { name: "Pause animations" }).click();
  await expect(page.locator(".contact time")).toHaveText(/^\d\d:\d\d$/);
  await expect(page.getByLabel("Your name")).toHaveValue("Portfolio test");
});

test("custom cursor covers content, controls, dialogs and fields even when paused", async ({ page }) => {
  await page.goto("/projects");
  const cursor = (selector: string) => page.locator(selector).first().evaluate(async (el) => {
    const style = getComputedStyle(el).cursor;
    const url = style.match(/^url\("(.+?)"\)/)?.[1];
    if (!url) return "";
    const img = new Image();
    img.src = url;
    await img.decode();
    return img.width > 0 && img.width <= 32 ? style : "";
  });
  const dot = await cursor("h1");
  const link = await cursor(".logo");
  expect(dot).toMatch(/^url\(/);
  expect(link).toMatch(/^url\(/);
  expect(link).not.toBe(dot);
  expect(await cursor(".logo svg")).toBe(link);
  expect(await cursor(".motion-switch")).toBe(link);
  expect(await cursor("video")).toMatch(/^url\(/);
  const tag = page.locator(".cursor");
  await page.locator(".stage").hover();
  await expect(tag).toHaveText("Case study");
  await expect(tag).toHaveCSS("transition-duration", "0s");
  await page.locator(".demo-open").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(await cursor("dialog[open] .icon-btn")).toBe(link);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Pause animations" }).click();
  await expect(tag).toBeHidden();
  await page.goto("/contact");
  const beam = await cursor("input");
  expect(beam).toMatch(/^url\(/);
  expect(beam).not.toBe(dot);
  expect(await cursor("textarea")).toBe(beam);
  expect(await cursor(".inquiry .cta")).toBe(link);
  await page.goto("/trading");
  expect(await cursor("input[type=range]")).toMatch(/^url\(/);
});

test("silent film controls keep the custom pointer when pausing and seeking", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/projects");
  const film = page.locator(".reel figure").first();
  await film.getByRole("button", { name: "Watch Puzzroo walkthrough" }).click();
  const video = film.locator("video");
  await expect(video).toHaveJSProperty("paused", false);
  await expect(video).toHaveJSProperty("controls", false);
  await film.getByRole("button", { name: "Pause Puzzroo walkthrough" }).click();
  const seek = film.getByRole("slider", { name: "Seek Puzzroo" });
  await expect(seek).toHaveCSS("cursor", /^url\(/);
  await seek.fill("3");
  await seek.press("ArrowRight");
  await expect.poll(() => video.evaluate(el => (el as HTMLVideoElement).currentTime)).toBeCloseTo(3.1, 1);
  await expect(video).toHaveJSProperty("paused", true);
  if (await page.evaluate(() => document.fullscreenEnabled)) {
    const toggle = film.getByRole("button", { name: "Toggle fullscreen" });
    await toggle.click();
    await expect.poll(() => page.evaluate(() => document.fullscreenElement?.className)).toBe("film-screen");
    await expect(toggle).toHaveCSS("cursor", /^url\(/);
    await toggle.click();
    await expect.poll(() => page.evaluate(() => document.fullscreenElement)).toBeNull();
  }
});

test("the image comparison picks up a drag made before the page finishes loading", async ({ page }) => {
  let release!: () => void;
  const scripts = new Promise<void>(resolve => { release = resolve; });
  await page.route(/\/_next\/static\/chunks\/.*\.js(\?|$)/, async route => {
    await scripts;
    await route.continue();
  });
  await page.goto("/projects/crushsvg", { waitUntil: "commit" });
  const slider = page.getByRole("slider", { name: "Raster percentage" });
  try {
    await slider.fill("80");
  } finally {
    release();
  }
  await expect(page.locator(".study .scroll-scene")).toHaveAttribute("data-pinned", "");
  await expect(slider).toHaveValue("80");
  await expect(page.locator(".raster-mask img")).toHaveCSS("clip-path", "inset(0px 20% 0px 0px)");
});
