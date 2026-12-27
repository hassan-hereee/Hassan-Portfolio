import { expect, test } from "@playwright/test";

test("the 3D monogram renders without creating WebGL on the scrolling thread", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    const contexts: string[] = [];
    Object.assign(window, { contexts });
    const prototype = HTMLCanvasElement.prototype;
    prototype.getContext = new Proxy(prototype.getContext, {
      apply(target, canvas, args) {
        if (String(args[0]).includes("webgl")) contexts.push(args[0]);
        return Reflect.apply(target, canvas, args);
      },
    });
  });
  await page.goto("/#principles");
  const art = page.locator("#principles .sculpture");
  const workerSupport = await page.evaluate(() =>
    !!HTMLCanvasElement.prototype.transferControlToOffscreen && !!window.WebGL2RenderingContext &&
    navigator.hardwareConcurrency >= 4,
  );
  test.skip(!workerSupport, "The device uses the static mark.");
  await expect(art.locator("canvas")).toBeVisible({ timeout: 7000 });
  expect(await page.evaluate(() => Reflect.get(window, "contexts"))).toEqual([]);
  await page.getByRole("button", { name: "Pause animations" }).click();
  await expect(art.locator("canvas")).toHaveCount(0);
  await expect(art.locator(".mark")).toBeVisible();
});

test("a paused site keeps its readable heading, inert transitions and functional controls", async ({ page }) => {
  await page.goto("/#work");
  await page.getByRole("button", { name: "Pause animations" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Resume animations" })).toBeVisible();
  await expect(page.locator(".intro")).toBeHidden();
  await expect.poll(() => page.evaluate(() =>
    document.getAnimations().filter(a => a.playState === "running").length,
  )).toBe(0);
  await page.getByRole("tab", { name: "Trade" }).click();
  await expect(page.locator(".mode-display h2")).toHaveCSS("opacity", "1");
  await expect(page.locator(".mode-display h2")).toHaveText("Trade");
});
