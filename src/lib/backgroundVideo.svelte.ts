// One muted, looping Vimeo background video: BackgroundVideo.svelte mounts its
// iframe, BackgroundVideoToggle.svelte is its pause button (WCAG 2.2.2, #83).
// They are two components because the iframe sits behind a hero's content, in a
// box wider than the screen, and the button has to sit in front, in a corner.
import { parseVimeo } from "./vimeoShapes";

const PLAYER = "https://player.vimeo.com";

/** The background loop's address for an id field (`<id>` or `<id>/<hash>`), or
 *  null when the field holds no id, so nothing is embedded for a stray space. */
export function backgroundSrc(raw: unknown): string | null {
  const { id, hash } = parseVimeo(raw);
  if (!id) return null;
  return (
    `${PLAYER}/video/${encodeURIComponent(id)}?background=1&muted=1&loop=1&autoplay=1&dnt=1` +
    (hash ? `&h=${encodeURIComponent(hash)}` : "")
  );
}

export class BackgroundVideo {
  /** The iframe while it is on the page; the button shows only then. */
  frame = $state<HTMLIFrameElement | null>(null);
  paused = $state(false);

  toggle = () => {
    this.paused = !this.paused;
    this.#send();
  };

  // The player ignores messages until it is ready, and starts itself then, so a
  // pause pressed while it loads is sent again when it says so.
  onmessage = (event: MessageEvent) => {
    if (event.origin !== PLAYER || !this.frame || event.source !== this.frame.contentWindow) return;
    let data = event.data;
    try {
      if (typeof data === "string") data = JSON.parse(data);
    } catch {
      return;
    }
    if (data?.event === "ready" && this.paused) this.#send();
  };

  #send() {
    this.frame?.contentWindow?.postMessage({ method: this.paused ? "pause" : "play" }, PLAYER);
  }
}
