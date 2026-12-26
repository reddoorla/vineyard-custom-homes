<script lang="ts">
  // The real project page component with fixture content, so a test can pin how
  // the page wires its credits and testimonial (#140, #141): ?case=full has
  // both, no-credits only the testimonial, no-quote only the credits, and bare
  // neither. Behind the /dev guard; tests/smoke/project-page.spec.ts reads it.
  import { page } from "$app/state";
  import ProjectPage from "../../[[preview=preview]]/gallery/[uid]/+page.svelte";

  const which = page.url.searchParams.get("case");
  const credits = which === "full" || which === "no-quote";
  const quote = which === "full" || which === "no-credits";

  const data = {
    page: {
      data: {
        title: "Fixture House",
        hero_image: {},
        hero_vimeo_id: null,
        team: credits ? [{ name: "Bob Thompson", label: "Architect" }] : [],
        testimonial: quote ? "They built it as if it were their own." : null,
        testimonial_attribution: quote ? "The Fixture Family" : null,
        slices: [],
      },
    },
    vimeo: {},
  } as never;
</script>

<ProjectPage {data} />
