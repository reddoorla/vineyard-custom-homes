<script lang="ts">
  // On a phone turned sideways, a notice suggesting portrait. It can be closed,
  // by its button or Escape, and then stays closed on this device: someone
  // whose phone is mounted sideways must be able to use the site (WCAG 1.3.4,
  // #79; the operator, 2026-12-26: closable, not removed). A native modal
  // dialog, so the browser holds and returns focus and handles Escape.
  import { onMount } from "svelte";

  const CLOSED_KEY = "landscape-notice-closed";

  let dialog: HTMLDialogElement;

  // Storage can throw (blocked cookies, private modes). The notice then stays
  // closed until the next full page load.
  let closed = false;
  const remember = () => {
    closed = true;
    try {
      localStorage.setItem(CLOSED_KEY, "1");
    } catch {
      // nothing to do
    }
  };

  onMount(() => {
    try {
      closed = localStorage.getItem(CLOSED_KEY) === "1";
    } catch {
      // nothing to do
    }

    const checkScreenOrientation = () => {
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent,
      );
      const isLandscape = window.innerWidth > window.innerHeight;
      // Optional: Safari has no screen.orientation before 16.4.
      const isNotPortrait = screen.orientation?.type !== "portrait-primary";

      if (isMobile && isLandscape && isNotPortrait) {
        if (!closed && !dialog.open) dialog.showModal();
      } else if (dialog.open) {
        // Turned back to portrait, not dismissed: it may show again.
        dialog.close();
      }
    };

    checkScreenOrientation();

    window.addEventListener("resize", checkScreenOrientation, false);

    return () => {
      window.removeEventListener("resize", checkScreenOrientation, false);
    };
  });
</script>

<dialog
  bind:this={dialog}
  aria-labelledby="landscape-notice"
  oncancel={remember}
  class="w-screen h-screen max-w-none max-h-none bg-black text-white open:flex flex-col justify-center items-center gap-8 transition-opacity duration-400 starting:open:opacity-0"
>
  <p id="landscape-notice" class="type-h3 text-center px-6">Please Switch to Portrait Mode</p>
  <button
    class="border-1 border-white px-10 py-[14px] hover:bg-white hover:text-black transition"
    onclick={() => {
      remember();
      dialog.close();
    }}
  >
    Continue in landscape
  </button>
</dialog>
