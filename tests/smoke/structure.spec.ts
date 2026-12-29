import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Landmarks, headings, dialogs and labels: what a page is to someone who
// cannot see it (#79, #81, #84 to #87, #89, and #78's colours).

const ready = async (page: Page, path: string) => {
  const response = await page.goto(path, { waitUntil: "domcontentloaded" });
  // Or a missing fixture route would be judged on the 404 page's own markup.
  expect(response!.status(), path).toBe(path === "/no-such-page" ? 404 : 200);
  await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
};

test("nav and footer are landmarks of their own, outside main", async ({ page }) => {
  await ready(page, "/contact");
  await expect(page.getByRole("main")).toHaveCount(1);
  await expect(page.getByRole("banner").getByRole("navigation")).toHaveCount(1);
  await expect(page.getByRole("contentinfo")).toHaveCount(1);
  await expect(page.locator("main :is(nav, footer)")).toHaveCount(0);
});

test("the first Tab shows a skip link that moves focus into main", async ({ page }) => {
  await ready(page, "/contact");
  const skip = page.getByRole("link", { name: "Skip to content" });
  expect((await skip.boundingBox())!.width).toBeLessThanOrEqual(1);
  await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  expect((await skip.boundingBox())!.width).toBeGreaterThan(100);
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
});

const PAGES = [
  "/",
  "/about",
  "/contact",
  "/gallery",
  "/dev/project-page?case=full",
  "/no-such-page",
];
for (const path of PAGES) {
  test(`${path} has one h1 and skips no heading level`, async ({ page }) => {
    await ready(page, path);
    // The testimonial slider fills in after mount, so wait for it where it is.
    if (path === "/" || path === "/about")
      await expect(page.locator("[data-slide-status]")).toBeAttached();
    await expect(page.locator("h1")).toHaveCount(1);
    const { violations, passes } = await new AxeBuilder({ page })
      .withRules(["heading-order", "empty-heading"])
      .analyze();
    expect(violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.html}`))).toEqual([]);
    expect(passes.map((p) => p.id)).toContain("heading-order");
  });
}

// Every WCAG 2.1 A and AA rule axe runs by default, on every kind of page.
const scan = async (page: Page, path: string) => {
  await ready(page, path);
  const { violations, passes } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.html}`))).toEqual([]);
  expect(passes.map((p) => p.id)).toContain("color-contrast");
  return passes.map((p) => p.id);
};
for (const path of ["/", "/about", "/contact", "/gallery", "/dev/project-page?case=full"]) {
  // 390 as well: headings shrink there, and stop counting as large text.
  for (const width of [1280, 390])
    test(`${path} passes every WCAG A and AA check at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await scan(page, path);
    });
}

for (const width of [1280, 390])
  test(`the gallery's first two projects pass every WCAG A and AA check at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await ready(page, "/gallery");
    const hrefs = await page
      .locator("[data-project-tile] a")
      .evaluateAll((links) => links.map((a) => a.getAttribute("href")!));
    expect(hrefs.length).toBeGreaterThan(1);
    for (const href of hrefs.slice(0, 2)) expect(await scan(page, href)).toContain("image-alt");
  });

test("buttons and the Instagram icon hover to the readable blue", async ({ page }) => {
  await ready(page, "/");
  const button = page.getByRole("link", { name: "LET'S CONNECT" }).first();
  await button.hover();
  await expect(button).toHaveCSS("background-color", "rgb(84, 120, 153)");
  const icon = page.locator('a[aria-label="instagram"] svg');
  await icon.hover();
  await expect(icon).toHaveCSS("color", "rgb(84, 120, 153)");
});

test("each Instagram tile is named by its photo's description", async ({ page }) => {
  await ready(page, "/");
  const tiles = page.locator("main section:last-of-type a:has(img)");
  expect(await tiles.count()).toBeGreaterThan(0);
  for (const tile of await tiles.all()) {
    const alt = await tile.locator("img").getAttribute("alt");
    await expect(tile).toHaveAccessibleName(alt!.trim());
  }
});

