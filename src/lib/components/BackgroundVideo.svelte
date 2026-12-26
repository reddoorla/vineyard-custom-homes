<script lang="ts">
  // A background video's iframe: decoration, so out of the tab order and hidden
  // from screen readers (#90). Someone who asks their device for less motion
  // keeps the still behind it, and nothing loads from Vimeo (#83).
  import { prefersReducedMotion } from "svelte/motion";
  import VimeoGate from "./VimeoGate.svelte";
  import { backgroundSrc, type BackgroundVideo } from "$lib/backgroundVideo.svelte";

  let {
    video,
    vimeoId,
    class: passedClasses = "",
    style = undefined,
  }: {
    video: BackgroundVideo;
    vimeoId: string | null | undefined;
    class?: string;
    style?: string;
  } = $props();

  const src = $derived(backgroundSrc(vimeoId));
</script>

<svelte:window onmessage={video.onmessage} />

{#if src && !prefersReducedMotion.current}
  <VimeoGate>
    <iframe
      bind:this={video.frame}
      title="background video"
      tabindex="-1"
      aria-hidden="true"
      {src}
      class={passedClasses}
      {style}
      frameborder="0"
      allowfullscreen
    ></iframe>
  </VimeoGate>
{/if}
