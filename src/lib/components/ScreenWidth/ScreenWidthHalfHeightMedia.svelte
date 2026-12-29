<script lang="ts">
  import BackgroundVideo from "$lib/components/BackgroundVideo.svelte";
  import BackgroundVideoToggle from "$lib/components/BackgroundVideoToggle.svelte";
  import { BackgroundVideo as Video } from "$lib/backgroundVideo.svelte";
  import placeholder from "../../assets/images/background_placeholder.svg";

  import { PrismicImage } from "@prismicio/svelte";
  import Img from "@zerodevx/svelte-img";
  import { cappedWidths } from "@reddoorla/maintenance/images";

  let {
    src = placeholder,
    field = null,
    altText = "",
    placeholderSide = "right",
    vimeoId = "",
    darken = false,
    backdrop = false,
    class: passedClasses = "",
    children = undefined,
  } = $props();

  const video = new Video();
  let viewportHeight: number = $state(1024);
  let viewportWidth: number = $state(768);
</script>

<svelte:window bind:innerHeight={viewportHeight} bind:innerWidth={viewportWidth} />

<section
  class="h-[50lvh] w-screen overflow-clip
	  {backdrop ? 'fixed -z-10 top-0 left-0' : 'relative'}"
>
  <div
    class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 aspect-video
		{viewportHeight * 16 > viewportWidth * 9 ? 'h-screen min-w-full' : 'w-screen min-h-full'}"
  >
    {#if !field && typeof src === "string"}
      <img
        {src}
        alt={altText}
        class="absolute bottom-0 {placeholderSide}-0 h-full w-full object-cover {passedClasses} -z-10
		  	{src === placeholder ? 'lg:w-[45%] md:h-auto' : ''}"
      />
    {:else if src}
      <Img
        {src}
        alt={altText}
        class="absolute bottom-0 {placeholderSide}-0 h-full w-full object-cover {passedClasses} -z-10 
		  	{src === placeholder ? 'lg:w-[45%] md:h-auto' : ''}"
      />
    {/if}
    {#if field}
      <PrismicImage
        {field}
        fallbackAlt=""
        widths={cappedWidths(field)}
        sizes="100vw"
        fetchpriority="high"
        class="absolute bottom-0 h-full w-full object-cover -z-10 {passedClasses}"
        loading="eager"
      />
    {/if}

    <BackgroundVideo
      {video}
      {vimeoId}
      class="aspect-video absolute {viewportHeight * 16 > viewportWidth * 9
        ? 'h-screen min-w-full'
        : 'w-screen min-h-full'} contrast-[1.15] -z-10"
    />

    {#if darken}
      <div
        class="bg-darken-gradient pointer-events-none absolute w-full h-full top-0 left-0 -z-10"
      ></div>
    {/if}
  </div>

  {@render children?.()}
  <BackgroundVideoToggle {video} />
</section>

<style>
  .bg-darken-gradient {
    background:
      linear-gradient(0deg, rgba(0, 38, 62, 0.5) 0%, rgba(0, 38, 62, 0.5) 100%),
      linear-gradient(180deg, rgba(0, 38, 62, 0.75) -3.96%, rgba(0, 38, 62, 0) 49.92%);
  }
</style>
