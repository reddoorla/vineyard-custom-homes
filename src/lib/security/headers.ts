/**
 * The security headers of a response a function renders (/contact, a 404, the
 * API routes). Netlify applies netlify.toml's `[[headers]]` to static files
 * only; tests/smoke/security-headers.spec.ts holds the two equal.
 */
const BASE = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), interest-cohort=()",
};

export const PAGE_HEADERS: Record<string, string> = {
  ...BASE,
  "X-Frame-Options": "SAMEORIGIN",
  "Cross-Origin-Opener-Policy": "same-origin",
};

/**
 * /slice-simulator is the one page another origin frames: Prismic's Type Builder
 * and Page Builder show slice previews in it, as does a local simulator URL.
 * X-Frame-Options cannot name an origin, so this page names its framers in a CSP
 * instead. Cross-Origin-Opener-Policy does nothing in a frame.
 */
export const SIMULATOR_HEADERS: Record<string, string> = {
  ...BASE,
  "Content-Security-Policy":
    "frame-ancestors 'self' http://localhost:* https://*.prismic.io https://prismic.io",
};

export function setSecurityHeaders(headers: Headers, routeId: string | null): void {
  const values = routeId === "/slice-simulator" ? SIMULATOR_HEADERS : PAGE_HEADERS;
  for (const [name, value] of Object.entries(values)) headers.set(name, value);
}
