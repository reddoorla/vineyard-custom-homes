import { NotFoundError } from "@prismicio/client";

/** A singleton document an editor may not have created yet: null when Prismic
 *  has none. Any other failure is thrown, so an outage never reads as "empty". */
export const orNull = <T>(request: Promise<T>): Promise<T | null> =>
  request.catch((err) => {
    if (err instanceof NotFoundError) return null;
    throw err;
  });