test("the client slider exposes one quote at a time, and says which", async ({ page }) => {
  await ready(page, "/about");
  const status = page.locator("[data-slide-status]");
  const slides = page.locator("[data-client-slide]");
  await expect(status).toHaveText(/^Testimonial 1 of \d+$/);
  const count = Number((await status.textContent())!.match(/of (\d+)/)![1]);
  expect(count).toBeGreaterThan(1);
  await expect(slides).toHaveCount(count * 3);
  const exposed = () =>
    slides.evaluateAll((els) =>
      els.flatMap((el, i) =>
        !(el as HTMLElement).inert && el.getAttribute("aria-hidden") !== "true" ? [i] : [],
      ),
    );
  // The slide exposed is the one in the slider's window, at every step.
  const inView = () =>
    slides.evaluateAll((els) => {
      const box = els[0].parentElement!.parentElement!.getBoundingClientRect();
      return els.flatMap((el, i) =>
        Math.abs(el.getBoundingClientRect().left - box.left) < 2 ? [i] : [],
      );
    });
  expect(await exposed()).toEqual([count]);
  await expect.poll(inView).toEqual([count]);

  const next = page.getByRole("button", { name: "slide left" }).first();
  const previous = page.getByRole("button", { name: "slide right" }).first();
  await next.click();
  await expect(status).toHaveText(`Testimonial 2 of ${count}`);
  expect(await exposed()).toEqual([count + 1]);
  await expect.poll(inView).toEqual([count + 1]);
  await previous.click();
  await previous.click();
  // One before the first is a copy of the last, until the slider resets.
  await expect(status).toHaveText(`Testimonial ${count} of ${count}`);
  await expect.poll(exposed).toEqual([count * 2 - 1]);
  await expect.poll(inView).toEqual([count * 2 - 1]);
  await expect(status).toHaveText(`Testimonial ${count} of ${count}`);
});

test("clicking past the client slider's end faster than it moves never empties it", async ({
  page,
}) => {
  await ready(page, "/about");
  const status = page.locator("[data-slide-status]");
  await expect(status).toHaveText(/^Testimonial 1 of \d+$/);
  const count = Number((await status.textContent())!.match(/of (\d+)/)![1]);
  const exposed = page.locator('[data-client-slide][aria-hidden="false"]');
  const next = page.getByRole("button", { name: "slide left" }).first();
  const previous = page.getByRole("button", { name: "slide right" }).first();
  // Dispatched, not clicked: all within one slide's two seconds.
  for (let i = 0; i < count * 2 + 1; i++) await next.dispatchEvent("click");
  // At once: a retrying check would wait until the slider had healed itself.
  expect(await exposed.count()).toBe(1);
  await expect(status).toHaveText(`Testimonial ${count} of ${count}`);
  // Once it has settled, back over the start and forward again stays put.
  await page.waitForTimeout(2_500);
  for (let i = 0; i < count; i++) await previous.dispatchEvent("click");
  await next.dispatchEvent("click");
  await expect(status).toHaveText(`Testimonial 1 of ${count}`);
  await page.waitForTimeout(2_500);
  await expect(status).toHaveText(`Testimonial 1 of ${count}`);
  await expect(exposed).toHaveCount(1);
});

test("the phone menu is a labelled dialog with a close icon", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await ready(page, "/contact");
  await page.getByRole("button", { name: "open menu" }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu).toBeVisible();
  await expect(menu).toHaveAttribute("aria-modal", "true");
  await expect(menu.getByRole("button", { name: "close menu" }).locator("svg")).toHaveClass(
    /lucide-x\b/,
  );
  // Focus on the menu's own background, as a click there leaves it, stays in.
  await menu.focus();
  await page.keyboard.press("Shift+Tab");
  await expect(menu.getByRole("link", { name: "ABOUT US" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(page.getByRole("button", { name: "open menu" })).toBeFocused();
});

test("the contact form's labels are on screen, mark what is required, and its boxes can be seen", async ({
  page,
}) => {
  await ready(page, "/contact");
  for (const name of ["Your full name", "Email address", "Your message"]) {
    const label = page.getByText(`${name} (required)`, { exact: true });
    const field = page.getByLabel(name);
    const a = (await label.boundingBox())!;
    const b = (await field.boundingBox())!;
    expect(a.width, name).toBeGreaterThan(50);
    expect(a.y + a.height, `${name} is above its box`).toBeLessThanOrEqual(b.y);
    await expect(field).toHaveAttribute("required", "");
    await expect(field).toHaveCSS("border-top-color", "rgb(84, 120, 153)");
  }
});

test.describe("a phone turned sideways", () => {
  test.use({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  });
  const notice = (page: Page) => page.getByRole("dialog", { name: /portrait mode/i });

  for (const how of ["button", "Escape"]) {
    test(`the portrait notice closes by ${how} and stays closed`, async ({ page }) => {
      await ready(page, "/contact");
      await expect(notice(page)).toBeVisible();
      const box = (await notice(page).boundingBox())!;
      expect([box.x, box.y, box.width, box.height]).toEqual([0, 0, 844, 390]);
      const close = page.getByRole("button", { name: "Continue in landscape" });
      await expect(close).toBeFocused();
      if (how === "button") await close.click();
      else await page.keyboard.press("Escape");
      await expect(notice(page)).toHaveCount(0);
      // A turn there and back, then another page.
      await page.setViewportSize({ width: 390, height: 844 });
      await page.setViewportSize({ width: 844, height: 390 });
      await ready(page, "/gallery");
      await expect(notice(page)).toHaveCount(0);
    });
  }

  test("turning back to portrait hides it, and sideways again shows it", async ({ page }) => {
    await ready(page, "/contact");
    await expect(notice(page)).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(notice(page)).toHaveCount(0);
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(notice(page)).toBeVisible();
  });
});
