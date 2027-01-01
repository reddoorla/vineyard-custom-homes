import { test, expect } from "@playwright/test";

// Kit turns a dropped connection into an `error` result, and applying one
// replaces the page, and the typed message, with the site's error page.
// Every POST is aborted, so nothing is sent.
test("a send that gets no answer keeps the message and moves to the reason", async ({ page }) => {
  // A cold dev server can take 30s to hydrate the page.
  test.setTimeout(60_000);
  await page.route("**/contact*", (route) =>
    route.request().method() === "POST" ? route.abort("internetdisconnected") : route.fallback(),
  );
  await page.goto("/contact");
  await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
  await page.getByLabel("Your full name").fill("Pat Buyer");
  await page.getByLabel("Email address").fill("buyer@example.com");
  await page.getByLabel("Your message").fill("Hello");
  for (let i = 0; i < 2; i++) {
    await page.getByRole("button", { name: "Send Message" }).click();
    const alert = page.getByRole("alert");
    await expect(alert).toContainText("couldn't send");
    await expect(alert).toBeFocused();
    await expect(page.getByLabel("Your message")).toHaveValue("Hello");
  }
});
