import { test, expect, type Page } from "@playwright/test";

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

function measure(page: Page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const cut: string[] = [];
    // True when the box holds even its fixed descendants.
    const holdsFixed = (cs: CSSStyleDeclaration) =>
      [cs.transform, cs.translate, cs.rotate, cs.scale, cs.perspective, cs.filter].some(
        (v) => v && v !== "none",
      ) ||
      cs.backdropFilter !== "none" ||
      /paint|layout|strict|content/.test(cs.contain) ||
      /transform|translate|rotate|scale|perspective|filter/.test(cs.willChange);
    // The boxes that clip an element's own text, innermost first, each with the
    // axes it clips and its padding box, which is where CSS clips. An overflow
    // box clips only what its containing blocks lead to it: a fixed element
    // escapes every ancestor that does not hold fixed boxes, and an absolute one
    // escapes each static ancestor below its containing block (#113).
    const clippers = (el: Element) => {
      const found: {
        x: boolean;
        y: boolean;
        box: Record<"left" | "right" | "top" | "bottom", number>;
      }[] = [];
      let position = "static";
      for (let a: Element | null = el; a && a !== document.documentElement; a = a.parentElement) {
        const cs = getComputedStyle(a);
        if (cs.display === "contents") continue;
        if (a !== el) {
          if (position === "fixed" && !holdsFixed(cs)) continue;
          if (position === "absolute" && cs.position === "static" && !holdsFixed(cs)) continue;
        }
        position = cs.position;
        const [x, y] = [cs.overflowX !== "visible", cs.overflowY !== "visible"];
        if (!x && !y) continue;
        const b = a.getBoundingClientRect();
        found.push({
          x,
          y,
          box: {
            left: b.left + parseFloat(cs.borderLeftWidth),
            right: b.right - parseFloat(cs.borderRightWidth),
            top: b.top + parseFloat(cs.borderTopWidth),
            bottom: b.bottom - parseFloat(cs.borderBottomWidth),
          },
        });
      }
      return found;
    };
    // True when the text's element or an ancestor clips it away entirely on an axis it clips:
    // the sr-only pattern (1px, overflow hidden) or a collapsed panel. An
    // ancestor that clips only x while 0px tall still paints the text, so the
    // axes are checked separately; display: contents boxes have no rect.
    const clippedAway = (el: Element) =>
      clippers(el).some(
        ({ x, y, box }) => (x && box.right - box.left <= 1) || (y && box.bottom - box.top <= 1),
      );
    // True when the boxes that clip x leave none of the rect.
    const hiddenWholeX = (el: Element | null, r: DOMRect) => {
      let [left, right] = [r.left, r.right];
      for (const { x, box } of el ? clippers(el) : []) {
        if (x) [left, right] = [Math.max(left, box.left), Math.min(right, box.right)];
      }
      return right <= left;
    };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent?.trim()) continue;
      const el = n.parentElement;
      if (el && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      if (el && clippedAway(el)) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      const past = [...range.getClientRects()].filter((r) => r.width > 0 && r.right > vw + 1);
      if (past.some((r) => r.left < vw - 1 && !hiddenWholeX(el, r))) {
        cut.push(`<${el?.tagName.toLowerCase()}> "${n.textContent.trim().slice(0, 60)}"`);
      }
    }
    return { scrollWidth: document.documentElement.scrollWidth, clientWidth: vw, cut };
  });
}

// The measurement's own controls: 260px-wide text starting 200px into a 390px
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
