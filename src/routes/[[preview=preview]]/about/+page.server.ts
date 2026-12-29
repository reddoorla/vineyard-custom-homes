import { createClient } from "$lib/prismicio";
import { orNull } from "$lib/singletons";

export async function load({ fetch, cookies }) {
  const client = createClient({ fetch, cookies });

  // The About singleton holds only the hero's still and video. Until an editor
  // creates and publishes it, the page keeps its built-in hero.
  const page = await orNull(client.getSingle("about"));

  const ownerTestimonials = await client.getSingle("testimonials");

  const contractorTestimonials = await client.getSingle("contractorTestimonials");

  return {
    page,
    ownerTestimonials,
    contractorTestimonials,
  };
}

export function entries() {
  return [{}];
}
