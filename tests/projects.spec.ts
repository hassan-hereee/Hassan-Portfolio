import { expect, test } from "@playwright/test";

test("two guests share a puzzle while each hint stays with its player", async ({ page }) => {
  await page.goto("/projects/puzzroo");
  const demo = page.getByRole("region", { name: "Two players, one puzzle" });
  const hint = demo.getByRole("button", { name: "Use hint" });
  const count = demo.getByRole("status");
  await hint.click();
  await expect(count).toHaveText("1 of 4 hints used");
  await demo.getByRole("button", { name: "Guest B" }).click();
  await expect(count).toHaveText("0 of 4 hints used");
  await hint.click();
  await hint.click();
  await demo.getByRole("button", { name: "Guest A" }).click();
  await expect(count).toHaveText("1 of 4 hints used");
  for (let i = 0; i < 3; i++) await hint.click();
  await expect(hint).toBeDisabled();
  await demo.getByRole("button", { name: "Reset guest" }).click();
  await expect(count).toHaveText("0 of 4 hints used");
  await demo.getByRole("button", { name: "Guest B" }).click();
  await expect(count).toHaveText("2 of 4 hints used");
});

test("magnifying the real source preserves the raster split and supports the keyboard", async ({ page }) => {
  await page.goto("/projects/crushsvg");
  const raster = page.getByAltText("Original low-resolution PNG");
  const split = page.getByRole("slider", { name: "Raster percentage" });
  await split.focus();
  await page.keyboard.press("ArrowLeft");
  const original = (await raster.boundingBox())!.width;
  const zoom = page.getByRole("button", { name: "Magnify 4×" });
  await zoom.click();
  await expect(zoom).toHaveAttribute("aria-pressed", "true");
  await expect.poll(async () => (await raster.boundingBox())!.width).toBeGreaterThan(original * 3.9);
  await expect(split).toHaveValue("47");
  await split.press("Home");
  await expect(split).toHaveValue("0");
  await zoom.click();
  await expect.poll(async () => (await raster.boundingBox())!.width).toBeCloseTo(original, 0);
  await expect(split).toHaveValue("0");
  await expect(page.getByRole("link", { name: "Download the SVG" })).toHaveAttribute("href", "/projects/traced.svg");
});

test("the sample borrowing flow retains the amount and recalculates each monthly estimate", async ({ page }) => {
  await page.goto("/projects/priority-plus");
  const demo = page.getByRole("region", { name: "Explore a sample loan" });
  const amount = demo.getByRole("slider", { name: "Borrowing amount" });
  await expect(amount).toHaveValue("25000");
  await amount.press("ArrowRight");
  await demo.getByRole("button", { name: "Compare terms" }).click();
  await expect(demo).toContainText("6% APR");
  await expect(demo).toContainText("$1,152.34");
  await demo.getByRole("button", { name: "36 months" }).click();
  await expect(demo).toContainText("$790.97");
  await demo.getByRole("button", { name: "Edit amount" }).click();
  await expect(amount).toHaveValue("26000");
  await expect(amount).toBeFocused();
  await demo.getByRole("button", { name: "Compare terms" }).click();
  await expect(demo.getByRole("button", { name: "36 months" })).toHaveAttribute("aria-pressed", "true");
});

test("project selection follows the visitor from the index to the case study and back", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects");
  await page.getByRole("button", { name: "Next project preview" }).click();
  await page.getByRole("button", { name: "Preview CrushSVG" }).click();
  const dialog = page.getByRole("dialog", { name: "CrushSVG preview" });
  await dialog.getByRole("button", { name: "Magnify 4×" }).click();
  await dialog.getByRole("link", { name: "View case study" }).click();
  await expect(page).toHaveURL(/projects\/crushsvg$/);
  await page.goBack();
  await expect(page.getByRole("button", { name: "Preview CrushSVG" })).toBeVisible();
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await page.getByRole("button", { name: "Previous project preview" }).click();
  await expect(page.getByRole("button", { name: "Preview Puzzroo" })).toBeVisible();
});

test("the development stack explains a request layer by layer", async ({ page }) => {
  await page.goto("/development");
  const stack = page.locator(".stack");
  await stack.getByRole("button", { name: /^Frontend/ }).focus();
  await page.keyboard.press("ArrowDown");
  await expect(stack.getByRole("button", { name: /^Backend/ })).toBeFocused();
  await expect(stack.locator(".stack-figure")).toContainText("server");
  await page.keyboard.press("ArrowDown");
  await expect(stack.locator(".stack-figure")).toContainText("progress");
  await page.keyboard.press("Home");
  await expect(stack.getByRole("button", { name: /^Frontend/ })).toHaveAttribute("aria-pressed", "true");
});
