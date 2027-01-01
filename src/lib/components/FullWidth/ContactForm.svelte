<script lang="ts">
  import { enhance } from "$app/forms";
  import DefaultButton from "../Buttons/DefaultButton.svelte";
  import TurnstileWidget from "../TurnstileWidget.svelte";

  let {
    form,
    formTs,
  }: {
    form?: { success?: boolean; error?: string } | null;
    formTs?: number;
  } = $props();
  let submitting = $state(false);

  const SEND_ERROR = "We couldn't send that. Check your connection and try again.";
  /** Set when a send ends in an error instead of the action's own answer (a
   *  dropped connection, a proxy's error page, a crash). Applying that result
   *  would swap the page, and the typed message with it, for the error page. */
  let sendError = $state("");
  // Gone while a send is in flight, so the same words are announced again.
  const error = $derived(submitting ? "" : sendError || form?.error);

  /** Focused on a failed send: it is the form's first row and the button its
   *  last, so on a phone it is off screen from where the visitor pressed. */
  let errorEl = $state<HTMLElement | null>(null);
  $effect(() => {
    if (error) errorEl?.focus();
  });
</script>

{#if form?.success}
  <p
    role="status"
    class="w-full max-w-[720px] mt-16 text-dark border-1 border-light rounded-[3px] p-6 text-center"
  >
    Thanks — your message is on its way. We'll be in touch soon.
  </p>
{:else}
  <form
    class="w-full max-w-[720px] flex flex-col gap-4 mt-16"
    method="POST"
    use:enhance={() => {
      submitting = true;
      sendError = "";
      return async ({ result, update }) => {
        if (result.type === "error") sendError = SEND_ERROR;
        else await update();
        submitting = false;
      };
    }}
  >
    {#if error}
      <p
        bind:this={errorEl}
        role="alert"
        tabindex="-1"
        class="text-dark border-1 border-light rounded-[3px] p-4 text-center"
      >
        {error}
      </p>
    {/if}

    <!-- Anti-bot: per-request timing token + a hidden honeypot. Naive bots
         fill the honeypot; a too-fast fill is caught by the timing screen. -->
    <input type="hidden" name="ts" value={formTs} />
    <input
      type="text"
      name="bot-field"
      tabindex="-1"
      autocomplete="off"
      aria-hidden="true"
      class="hidden"
    />

    <div class="flex flex-col gap-2">
      <label class="label text-dark" for="contact-name">Your full name (required)</label>
      <input
        id="contact-name"
        class="w-full border-[1px] rounded-[3px] text-dark border-light-strong h-10 pl-4 pt-[2.5px]"
        name="name"
        placeholder="Your full name"
        type="text"
        autocomplete="name"
        required
      />
    </div>

    <div class="flex flex-col gap-2">
      <label class="label text-dark" for="contact-email">Email address (required)</label>
      <input
        id="contact-email"
        class="w-full border-[1px] rounded-[3px] text-dark border-light-strong h-10 pl-4 pt-[2.5px]"
        name="email"
        placeholder="me@company.com"
        type="email"
        autocomplete="email"
        required
      />
    </div>

    <div class="flex flex-col gap-2">
      <label class="label text-dark" for="contact-message">Your message (required)</label>
      <textarea
        id="contact-message"
        class="w-full border-[1px] rounded-[3px] text-dark border-light-strong h-48 pl-4 pt-[2.5px]"
        placeholder="Your message..."
        name="message"
        required></textarea>
    </div>

    <!-- Optional Cloudflare Turnstile (dark until PUBLIC_TURNSTILE_SITE_KEY is
         set — the component gates itself). Mounted inside the form so the widget
         injects its hidden cf-turnstile-response input here, which the ingest
         action forwards; verification runs centrally in the dashboard. -->
    <TurnstileWidget />

    <DefaultButton type="submit" class="w-full" disabled={submitting}>
      {submitting ? "Sending…" : "Send Message"}
    </DefaultButton>
  </form>
{/if}
