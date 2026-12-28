import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const width of [390, 1440]) {
  test(`try the three project previews and return to the trigger at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width < 500 ? 844 : 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#work");
    const work = page.getByRole("region", { name: "Selected work" });
    const next = work.getByRole("button", { name: "Next work preview" });
    for (const [name, slug] of [["Puzzroo", "puzzroo"], ["CrushSVG", "crushsvg"], ["Priority Plus", "priority-plus"]]) {
      const open = work.getByRole("button", { name: `Preview ${name}`, exact: true });
      await expect(open).toBeVisible({ timeout: 1800 });
      await open.focus();
      await page.keyboard.press("Enter");
      const dialog = page.getByRole("dialog", { name: `${name} preview` });
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole("button", { name: "Close preview" })).toBeFocused();
      await expect(dialog.getByRole("link", { name: "View case study" })).toHaveAttribute("href", `/projects/${slug}`);
      if (name === "Puzzroo") {
        await dialog.getByRole("button", { name: "MongoDB" }).click();
        await expect(dialog.getByText(/database stores/i)).toBeVisible();
      } else if (name === "CrushSVG") {
        const split = dialog.getByRole("slider", { name: "Raster percentage" });
        await split.fill("65");
        await split.press("ArrowRight");
        await expect(split).toHaveValue("66");
        await expect(dialog.getByAltText("Original low-resolution PNG")).toHaveCSS("clip-path", "inset(0px 34% 0px 0px)");
      } else {
        await dialog.getByRole("button", { name: "Next screen" }).click();
        await expect(dialog.getByAltText("Savings calculator")).toBeVisible();
      }
      expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
      const issues = await new AxeBuilder({ page }).include("dialog[open]")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect(issues.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(open).toBeFocused();
      await expect(page.locator("html")).not.toHaveCSS("overflow-y", "hidden");
      await next.click();
    }
    await expect(work.getByRole("button", { name: "Preview Puzzroo" })).toBeVisible();
  });
}

test("scroll cycles the project, but a deliberate choice survives small scroll changes", async ({ page }) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto("/#work");
  const stage = page.locator("#work .stage");
  const rows = page.locator("#work .project-rows");
  const scrollTo = async (progress: number) => {
    await rows.evaluate((el, p) => {
      const rect = el.getBoundingClientRect();
      const top = scrollY + rect.top - innerHeight * .7 + (rect.height + innerHeight * .15) * p;
      window.scrollTo({ top, behavior: "instant" });
    }, progress);
  };
  await scrollTo(.82);
  await expect(stage).toHaveAttribute("href", "/projects/priority-plus");
  await scrollTo(.16);
  await expect(stage).toHaveAttribute("href", "/projects/puzzroo");
  // Put the controls on screen first: scrolling them into view can itself
  // advance the selected row, before the visitor actually clicks.
  await scrollTo(.5);
  await expect(stage).toHaveAttribute("href", "/projects/crushsvg");
  await expect(page.getByRole("button", { name: "Next work preview" })).toBeInViewport({ ratio: 1 });
  await page.getByRole("button", { name: "Next work preview" }).click();
  await expect(stage).toHaveAttribute("href", "/projects/priority-plus");
  await page.evaluate(() => scrollBy({top: 16, behavior: "instant"}));
  await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  await expect(stage).toHaveAttribute("href", "/projects/priority-plus", { timeout: 800 });
  // Following the shared preview back to the hero jumps over the whole list.
  await page.evaluate(async () => {
    window.scrollTo({ top: 0, behavior: "instant" });
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  });
  await expect(page.locator(".feature-link")).toHaveAttribute("href", "/projects/priority-plus");
  await scrollTo(.15);
  await expect(stage).toHaveAttribute("href", "/projects/puzzroo");
});

test("film controls reach the last and first walkthrough without cropping the recording", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of ["/projects", "/"]) {
    await page.goto(route);
    for (const width of [390, 1440, 2560]) {
      await page.setViewportSize({ width, height: 900 });
      const reel = page.getByRole("region", { name: "Product films" });
      await reel.evaluate((el) => el.scrollTo({ left: 0, behavior: "instant" }));
      const last = reel.locator("video").last();
      await page.getByRole("button", { name: "Previous film" }).click();
      await expect.poll(() => reel.evaluate((el) =>
        Math.abs(el.scrollWidth - el.clientWidth - el.scrollLeft))).toBeLessThan(2);
      expect(await last.evaluate((video) => video.getBoundingClientRect().right)).toBeLessThanOrEqual(width);
      await expect(last).toHaveCSS("object-fit", "contain");
      await page.getByRole("button", { name: "Next film" }).click();
      await expect.poll(() => reel.evaluate((el) => el.scrollLeft)).toBeLessThan(2);
      await page.getByRole("button", { name: "Next film" }).click();
      await expect.poll(() => reel.evaluate((el) => el.scrollLeft)).toBeGreaterThan(10);
    }
  }
});
