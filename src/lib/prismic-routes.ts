import type { ClientConfig } from "@prismicio/client";

/**
 * How a document's `url` field is resolved: a preview opens its document's own
 * page through these, and falls back to "/" for a type with no entry. Apart
 * from the client so a test can read them outside SvelteKit.
 *
 * {@link https://prismic.io/docs/route-resolver#route-resolver}
 */
export const routes = [
  { type: "page", uid: "home", path: "/" },
  { type: "page", path: "/:uid" },
  { type: "project", path: "/gallery/:uid" },
  // The two singletons (the About type may not exist in Prismic yet; the API
  // accepts a route for it all the same, checked 2026-11-20).
  { type: "gallery", path: "/gallery" },
  { type: "about", path: "/about" },
] satisfies ClientConfig["routes"];
