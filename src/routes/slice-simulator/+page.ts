// Server-rendered, so src/hooks.server.ts and not netlify.toml's static headers
// decides who may frame it: Prismic does, from another origin. Prerendered, it
// would carry X-Frame-Options: SAMEORIGIN and every slice preview would fail.
export const prerender = false;
