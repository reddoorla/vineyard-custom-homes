<script lang="ts">
  import { useSwipe, type SwipeCustomEvent } from "svelte-gestures";
  import { onDestroy, onMount } from "svelte";
  import featuredPlaceholder from "$lib/assets/images/background_placeholder.svg";
  import ContentWidth from "../ContentWidth/ContentWidth.svelte";
  import { PrismicImage } from "@prismicio/svelte";
  import type { ImageField } from "@prismicio/client";
  import { cappedWidths } from "@reddoorla/maintenance/images";
  import { withFallbackAlt } from "$lib/image-alt";

  // Define the testimonial interface
  interface Testimonial {
    testimonial: string | null;
    image?: ImageField | string;
    attribution: string | null;
    attribution_subheader: string | null;
    title?: string;
  }

  // Props interface
  interface Props {
    testimonials?: Testimonial[];
  }

  let _viewportWidth = $state<number>(1024);

  // Placeholder data with proper typing
  let testimonialArray: Testimonial[] = [
    {
      testimonial:
        '"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse tincidunt sagittis eros. Quisque quis euismod lorem."',
      image: featuredPlaceholder,
      attribution: "Author Name",
      attribution_subheader: "CITY, ST",
    },
    {
      testimonial:
        '"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse tincidunt sagittis eros. Quisque quis euismod lorem."',
      attribution: "Author Name",
      attribution_subheader: "CITY, ST",
    },
    {
      testimonial:
        '"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse tincidunt sagittis eros. Quisque quis euismod lorem."',
      image: featuredPlaceholder,
      attribution: "Author Name",
      attribution_subheader: "CITY, ST",
    },
  ];

  let tripledTestimonials = $state<Testimonial[]>([]);
  let sliderIndex = $state<number>(0);
  let isSlideAnimated = $state<boolean>(true);

  const SLIDER_TRANSITION_LENGTH_IN_MS: number = 2000;

  const wrap = (index: number, count: number) => ((index % count) + count) % count;

  // Past either end the slider shows a copy, and once that slide has arrived it
  // steps, unanimated, to the original it copies. One timer, restarted by every
  // move: fast clicks used to leave several behind, which pulled the slider back
  // mid-slide. A click that would leave the last copy waits for that step.
  let settle: ReturnType<typeof setTimeout> | undefined;
  const move = (step: 1 | -1): void => {
    const count = tripledTestimonials.length / 3;
    const next = sliderIndex + step;
    if (next < -count || next >= count * 2) return;
    clearTimeout(settle);
    isSlideAnimated = true;
    sliderIndex = next;
    if (next >= 0 && next < count) return;
    settle = setTimeout(() => {
      isSlideAnimated = false;
      sliderIndex = wrap(next, count);
      settle = setTimeout(() => (isSlideAnimated = true), 40);
    }, SLIDER_TRANSITION_LENGTH_IN_MS);
  };
  onDestroy(() => clearTimeout(settle));

  const slideRight = () => move(-1);
  const slideLeft = () => move(1);

  // Which testimonial is showing, 1-based. The slider runs one past each end
  // onto a copy before it resets, so -1 is the last one and length the first.
  const shown = $derived.by(() => {
    const count = tripledTestimonials.length / 3;
    return count ? wrap(sliderIndex, count) + 1 : 0;
  });

  const onScreen = (i: number) => i === tripledTestimonials.length / 3 + sliderIndex;

  const handleSwipe = (e: SwipeCustomEvent): void => {
    if (e.detail.direction === "left") slideLeft();
    if (e.detail.direction === "right") slideRight();
  };

  // Props with proper typing
  let { testimonials = [] }: Props = $props();

  onMount(() => {
    if (testimonials.length > 0) {
      testimonialArray = testimonials;
    }
    tripledTestimonials = [...testimonialArray, ...testimonialArray, ...testimonialArray];
  });
</script>

