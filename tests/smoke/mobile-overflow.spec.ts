import { test, expect, type Page } from "@playwright/test";
import { measure } from "@reddoorla/maintenance/smoke";

// No page may be wider than a phone or a tablet, and no text a visitor can see
// may run past the right edge. Ported from medical-solutions-of-texas
// tests/smoke/mobile-overflow.spec.ts (reddoorla/medical-solutions-of-texas#100)
// for P1-90 (reddoorla/reddoor-maintenance#1876). On 2026-11-01 /contact's
// divider SVG, a fixed width="486", made the page 403px wide on a 320px screen
// and 438px at 390 (#88).
//
// A plain desktop context at the device width, because Chromium's mobile
// emulation zooms the page out to fit and hides the overflow. Three changes
// from MSOT's check. Only text that straddles the edge counts: text wholly past
// it is a closed menu or a carousel slide parked off-screen, not a cut. Text the
// browser does not paint (hidden, or opacity 0) is skipped. And so is text an
// ancestor clips away entirely: the footer's sr-only <address> is a 1px box, so
// its nowrap lines run past the edge in layout but are never seen.
//
// Two more for P1-90h (reddoorla/reddoor-maintenance#1876, 2026-11-04). The
// page is measured once it has hydrated: the testimonial slider fills its
// slides in onMount, and the server sends "No testimonials available", so a
// measurement at `load` saw the placeholder. And a line that an ancestor
// hides whole is skipped: each line is cut down to every ancestor that clips x,
// and it counts as long as any of it is left. The slider's overflow-hidden frame
// ends 51.2px inside a 1280px screen, so the next slide's text, which lies across
// the edge in layout, is hidden whole. A line clipped anywhere short of being
// hidden, at the edge (the body's overflow-x: clip) or inside it, still counts
// if it runs past the edge.
//
// measure() is the fleet's shared check (reddoorla/reddoor-maintenance#1934), which
// carries fixture tests for each of these rules.
const ROUTES = ["/", "/about", "/contact", "/gallery", "/gallery/enzos"];
const WIDTHS = [320, 390, 768, 820, 1024, 1100, 1280, 1440];

async function gotoLoaded(page: Page, path: string) {
  const res = await page.goto(path, { waitUntil: "load" });
  // An unpublished page would otherwise measure the error page and pass.
  expect(res?.ok(), `${path} answered ${res?.status()}`).toBe(true);
  await page.evaluate(() => document.fonts.ready);
  // The root layout sets this in its onMount, which runs after every child's, so
  // the sliders have their slides. The settle loop below cannot tell a
  // server-sent placeholder from hydrated slides: both hold still.
  await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
}

// Controls on the measurement, kept from before it was shared: 260px-wide text starting 200px into a 390px
// screen, inside a box that ends at 100px. Whether that box hides the text
// depends on the containing block, not on the DOM (#113).
test.describe("what counts as cut", () => {
  test.use({ viewport: { width: 390, height: 800 } });
  const box = "overflow: hidden; width: 100px; height: 50px;";
  const text = "white-space: nowrap; width: 260px; left: 200px; top: 0; font: 20px monospace;";
  const label = (style: string) => `<div style="${text} ${style}">a label past the edge</div>`;
  const cases: [string, string, boolean][] = [
    [
      "an absolute label in a static clip box is not clipped by it",
      `<div style="position: relative"><div style="${box}">${label("position: absolute")}</div></div>`,
      true,
    ],
    [
      "an absolute label in a relative clip box is hidden whole",
      `<div style="position: relative; ${box}">${label("position: absolute")}</div>`,
      false,
    ],
    [
      "a fixed label escapes even a relative clip box",
      `<div style="position: relative; ${box}">${label("position: fixed")}</div>`,
      true,
    ],
    [
      "a fixed label in a transformed clip box is hidden whole",
      `<div style="translate: 0 0; ${box}">${label("position: fixed")}</div>`,
      false,
    ],
    [
      "a label under the clip box's 300px right border is hidden whole",
      `<div style="position: relative; ${box} border-right: 300px solid">${label("position: absolute")}</div>`,
      false,
    ],
  ];
  for (const [name, html, isCut] of cases) {
    test(name, async ({ page }) => {
      await page.setContent(`<body style="margin: 0; overflow-x: clip">${html}</body>`);
      const { cut } = await measure(page);
      expect(cut).toEqual(isCut ? ['<div> "a label past the edge"'] : []);
    });
  }
});

for (const width of WIDTHS) {
  test.describe(`at ${width}px`, () => {
    test.use({ viewport: { width, height: 800 } });

    for (const path of ROUTES) {
      test(`${path} has no horizontal overflow`, async ({ page }) => {
        await gotoLoaded(page, path);
        // Measure until two readings 300ms apart agree, so a result that is still
        // changing is not the one asserted. Readings compare scrollWidth and the
        // cut lines only, not positions. Fails if they never agree.
        let last = "";
        let reading = await measure(page);
        for (let i = 0; i < 10 && JSON.stringify(reading) !== last; i++) {
          last = JSON.stringify(reading);
          await page.waitForTimeout(300);
          reading = await measure(page);
        }
        expect(JSON.stringify(reading), "readings never settled").toBe(last);
        const { scrollWidth, clientWidth, cut } = reading;
        expect(scrollWidth, `page is wider than ${clientWidth}px`).toBeLessThanOrEqual(clientWidth);
        expect(cut, `text cut off at the ${clientWidth}px edge`).toEqual([]);
      });
    }
  });
}
