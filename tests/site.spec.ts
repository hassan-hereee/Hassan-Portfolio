import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const routes = [
  "/",
  "/about",
  "/development",
  "/projects",
  "/projects/puzzroo",
  "/projects/crushsvg",
  "/projects/priority-plus",
  "/trading",
  "/trading/gbpusd",
  "/trading/xauusd",
  "/contact",
];
const sizes = [
  [360, 740],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
];
for (const path of routes) {
  test("Responsive content and accessibility " + path, async ({ page }) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("console", (m) => {
      if (m.type() === "error") problems.push(m.text());
    });
    page.on("response", (r) => {
      if (r.status() >= 400) problems.push(r.url());
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    expect(response?.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
    await expect(page.locator("h1")).toHaveCount(1);
    const canonical = await page.locator("link[rel=canonical]").getAttribute("href");
    expect(new URL(canonical!).pathname).toBe(path);
    await expect(page.locator("body")).not.toContainText(/code\s*trip/i);
    await page.evaluate(async () => {
      await document.fonts.ready;
      document.querySelectorAll("img").forEach((el) => {
        el.loading = "eager";
      });
    });
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(80);
      expect
        .soft(
          await page.evaluate(() => document.documentElement.scrollWidth),
          path + " overflow at " + width,
        )
        .toBeLessThanOrEqual(width + 1);
      if (process.env.SCREENSHOTS && (width === 390 || width === 1440))
        await page.screenshot({
          fullPage: true,
          path: ".qa/routes/" + (path.slice(1).replace("/", "-") || "home") + width + ".png",
        });
    }
    // A responsive image can request a larger source on the last resize.
    await expect.poll(() => page.evaluate(() =>
      Array.from(document.images)
        .filter(img => !img.complete || !img.naturalWidth)
        .map(img => img.currentSrc || img.src),
    )).toEqual([]);
    const issues = (
      await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()
    ).violations;
    expect
      .soft(issues.map((issue) => [issue.id, issue.nodes.slice(0, 3).map((n) => n.target)]))
      .toEqual([]);
    expect(problems).toEqual([]);
  });
}
test("Navigation, carousel, tabs, architecture and history", async ({ page }) => {
  await page.goto("/");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("Next featured project").click();
  await expect(page.locator(".feature-copy")).toContainText("CrushSVG");
  await button("Previous featured project").click();
  await page.getByRole("tab", { name: "Engineer" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Trade" })).toHaveAttribute("aria-selected", "true");
  await page.getByRole("button", { name: /^Backend/ }).click();
  await expect(page.locator(".stack-figure")).toContainText("server");
  await page.locator(".project-rows a").nth(2).hover();
  await expect(page.locator(".showcase .stage")).toHaveAttribute("href", "/projects/priority-plus");
  await page.locator(".project-rows a").nth(2).click();
  await expect(page).toHaveURL(/priority-plus$/);
  await button("Next screen").click();
  await expect(page.locator("figcaption")).toContainText("Savings calculator");
  await page.locator(".next-study").click();
  await expect(page).toHaveURL(/puzzroo$/);
  await button("MongoDB").click();
  await expect(page.locator(".puzzle-diagram p")).toContainText("database");
  await page.goBack();
  await expect(page).toHaveURL(/priority-plus$/);
  await page.goForward();
  await expect(page).toHaveURL(/puzzroo$/);
});
test("Phone menu and reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".intro")).toBeHidden();
  const menu = page.locator(".mobile-toggle");
  await menu.click();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await page.locator("#navigation").getByText("Trading").click();
  await expect(page).toHaveURL(/trading$/);
  await expect(page.locator("#navigation")).toBeHidden();
});
test("Trading controls and the one setup rule", async ({ page }) => {
  await page.goto("/trading");
  const click = async (name: string) => page.getByRole("button", { name, exact: true }).click();
  await click("Bearish");
  await click("Next step");
  await click("Next step");
  await expect(page.locator(".sequence")).toContainText("bearish M3");
  await click("XAUUSD");
  await click("Low sweep");
  await click("M1");
  await expect(page.locator(".chart figcaption")).toContainText("M1");
  await click("Zoom in");
  await expect(page.locator(".chart>svg")).toHaveClass("zoomed");
  await click("Reset chart");
  await click("VAL");
  await expect(page.locator(".glossary")).toContainText("lower boundary");
  await click("Yes, traded");
  await expect(page.locator(".decision")).toContainText("Day finished");
  await click("No trade");
  await click("No");
  await expect(page.locator(".decision")).toContainText("Stay out");
  await page.getByRole("slider").first().fill("20");
  await expect(page.locator("output")).toHaveText("1R");
  await page.goto("/trading/gbpusd");
  await expect(page.locator("article")).toContainText("1R–1.2R");
  await expect(page.locator(".setups")).toContainText("last relevant swing low");
  await page.goto("/trading/xauusd");
  await expect(page.locator("article")).toContainText("088691");
  await expect(page.locator(".setups")).toContainText("M5 candle");
});
test("Film controls and real vector comparison", async ({ page }) => {
  await page.goto("/projects");
  await page.getByRole("button", { name: "Play Puzzroo film" }).click();
  await expect(page.getByRole("button", { name: "Pause Puzzroo film" })).toBeVisible();
  await page.getByRole("button", { name: "Pause Puzzroo film" }).click();
  await page.getByRole("button", { name: "Next film" }).click();
  await expect.poll(() => page.locator(".reel").evaluate((el) => el.scrollLeft)).toBeGreaterThan(10);
  await page.goto("/projects/crushsvg");
  await page.getByRole("slider").fill("80");
  await expect(page.locator(".compare-art img").last()).toHaveCSS("clip-path", "inset(0px 20% 0px 0px)");
});
test("Email validation and copy", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-write", "clipboard-read"]);
  await page.goto("/contact");
  await page.locator(".contact .copy button").click();
  await expect(page.locator(".contact .copy")).toContainText("Email copied");
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe("mhassan.irfan82@gmail.com");
  await page.getByRole("button", { name: "Open email app" }).click();
  expect(await page.locator("form").evaluate((f) => (f as HTMLFormElement).checkValidity())).toBeFalsy();
  for (const [name, value] of Object.entries({
    name: "Tester",
    email: "invalid",
    message: "Hello",
    subject: "Test",
  }))
    await page
      .locator('[name="' + name + '"]')
      .last()
      .fill(value);
  expect(await page.locator("form").evaluate((f) => (f as HTMLFormElement).checkValidity())).toBeFalsy();
  await page.getByLabel("Email", { exact: true }).fill("test@example.org");
  expect(
    await page.locator("form").evaluate((f) => (f as HTMLFormElement).checkValidity()),
  ).toBeTruthy();
});
test("Custom 404 and published route inventory", async ({ page, request }) => {
  const response = await page.goto("/lost-page");
  expect(response?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText("404");
  expect((await (await request.get("/sitemap.xml")).text()).match(/<loc>/g)).toHaveLength(11);
  expect((await request.get("/opengraph-image")).headers()["content-type"]).toContain("image/png");
});
test("Intro, pointer states, scrolling and motion fallback", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator(".intro")).toHaveCSS("pointer-events", "none");
  await expect(page.locator(".intro")).toBeHidden();
  await page.locator(".feature-link").hover();
  await expect(page.locator(".cursor")).toHaveText("Open");
  await page.locator(".scroll-hint").click();
  await expect(page.locator(".words")).toBeInViewport();
  await page.getByRole("tab", { name: "Secure" }).click();
  await expect(page.locator(".mode-copy")).toContainText("cybersecurity");
  await page.locator(".endline a").last().click();
  await expect(page.locator(".hero h1")).toBeInViewport();
  await page.reload();
  await expect(page.locator(".intro")).toBeHidden();
  expect(errors).toEqual([]);
});
test("Content survives unavailable JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL,
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  for (const path of ["/", "/trading/xauusd", "/projects/puzzroo"]) {
    await page.goto(path);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("footer")).toBeVisible();
    expect((await page.locator("main").innerText()).length).toBeGreaterThan(400);
  }
  await context.close();
});
