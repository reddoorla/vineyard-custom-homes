<script lang="ts">
  import BackgroundVideo from "$lib/components/BackgroundVideo.svelte";
  import BackgroundVideoToggle from "$lib/components/BackgroundVideoToggle.svelte";
  import { BackgroundVideo as Video } from "$lib/backgroundVideo.svelte";
  import { isFilled } from "@prismicio/client";
  import type { ProjectDocument } from "../../../prismicio-types";
  import { PrismicImage } from "@prismicio/svelte";
  import { vimeoIdOr } from "$lib/hero";
  import { cappedWidths } from "@reddoorla/maintenance/images";

  interface ProjectImageProps {
    project?: ProjectDocument | null;
    isVertical?: boolean;
    class?: string;
    /** The photo's `sizes`: how wide the tile is on screen. */
    sizes?: string;
  }

  const video = new Video();
  let isHovered = $state(false);

  let {
    project,
    class: passedClasses = "",
    isVertical = false,
    sizes = "(min-width: 768px) 46vw, 92vw",
  }: ProjectImageProps = $props();

  const vimeoId = $derived(
    vimeoIdOr(project?.data.preview_vimeo, vimeoIdOr(project?.data.hero_vimeo_id, "")),
  );
</script>

{#if project}
  <!-- The link clips, not this box, which would cut off the link's focus ring;
       min-h-0 lets it shrink in a gallery column, as clipping did.
       The pause button sits beside the link, not in it: a button inside a link
       is invalid, and pressing it would open the project. -->
  <div class="{passedClasses} w-full min-h-0 relative" data-project-tile>
    <a
      class="absolute inset-0 overflow-hidden transition-opacity duration-500 hover:opacity-95 active:brightness-50"
      href={"/gallery/" + project.uid}
      onmouseover={() => (isHovered = true)}
      onmouseout={() => (isHovered = false)}
      onfocus={() => (isHovered = true)}
      onblur={() => (isHovered = false)}
    >
      <!-- alt="": the project's name below is what the link is called. -->
      <PrismicImage
        field={isFilled.image(project.data.preview_image)
          ? project.data.preview_image
          : project.data.hero_image}
        widths={cappedWidths(
          isFilled.image(project.data.preview_image)
            ? project.data.preview_image
            : project.data.hero_image,
        )}
        {sizes}
        alt=""
        loading="lazy"
        class="h-full w-full object-cover absolute top-0 left-0 transition duration-1000 {isHovered
          ? 'scale-105'
          : ''}"
      />
      <BackgroundVideo
        {video}
        {vimeoId}
        class="absolute top-1/2 left-1/2 -translate-1/2 pointer-events-none object-cover {isVertical
          ? 'w-[120%] aspect-[9/16]'
          : 'w-[120%] h-[120%]'}"
      />
      <div
        class="w-full h-full absolute top-0 left-0 bg-dark opacity-15 hover:opacity-0 transition-opacity duration-500"
      ></div>
      <h3 class="text-white text-center w-full absolute bottom-9 pointer-events-none">
        {project.data.preview_title || project.data.title}
      </h3>
    </a>
    <!-- At the top: the project's name runs along the bottom. -->
    <BackgroundVideoToggle {video} class="top-4 right-4" />
  </div>
{/if}
