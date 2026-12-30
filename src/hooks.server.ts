import type { Handle } from "@sveltejs/kit/hooks";
import { setSecurityHeaders } from "$lib/security/headers";

export const handle: Handle = async ({ event, resolve }) => {
  const response = await resolve(event);
  setSecurityHeaders(response.headers, event.route.id);
  return response;
};
