import { test, expect, type Page } from "@playwright/test";

// The project page component itself, through /dev/project-page.
const open = async (page: Page, which: string) => {
  await page.goto(`/dev/project-page?case=${which}`, { waitUntil: "domcontentloaded" });
  await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
};

const quoteBox = (page: Page) => page.locator("[data-project-quote]");

test("a project page shows its credits, then its testimonial 164px below", async ({ page }) => {
  await open(page, "full");
  await expect(page.locator("[data-extended-team]")).toContainText("Bob Thompson");
  await expect(quoteBox(page).locator("blockquote")).toHaveText(
    "They built it as if it were their own.",
  );
  await expect(quoteBox(page).locator("figcaption")).toHaveText("The Fixture Family");
  const team = (await page.locator("[data-extended-team]").boundingBox())!;
  const quote = (await quoteBox(page).boundingBox())!;
  expect(quote.y - (team.y + team.height)).toBeCloseTo(164, 0);
});

test("with no credits, the testimonial sits at the section's own 128px padding", async ({
  page,
}) => {
  await open(page, "no-credits");
  await expect(page.locator("[data-extended-team]")).toHaveCount(0);
  const top = await quoteBox(page).evaluate(
    (el) => el.getBoundingClientRect().top - el.closest("section")!.getBoundingClientRect().top,
  );
  expect(top).toBeCloseTo(128, 0);
});

test("with no testimonial, the page has no empty quote", async ({ page }) => {
  await open(page, "no-quote");
  await expect(page.locator("[data-extended-team]")).toHaveCount(1);
  await expect(quoteBox(page)).toHaveCount(0);
});

test("with neither, the page has no blank band", async ({ page }) => {
  await open(page, "bare");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Fixture House");
  await expect(page.locator("[data-project-words]")).toHaveCount(0);
});
