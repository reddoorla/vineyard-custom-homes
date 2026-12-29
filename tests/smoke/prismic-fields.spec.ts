import { test, expect } from "@playwright/test";
import { NotFoundError, PrismicError } from "@prismicio/client";
import { vimeoIdOr } from "../../src/lib/hero";
import { gallerySlots } from "../../src/lib/gallerySlots";
import { routes } from "../../src/lib/prismic-routes";
import { orNull } from "../../src/lib/singletons";

// What the site makes of what an editor types and Prismic answers. No browser.

const ID = "1092190178";
for (const [typed, expected] of [
  [ID, ID],
  [` ${ID} `, ID],
  [`${ID}/ab12cd34ef`, `${ID}/ab12cd34ef`],
  [`${ID}?h=ab12cd34ef`, `${ID}/ab12cd34ef`],
  [`https://vimeo.com/${ID}`, ID],
  [`https://www.vimeo.com/${ID}?share=copy`, ID],
  [`vimeo.com/${ID}`, ID],
  [`//player.vimeo.com/video/${ID}`, ID],
  [`https://vimeo.com/${ID}/settings`, ID],
  [`https://vimeo.com/${ID}/ab12cd34ef`, `${ID}/ab12cd34ef`],
  [`https://vimeo.com/${ID}/0123456789?share=copy`, `${ID}/0123456789`],
  [`https://player.vimeo.com/video/${ID}?h=ab12cd34ef&dnt=1`, `${ID}/ab12cd34ef`],
  [`https://vimeo.com/manage/videos/${ID}`, ID],
  [`https://vimeo.com/manage/videos/${ID}/ab12cd34ef`, `${ID}/ab12cd34ef`],
  [`https://vimeo.com/showcase/123/video/${ID}`, ID],
  [`https://vimeo.com/channels/staffpicks/${ID}`, ID],
  [
    `<iframe title="x" src="https://player.vimeo.com/video/${ID}?badge=0&amp;h=ab12cd34ef" width="1"></iframe>`,
    `${ID}/ab12cd34ef`,
  ],
  ["", "7"],
  [null, "7"],
  ["not a video", "7"],
  ["https://vimeo.com/showcase/123", "7"],
  [`https://example.com/${ID}`, "7"],
  [`https://notvimeo.com/${ID}`, "7"],
] as const) {
  test(`a hero Vimeo field holding ${JSON.stringify(typed)} plays ${expected}`, () => {
    expect(vimeoIdOr(typed, "7")).toBe(expected);
  });
}

test("a preview of each page's document opens that page", () => {
  const path = (type: string, uid?: string) =>
    routes.find((r) => r.type === type && (!("uid" in r) || r.uid === uid))?.path;
  expect(path("page", "home")).toBe("/");
  expect(path("page", "other")).toBe("/:uid");
  expect(path("project")).toBe("/gallery/:uid");
  expect(path("gallery")).toBe("/gallery");
  expect(path("about")).toBe("/about");
});

test("a singleton nobody has made is null; any other failure is thrown", async () => {
  const none = new NotFoundError("No documents were returned", "", undefined);
  const down = new PrismicError("Prismic is down", "", undefined);
  expect(await orNull(Promise.resolve("document"))).toBe("document");
  expect(await orNull(Promise.reject(none))).toBeNull();
  await expect(orNull(Promise.reject(down))).rejects.toBe(down);
});

test("each gallery slot shows its own field's project; empty and hidden ones show none", () => {
  const names = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  const link = (id: string) => ({ link_type: "Document", id, type: "project", tags: [] });
  const gallery = (skip: string) =>
    Object.fromEntries(
      names.map((n) => [`project_${n}`, n === skip ? { link_type: "Any" } : link(`id-${n}`)]),
    ) as never;
  // Out of order, so a slot cannot be right by position.
  const projects = [...names].reverse().map((n) => ({ id: `id-${n}` })) as never[];
  const shown = (data: never, from: never[]) =>
    gallerySlots(data, from).map((p) => p?.id.replace("id-", "") ?? null);
  expect(shown(gallery(""), projects)).toEqual(names);
  expect(shown(gallery("four"), projects)[3]).toBeNull();
  expect(shown(gallery(""), projects.slice(1))[9]).toBeNull();
});
