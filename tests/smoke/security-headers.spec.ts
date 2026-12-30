import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { PAGE_HEADERS, SIMULATOR_HEADERS } from "../../src/lib/security/headers";
import { prerender } from "../../src/routes/slice-simulator/+page";

/** netlify.toml's headers for `/*`: what every prerendered page is sent. */
function netlifyHeaders(): Record<string, string> {
  const block = readFileSync("netlify.toml", "utf8")
    .split(/^(?=\[\[)/m)
    .find((part) => part.startsWith("[[headers]]") && part.includes('for = "/*"'));
  const lines = block?.split("[headers.values]")[1].trim().split("\n") ?? [];
  return Object.fromEntries(
    lines.map((line) => {
      const read = /^\s*([\w-]+) = "([^"]*)"$/.exec(line);
      if (!read) throw new Error(`netlify.toml: cannot read the header line ${line}`);
      return [read[1], read[2]];
    }),
  );
}

test("static files and rendered pages carry the same headers", () => {
  expect(netlifyHeaders()).toEqual(PAGE_HEADERS);
});

for (const path of ["/contact", "/no-such-page-here"]) {
  test(`${path} carries the security headers`, async ({ request }) => {
    const headers = (await request.get(path, { maxRedirects: 0 })).headers();
    for (const [name, value] of Object.entries(PAGE_HEADERS))
      expect(headers[name.toLowerCase()], name).toBe(value);
  });
}

test("the slice simulator names its framers and sends no X-Frame-Options", async ({ request }) => {
  const headers = (await request.get("/slice-simulator")).headers();
  for (const [name, value] of Object.entries(SIMULATOR_HEADERS))
    expect(headers[name.toLowerCase()], name).toBe(value);
  expect(headers["x-frame-options"]).toBeUndefined();
});

// This suite runs on the dev server, where the hook answers every page. Built, a
// prerendered simulator is a static file with netlify.toml's SAMEORIGIN.
test("the slice simulator is rendered on request", () => {
  expect(prerender).toBe(false);
});

// A real frame from another origin: the header text alone does not prove that a
// browser lets Prismic in and keeps everyone else out. The site is served under
// a made-up public name, with its real responses: Chrome blocks any public page
// from framing localhost, which would pass the two "cannot" cases by itself.
const SITE = "https://site.example";
for (const [framer, path, shown] of [
  ["https://example-repo.prismic.io/builder", "/slice-simulator", true],
  ["https://example.com/", "/slice-simulator", false],
  ["https://example-repo.prismic.io/builder", "/", false],
] as const) {
  test(`${new URL(framer).host} ${shown ? "can" : "cannot"} frame ${path}`, async ({
    page,
    baseURL,
  }) => {
    await page.route(`${SITE}/**`, async (route) => {
      // Only the document's own headers decide, so its scripts are not needed.
      if (route.request().resourceType() !== "document") return route.abort();
      const url = new URL(route.request().url());
      const response = await route.fetch({ url: new URL(url.pathname + url.search, baseURL).href });
      await route.fulfill({ response });
    });
    await page.route(framer, (route) =>
      route.fulfill({
        contentType: "text/html",
        body: `<iframe src="${SITE}${path}" onload="document.title = 'settled'"></iframe>`,
      }),
    );
    await page.goto(framer);
    await expect(page).toHaveTitle("settled");
    const framed = page.frames().find((frame) => frame !== page.mainFrame());
    expect(framed?.url()).toBe(shown ? `${SITE}${path}` : "chrome-error://chromewebdata/");
  });
}
