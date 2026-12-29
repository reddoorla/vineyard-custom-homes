import { test, expect, type Page } from "@playwright/test";

// Background videos mount only without reduced motion, which the shared config
// emulates everywhere; background-video.spec.ts tests the reduced case.
test.use({ contextOptions: { reducedMotion: "no-preference" } });

// The two-col ContentWidthMedia boxes take the editor's `image aspect`.
// /dev/content-width-media renders the slice once per option.
const ROUTE = "/dev/content-width-media";

// [width / height of each column box] by option, at md and up and below md.
// 9:16 and 1:1 fall back to 4:3 on a phone; 3:4 and 2:3 stay portrait.
const expected: Record<string, { desktop: number; phone: number }> = {
  "9:16": { desktop: 9 / 16, phone: 4 / 3 },
  "1:1": { desktop: 1, phone: 4 / 3 },
  "3:4": { desktop: 3 / 4, phone: 3 / 4 },
  "2:3": { desktop: 2 / 3, phone: 2 / 3 },
};

async function columns(page: Page, aspect: string) {
  const images = page.locator(`section[data-aspect="${aspect}"] img`);
  await expect(images).toHaveCount(2);
  return Promise.all(
    [0, 1].map((i) =>
      images.nth(i).evaluate((img) => {
        const box = img.parentElement!.getBoundingClientRect();
        return {
          ratio: box.width / box.height,
          width: box.width,
          fit: getComputedStyle(img).objectFit,
          fills: Math.abs(img.getBoundingClientRect().height - img.parentElement!.clientHeight) < 1,
        };
      }),
    ),
  );
}

for (const [viewport, size] of [
  ["desktop", { width: 1280, height: 900 }],
  ["phone", { width: 390, height: 844 }],
] as const) {
  test(`two-col boxes take each image aspect at ${viewport} width, cropped not stretched`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.goto(ROUTE, { waitUntil: "domcontentloaded" });
    for (const [aspect, ratios] of Object.entries(expected)) {
      for (const column of await columns(page, aspect)) {
        expect(column.ratio, `${aspect} at ${viewport}`).toBeCloseTo(ratios[viewport], 2);
        expect(column.fit, `${aspect} at ${viewport}`).toBe("cover");
        expect(column.fills, `${aspect} at ${viewport}: image fills its box`).toBe(true);
        if (viewport === "desktop") expect(column.width).toBeLessThan(size.width / 2);
      }
    }
  });
}

// The single takes its own `image aspect`. 16:9, and a single whose value is
// absent, null, empty or unknown, keep the 4:3 phone box they have always had
// (below md, 768px); 4:3, 3:2 and 1:1 hold at every width; `none` takes the
// photo's own shape (3000×1776 landscape,
// 1920×2560 portrait), and falls back to 16:9 for a single with a video or a
// photo with no dimensions.
const sixteenNine = { phone: 4 / 3, wide: 16 / 9 };
const singles: Record<string, { phone: number; wide: number }> = {
  "16:9": sixteenNine,
  unset: sixteenNine,
  null: sixteenNine,
  empty: sixteenNine,
  unknown: sixteenNine,
  "4:3": { phone: 4 / 3, wide: 4 / 3 },
  "3:2": { phone: 3 / 2, wide: 3 / 2 },
  "1:1": { phone: 1, wide: 1 },
  none: { phone: 3000 / 1776, wide: 3000 / 1776 },
  "none-portrait": { phone: 1920 / 2560, wide: 1920 / 2560 },
  "none-shapeless": sixteenNine,
  "none-video": sixteenNine,
  "16:9-video": sixteenNine,
  "4:3-video": { phone: 4 / 3, wide: 4 / 3 },
  "1:1-video": { phone: 1, wide: 1 },
};

