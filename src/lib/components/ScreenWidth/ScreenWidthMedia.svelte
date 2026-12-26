<script lang="ts">
  import BackgroundVideo from "$lib/components/BackgroundVideo.svelte";
  import BackgroundVideoToggle from "$lib/components/BackgroundVideoToggle.svelte";
  import { BackgroundVideo as Video } from "$lib/backgroundVideo.svelte";
  import placeholder from "../../assets/images/background_placeholder.svg";
  import { PrismicImage } from "@prismicio/svelte";
  import { isFilled, type ImageField } from "@prismicio/client";
  import Img from "@zerodevx/svelte-img";
  import { cappedWidths } from "@reddoorla/maintenance/images";
  import { withFallbackAlt } from "$lib/image-alt";
  let {
    src = "",
    field = undefined as ImageField | undefined,
    // Empty: the still is decoration behind the page's own words, unless its
    // editor described it. Pass a text for a still that needs one.
    altText = "",
    placeholderSide = "right",
    vimeoId = "",
    darken = false,
    backdrop = false,
    percentHeight = 80,
    // Above the fold: fetch a Prismic still first. A hero lower down passes
    // false, so its still loads lazily instead of competing with the LCP.
    priority = true,
    class: passedClasses = "",
    children = undefined,
  } = $props();
  const video = new Video();
  let viewportHeight: number = $state(1024);
  let viewportWidth: number = $state(768);
</script>

<svelte:window bind:innerHeight={viewportHeight} bind:innerWidth={viewportWidth} />

<section
  class="w-screen overflow-clip {backdrop ? 'fixed -z-10 top-0 left-0' : 'relative'}"
  style="height: {percentHeight}lvh"
>
  <div
    class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 aspect-video"
    style={((viewportHeight * percentHeight) / 100) * 16 > viewportWidth * 9
      ? `height: ${percentHeight}lvh; min-width: 100%`
      : `width: 100vw; min-height: ${percentHeight}lvh`}
  >
    <!-- A filled Prismic image wins. An empty one falls back to the bundled
         `src`, so a hero nobody has given an image looks as it did before. -->
    {#if isFilled.image(field)}
      <PrismicImage
        field={altText ? withFallbackAlt(field, altText) : field}
        fallbackAlt={altText ? undefined : ""}
        widths={cappedWidths(field)}
        sizes="100vw"
        fetchpriority={priority ? "high" : undefined}
        loading={priority ? "eager" : "lazy"}
        class="absolute bottom-0 h-full w-full object-cover -z-10 {passedClasses}"
      />
    {:else if typeof src === "string" && src}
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
    <BackgroundVideo
      {video}
      {vimeoId}
      class="aspect-video absolute contrast-[1.15] -z-10"
      style={((viewportHeight * percentHeight) / 100) * 16 > viewportWidth * 9
        ? `height: ${percentHeight}lvh; min-width: 100%`
        : `width: 100vw; min-height: ${percentHeight}lvh`}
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
