<script lang="ts">
  import { SliceZone } from "@prismicio/svelte";
  import ContentWidth from "$lib/components/ContentWidth/ContentWidth.svelte";
  import RichTextSlice from "$lib/slices/RichText/index.svelte";
  import ContentWidthMediaSlice from "$lib/slices/ContentWidthMedia/index.svelte";
  import ProjectImage from "$lib/components/ProjectImage.svelte";
  import ExtendedTeam, { credits } from "$lib/components/ExtendedTeam.svelte";
  import { vimeoIdOr } from "$lib/hero";
  import ScreenWidthMedia from "$lib/components/ScreenWidth/ScreenWidthMedia.svelte";

  const components = {
    rich_text: RichTextSlice,
    content_width_media: ContentWidthMediaSlice,
  };

  let { data } = $props();

  const content = $derived(data.page.data);
  const hasCredits = $derived(credits(content.team).length > 0);
  const quote = $derived(content.testimonial?.trim());
  const attribution = $derived(content.testimonial_attribution?.trim());
</script>

{#key data}
  <ScreenWidthMedia
    class="brightness-80 bg-dark"
    vimeoId={vimeoIdOr(content.hero_vimeo_id, "")}
    field={content.hero_image}
    darken
    percentHeight={66}
  >
    <div class="w-full h-full flex flex-col items-center justify-center gap-9">
      <h1 class="text-white z-10 uppercase">{content.title}</h1>
      <div class="flex flex-col items-center justify-center mt-24 md:mt-0">
        <div class="h-0 w-3 border-light border-b-[1px] -translate-x-[0.5px]"></div>
        <div class="h-20 w-0 border-r-1 -translate-x-[0.5px] border-light"></div>
        <div
          class="w-16 h-16 rounded-full border-1 border-light relative flex flex-col items-center justify-center gap-[3px]"
        >
          <div class="label text-light translate-x-[0.5px]">01</div>
          <div class="h-[0.5px] w-full bg-light"></div>
          <div class="label text-light translate-x-[0.5px]">V</div>
        </div>
      </div>
    </div>
  </ScreenWidthMedia>

  {#if hasCredits || quote}
    <section class="py-32" data-project-words>
      <ContentWidth class="gap-9 flex flex-col items-center">
        <ExtendedTeam team={content.team} />
        {#if quote}
          <figure class={hasCredits ? "mt-32" : ""} data-project-quote>
            <blockquote class="type-h1 text-dark uppercase text-center max-w-[900px]">
              {quote}
            </blockquote>
            {#if attribution}
              <figcaption class="type-h3 text-dark mt-16 text-center">
                {attribution}
              </figcaption>
            {/if}
          </figure>
        {/if}
      </ContentWidth>
    </section>
  {/if}

  <SliceZone slices={data.page.data.slices} {components} context={{ vimeo: data.vimeo }} />

  <section class="py-32">
    <ContentWidth>
      {#if data.recOne && data.recTwo}
        <h2 class="text-dark">RELATED PROJECTS</h2>
        <div class="mt-9 flex flex-col md:flex-row w-full">
          <div class="w-full md:w-1/2 md:pr-4.5 aspect-[4/3] relative">
            <ProjectImage class="aspect-[4/3] w-full flex" project={data.recOne} />
          </div>
          <div class="w-full md:w-1/2 md:pl-4.5 relative aspect-[4/3] mt-9 md:mt-0">
            <ProjectImage class="aspect-[4/3] w-full flex" project={data.recTwo} />
          </div>
        </div>
      {/if}
      <a
        href="/gallery"
        class="flex flex-row gap-4 text-light-strong hover:text-dark transition-colors duration-300 items-center justify-center mt-16"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="rotate-180 bump"
          width="20"
          height="20"
          viewBox="0 0 40 40"
          fill="none"
        >
          <circle
            cx="20"
            cy="20"
            r="19.375"
            fill="white"
            stroke="currentColor"
            stroke-width="1.25"
          />
          <path
            d="M28.5714 20.0337L22.3214 16.4253V23.6421L28.5714 20.0337ZM0 20.6587H22.9464V19.4087H0V20.6587Z"
            fill="currentColor"
          />
        </svg>
        <span class="type-h3 bump">BACK TO PROJECTS</span>
      </a>
    </ContentWidth>
  </section>
{/key}