<ContentWidth>
  <div
    class="w-full h-full overflow-hidden relative"
    {...useSwipe(handleSwipe, () => ({
      timeframe: 300,
      minSwipeDistance: 100,
      touchAction: "pan-y",
    }))}
  >
    {#if tripledTestimonials.length > 0}
      <p class="sr-only" aria-live="polite" data-slide-status>
        Testimonial {shown} of {tripledTestimonials.length / 3}
      </p>
      <div
        style="width: {tripledTestimonials.length * 100}%; transform:translateX({(-sliderIndex /
          tripledTestimonials.length -
          1 / 3) *
          100}%);"
        class="flex flex-row justify-between flex-nowrap h-[95lvh] lg:h-[70lvh] overflow-hidden
				{isSlideAnimated ? 'transition-transform duration-[2000ms]' : ''}"
      >
        {#each tripledTestimonials as testimonial, i (i)}
          <!-- Only the slide on screen is exposed: the other two copies of each
               quote, and the quotes to either side, are hidden and inert (#84). -->
          <div
            data-client-slide
            aria-hidden={!onScreen(i)}
            inert={!onScreen(i)}
            style="width: {100 / tripledTestimonials.length}%;"
            class="h-full relative overflow-hidden bg-dark flex flex-col-reverse justify-end gap-12 lg:flex-row p-0"
          >
            <div
              class="w-full lg:h-full flex flex-col justify-center gap-6 lg:gap-12 px-8 pb-8 lg:p-12"
            >
              <h2 class="type-h3 text-light uppercase">
                {testimonial.title || "From Our Clients"}
              </h2>
              <p class="text-white text-xs max-w-[520px]">{testimonial.testimonial}</p>
              <div class="flex gap-9 items-center">
                <div class="flex flex-col">
                  <p class="type-h4 text-light">{testimonial.attribution}</p>
                  <div class="label text-light">{testimonial.attribution_subheader}</div>
                </div>
              </div>
            </div>
            {#if typeof testimonial.image !== "string" && testimonial.image?.url}
              <PrismicImage
                field={withFallbackAlt(testimonial.image, "Vineyard Custom Homes project photo")}
                widths={cappedWidths(testimonial.image)}
                sizes="(min-width: 1280px) 560px, (min-width: 1024px) 320px, 100vw"
                loading="lazy"
                class="h-2/5 lg:h-full w-full lg:w-[320px] xl:w-[560px] object-cover"
              />
            {:else if typeof testimonial.image === "string"}
              <img
                src={testimonial.image}
                alt="Profile Placeholder"
                class="h-2/5 lg:h-full w-full md:w-1/3 xl:w-[560px] object-cover"
              />
            {/if}
          </div>
        {/each}
      </div>
    {:else}
      <div class="w-full h-full flex items-center justify-center">
        <p>No testimonials available</p>
      </div>
    {/if}
  </div>

  <button
    class="bump hidden lg:block absolute top-1/2 -translate-y-1/2 left-3 xl:-left-3 -translate-x-full"
    onclick={slideRight}
    aria-label="slide right"
  >
    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none">
      <circle
        cx="20"
        cy="20"
        r="19.375"
        transform="matrix(-1 0 0 1 40 0)"
        fill="white"
        stroke="#7BA0C4"
        stroke-width="1.25"
      />
      <path
        d="M11.4286 20.0337L17.6786 16.4253V23.6421L11.4286 20.0337ZM40 20.6587H17.0536V19.4087H40V20.6587Z"
        fill="#7BA0C4"
      />
    </svg>
  </button>
  <button
    class="bump hidden lg:block absolute top-1/2 -translate-y-1/2 right-3 xl:-right-3 translate-x-full"
    onclick={slideLeft}
    aria-label="slide left"
  >
    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none">
      <circle cx="20" cy="20" r="19.375" fill="white" stroke="#7BA0C4" stroke-width="1.25" />
      <path
        d="M28.5714 20.0337L22.3214 16.4253V23.6421L28.5714 20.0337ZM0 20.6587H22.9464V19.4087H0V20.6587Z"
        fill="#7BA0C4"
      />
    </svg>
  </button>

  <div
    class="lg:hidden flex flex-row justify-between items-center absolute -bottom-8 translate-y-full left-0 gap-12"
  >
    <button class="bump" onclick={slideRight} aria-label="slide right">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="40"
        height="40"
        viewBox="0 0 40 40"
        fill="none"
      >
        <circle
          cx="20"
          cy="20"
          r="19.375"
          transform="matrix(-1 0 0 1 40 0)"
          fill="white"
          stroke="#7BA0C4"
          stroke-width="1.25"
        />
        <path
          d="M11.4286 20.0337L17.6786 16.4253V23.6421L11.4286 20.0337ZM40 20.6587H17.0536V19.4087H40V20.6587Z"
          fill="#7BA0C4"
        />
      </svg>
    </button>
    <button class="bump" onclick={slideLeft} aria-label="slide left">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="40"
        height="40"
        viewBox="0 0 40 40"
        fill="none"
      >
        <circle cx="20" cy="20" r="19.375" fill="white" stroke="#7BA0C4" stroke-width="1.25" />
        <path
          d="M28.5714 20.0337L22.3214 16.4253V23.6421L28.5714 20.0337ZM0 20.6587H22.9464V19.4087H0V20.6587Z"
          fill="#7BA0C4"
        />
      </svg>
    </button>
  </div>
</ContentWidth>
