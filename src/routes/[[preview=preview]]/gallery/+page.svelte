<script lang="ts">
  import vchMark from "$lib/assets/icons/vch-mark-lightsvg.svg";
  import vchVideoThumb from "$lib/assets/images/homethumb.jpg?as=run";
  import ContentWidth from "$lib/components/ContentWidth/ContentWidth.svelte";
  import GalleryGrid from "$lib/components/GalleryGrid.svelte";
  import ScreenWidthMedia from "$lib/components/ScreenWidth/ScreenWidthMedia.svelte";
  import { vimeoIdOr } from "$lib/hero";
  import { gallerySlots } from "$lib/gallerySlots";

  let { data } = $props();

  const content = $derived(data.page.data);

  const slots = $derived(gallerySlots(content, data.projects));
</script>

<ScreenWidthMedia
  darken
  vimeoId={vimeoIdOr(content.hero_vimeo_id, "1092190178")}
  field={content.hero_image}
  src={vchVideoThumb}
>
  <div class="w-full h-full flex items-center justify-center">
    <img src={vchMark} class="w-24 z-10" alt="vch logomark" />
  </div>
</ScreenWidthMedia>

<section class="py-32">
  <ContentWidth>
    <h1 class="sr-only">Our Work</h1>
    <figure class="flex flex-col items-center">
      <blockquote class="type-h1 text-dark uppercase text-center max-w-[900px]">
        {content.testimonial}
      </blockquote>
      <figcaption class="type-h3 text-dark mt-16">{content.testimonial_attribution}</figcaption>
    </figure>
    <div class="flex flex-col items-center justify-center mt-16">
      <div class="h-0 w-3 border-light border-b-[1px] -translate-x-[0.5px]"></div>
      <div class="h-20 w-0 border-r-1 -translate-x-[0.5px] border-light"></div>
      <div
        class="w-16 h-16 rounded-full border-1 border-light relative flex flex-col items-center justify-center gap-[3px]"
      >
        <div class="label text-dark translate-x-[0.5px]">01</div>
        <div class="h-[0.5px] w-full bg-light"></div>
        <div class="label text-dark translate-x-[0.5px]">V</div>
      </div>
    </div>
  </ContentWidth>
</section>
<section class="pb-32">
  <ContentWidth class="flex flex-col gap-9">
    <h2 class="sr-only">Projects</h2>
    <GalleryGrid {slots} />
  </ContentWidth>
</section>
