<script lang="ts">
  // The pause/play button for a BackgroundVideo, in a corner of its box. It is
  // there only while the video is: not before the first input mounts it, and
  // not for someone who gets the still instead.
  import { Pause, Play } from "@lucide/svelte";
  import type { BackgroundVideo } from "$lib/backgroundVideo.svelte";

  let {
    video,
    class: passedClasses = "bottom-4 right-4",
  }: { video: BackgroundVideo; class?: string } = $props();
</script>

{#if video.frame}
  <button
    type="button"
    onclick={video.toggle}
    aria-label={video.paused ? "Play background video" : "Pause background video"}
    class="absolute z-20 size-10 flex items-center justify-center rounded-full border-1 border-white bg-dark/60 text-white hover:bg-dark transition-colors duration-300 {passedClasses}"
    data-video-toggle
  >
    {#if video.paused}
      <Play class="size-4" aria-hidden="true" />
    {:else}
      <Pause class="size-4" aria-hidden="true" />
    {/if}
  </button>
{/if}