// 767 and 768 pin the md breakpoint where 16:9 leaves its phone box.
for (const width of [390, 767, 768, 1100, 1440]) {
  test(`single boxes take each image aspect at ${width}px, within 1%, cropped not stretched`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(ROUTE, { waitUntil: "domcontentloaded" });
    for (const [key, ratios] of Object.entries(singles)) {
      const img = page.locator(`section[data-single="${key}"] img`);
      await expect(img).toHaveCount(1);
      const box = await img.evaluate((el) => {
        const r = el.parentElement!.getBoundingClientRect();
        return {
          ratio: r.width / r.height,
          width: r.width,
          fit: getComputedStyle(el).objectFit,
          fills: Math.abs(el.getBoundingClientRect().height - el.parentElement!.clientHeight) < 1,
        };
      });
      const expected = width < 768 ? ratios.phone : ratios.wide;
      // Soft, so one run names every option whose box is wrong.
      expect
        .soft(
          Math.abs(box.ratio / expected - 1),
          `${key} at ${width}: ${box.ratio.toFixed(4)} against ${expected.toFixed(4)}`,
        )
        .toBeLessThan(0.01);
      expect(box.width, `${key} at ${width}: full content width`).toBeGreaterThan(width * 0.9);
      expect(box.fit, `${key} at ${width}`).toBe("cover");
      expect(box.fills, `${key} at ${width}: image fills its box`).toBe(true);
    }
  });

  test(`a single's background video covers its box at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(ROUTE, { waitUntil: "domcontentloaded" });
    // VimeoGate mounts the iframe on the first pointer move after hydration,
    // so keep moving until it does.
    let x = 10;
    await expect(async () => {
      await page.mouse.move((x += 7), 40);
      await expect(page.locator(`section[data-single="16:9-video"] iframe`)).toBeAttached({
        timeout: 2000,
      });
    }).toPass({ timeout: 30_000 });
    for (const key of ["16:9-video", "4:3-video", "1:1-video", "none-video"]) {
      const frame = page.locator(`section[data-single="${key}"] iframe`);
      await expect(frame, key).toHaveCount(1);
      await frame.scrollIntoViewIfNeeded();
      const { box, video, outside } = await frame.evaluate((el) => {
        const box = el.closest("section")!.querySelector("img")!.parentElement!;
        const b = box.getBoundingClientRect();
        const v = el.getBoundingClientRect();
        // What paints just outside the box's left and right edges, in the page
        // margin: the cropped video must not.
        const y = (Math.max(b.top, 0) + Math.min(b.bottom, innerHeight)) / 2;
        const outside = [b.left - 4, b.right + 4].map((x) => {
          const hit = document.elementFromPoint(x, y);
          return hit === el || el.contains(hit);
        });
        return {
          box: { left: b.left, right: b.right, top: b.top, bottom: b.bottom },
          video: {
            left: v.left,
            right: v.right,
            top: v.top,
            bottom: v.bottom,
            ratio: v.width / v.height,
          },
          outside,
        };
      });
      expect(outside, `${key} at ${width}: video cropped to its box`).toEqual([false, false]);
      expect(
        Math.abs(video.ratio / (16 / 9) - 1),
        `${key} at ${width}: video is 16:9`,
      ).toBeLessThan(0.01);
      expect(video.left, `${key} at ${width}`).toBeLessThanOrEqual(box.left + 1);
      expect(video.right, `${key} at ${width}`).toBeGreaterThanOrEqual(box.right - 1);
      expect(video.top, `${key} at ${width}`).toBeLessThanOrEqual(box.top + 1);
      expect(video.bottom, `${key} at ${width}`).toBeGreaterThanOrEqual(box.bottom - 1);
      // Centred, so both sides are cropped equally (#121).
      const middle = (r: { left: number; right: number }) => (r.left + r.right) / 2;
      expect(Math.abs(middle(video) - middle(box)), `${key} at ${width}: centred`).toBeLessThan(1);
    }
  });
}

test("a slice photo nobody has described is still called a photo, never its file name", async ({
  page,
}) => {
  await page.goto(ROUTE, { waitUntil: "domcontentloaded" });
  const alts = await page
    .locator("section img")
    .evaluateAll((imgs) => imgs.map((img) => img.getAttribute("alt")));
  expect(alts.length).toBeGreaterThan(0);
  expect(alts.filter((alt) => !alt?.trim())).toEqual([]);
  expect(alts).toContain("Vineyard Custom Homes project photo");
});
