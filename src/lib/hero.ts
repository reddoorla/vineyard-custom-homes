// The page heroes' Vimeo ID fields (gallery, home ×2, About) and a project's. An
// editor may paste the number itself, the video's Vimeo address in any of the
// forms Vimeo shows it (its own page, the owner's "manage" page, a showcase, a
// channel, with or without https://), or the whole embed code. Each gives the
// number, or `<number>/<hash>` for an unlisted video, whose player refuses
// without the hash. Anything else, empty included, keeps the fallback, so a
// page looks as it did before the field existed until someone fills it in.
const ADDRESS =
  /^(?:https?:)?(?:\/\/)?(?:www\.|player\.)?vimeo\.com\/(?:video\/|manage\/videos\/|(?:showcase|album)\/[^/?#]+\/video\/|channels\/[^/?#]+\/|groups\/[^/?#]+\/videos\/)?(\d+)(?:\/([\da-f]{6,}))?(?=[/?#]|$)[^?#]*(?:\?([^#]*))?/i;

export function vimeoIdOr(value: string | null | undefined, fallback: string): string {
  const text = value?.trim() ?? "";
  const bare = text.match(/^(\d+)(?:\/([\da-f]{6,}))?(?=[/?#]|$)[^?#]*(?:\?([^#]*))?/i);
  // Embed code: its src, whose `&` is written `&amp;` in HTML.
  const embed = text.match(/<iframe[^>]*\ssrc=["']([^"']+)["']/i);
  const address = (embed ? embed[1].replaceAll("&amp;", "&") : text).match(ADDRESS);
  const found = bare ?? address;
  if (!found) return fallback;
  const hash = found[2] ?? new URLSearchParams(found[3]).get("h");
  return hash ? `${found[1]}/${hash}` : found[1];
}
