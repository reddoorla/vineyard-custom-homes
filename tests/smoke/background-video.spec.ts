import { test, expect, type Page } from "@playwright/test";

// The muted background loops: decoration that can be stopped (#83, #90). Vimeo
// is a stub that speaks its postMessage protocol: it ignores everything until
// it says `ready`, starts itself then, and shows its state in its <body>. With
// `held` it says so only when the test calls `becomeReady()` in its frame.

const stub = (held: boolean) => `<!doctype html><body data-state="loading"><script>
  let ready = false;
  addEventListener("message", (e) => {
    if (ready && (e.data.method === "pause" || e.data.method === "play"))
      document.body.dataset.state = e.data.method === "pause" ? "paused" : "playing";
  });
  window.becomeReady = () => {
    ready = true;
    document.body.dataset.state = "playing";
    parent.postMessage(JSON.stringify({ event: "ready" }), "*");
  };
  if (!${held}) window.becomeReady();
</script>`;

const FRAME = 'iframe[src*="player.vimeo.com"]';

async function open(page: Page, path: string, held = false) {
  const requests: string[] = [];
  await page.route("https://player.vimeo.com/**", (route) => {
    requests.push(route.request().url());
    return route.fulfill({ contentType: "text/html", body: stub(held) });
  });
  // No test here looks at a photo, and the dev server encodes each on request,
  // for seconds at a time.
  await page.route(/\/@imagetools\/|images\.prismic\.io/, (r) => r.abort());
  await page.goto(path, { waitUntil: "domcontentloaded" });
  await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
  // The videos mount on the first input after hydration (VimeoGate).
  await page.keyboard.press("Shift");
  return requests;
}

const state = (page: Page, index: number) => page.frameLocator(FRAME).nth(index).locator("body");

test.describe("with motion", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("each hero video has its own pause and play button", async ({ page }) => {
    await open(page, "/dev/heroes?page=home&case=empty");
    const buttons = page.locator("[data-video-toggle]");
    await expect(buttons).toHaveCount(2);
    await expect(state(page, 0)).toHaveAttribute("data-state", "playing");
    await expect(state(page, 1)).toHaveAttribute("data-state", "playing");

    await buttons.nth(0).click();
    await expect(buttons.nth(0)).toHaveAccessibleName("Play background video");
    await expect(state(page, 0)).toHaveAttribute("data-state", "paused");
    await expect(state(page, 1)).toHaveAttribute("data-state", "playing");

    await buttons.nth(0).click();
    await expect(buttons.nth(0)).toHaveAccessibleName("Pause background video");
    await expect(state(page, 0)).toHaveAttribute("data-state", "playing");
  });

  test("a pause pressed before the player is ready still holds", async ({ page }) => {
    await open(page, "/dev/heroes?page=gallery&case=empty", true);
    await page.locator("[data-video-toggle]").click();
    await expect(state(page, 0)).toHaveAttribute("data-state", "loading");
    await state(page, 0).evaluate(() =>
      (window as unknown as { becomeReady: () => void }).becomeReady(),
    );
    await expect(state(page, 0)).toHaveAttribute("data-state", "paused");
    // And it was the last word, not a moment on the way.
    await page.waitForTimeout(300);
    await expect(state(page, 0)).toHaveAttribute("data-state", "paused");
  });

  for (const width of [1280, 900, 390]) {
    test(`a hero's button is on screen, in the corner of its video, at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 844 });
      await open(page, "/dev/heroes?page=home&case=empty");
      const box = (await page.locator("[data-video-toggle]").first().boundingBox())!;
      expect(box.x + box.width).toBeCloseTo(width - 16, 0);
      expect(box.y + box.height).toBeCloseTo(844 * 0.8 - 16, 0);
      expect(box.width).toBeGreaterThanOrEqual(40);
      expect(box.height).toBeGreaterThanOrEqual(40);
    });
  }

  test("the embeds are out of the tab order and hidden from screen readers", async ({ page }) => {
    for (const path of ["/dev/heroes?page=home&case=empty", "/dev/gallery-grid"]) {
      await open(page, path);
      const frames = page.locator(FRAME);
      await expect(frames).not.toHaveCount(0);
      for (const frame of await frames.all()) {
        await expect(frame).toHaveAttribute("tabindex", "-1");
        await expect(frame).toHaveAttribute("aria-hidden", "true");
      }
    }
  });

  test("a project tile's button pauses its video and does not open the project", async ({
    page,
  }) => {
    await open(page, "/dev/gallery-grid");
    const tile = page.locator('[data-case="video"] [data-project-tile]');
    const button = tile.locator("[data-video-toggle]");
    await expect(page.locator("a [data-video-toggle]")).toHaveCount(0);
    await button.click();
    await expect(state(page, 0)).toHaveAttribute("data-state", "paused");
    await expect(page).toHaveURL(/\/dev\/gallery-grid$/);
    // The button is clear of the project's name, whatever its length.
    const name = (await tile.getByRole("heading").boundingBox())!;
    const box = (await button.boundingBox())!;
    expect(box.y + box.height).toBeLessThan(name.y);
    // And nothing around the link cuts off its focus ring.
    await expect(tile).toHaveCSS("overflow", "visible");
    await tile.locator("a").focus();
    await page.keyboard.press("Tab");
    await expect(button).toBeFocused();
  });

  test("each column's loop has a button inside its own box", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await open(page, "/dev/content-width-media");
    const row = page.locator('[data-player-case="two-off"]');
    await expect(row.locator("[data-video-toggle]")).toHaveCount(2);
    const offsets = await row.locator("[data-video-toggle]").evaluateAll((els) =>
      els.map((el) => {
        const b = el.getBoundingClientRect();
        const i = el.parentElement!.querySelector("img")!.getBoundingClientRect();
        return [i.right - b.right, i.bottom - b.bottom].map(Math.round);
      }),
    );
    expect(offsets).toEqual([
      [16, 16],
      [16, 16],
    ]);
    // A player has controls of its own.
    await expect(page.locator('[data-player-case="single"] [data-video-toggle]')).toHaveCount(0);
  });

  test("a field with no id in it embeds nothing", async ({ page }) => {
    await open(page, "/dev/content-width-media");
    await expect(page.locator('[data-player-case="single-off"] iframe')).toHaveCount(1);
    for (const key of ["no-id-off", "no-id-two"]) {
      await expect(page.locator(`[data-player-case="${key}"] img`), key).not.toHaveCount(0);
      await expect(page.locator(`[data-player-case="${key}"] iframe`), key).toHaveCount(0);
    }
  });

  test("an unlisted hero video keeps its hash", async ({ page }) => {
    await open(page, "/dev/heroes?page=gallery&case=unlisted");
    const src = new URL((await page.locator(FRAME).getAttribute("src"))!);
    expect(src.pathname).toBe("/video/333333333");
    expect(src.searchParams.get("h")).toBe("ab12cd34ef");
    expect(src.searchParams.get("background")).toBe("1");
  });
});

test("with reduced motion there is the still alone: no video, no button, nothing from Vimeo", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of [
    "/dev/heroes?page=home&case=empty",
    "/dev/gallery-grid",
    "/dev/content-width-media",
  ]) {
    const requests = await open(page, path);
    await page.mouse.move(200, 200);
    await page.waitForTimeout(500);
    await expect(page.locator(`${FRAME}[src*="background=1"]`), path).toHaveCount(0);
    await expect(page.locator("[data-video-toggle]"), path).toHaveCount(0);
    expect(requests.filter((url) => url.includes("background=1"))).toEqual([]);
    await expect(page.locator("img").nth(1), path).toBeAttached();
  }
});
