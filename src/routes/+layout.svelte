<script lang="ts">
  import PrismicPreview from "$lib/components/PrismicPreview.svelte";
  import { page } from "$app/state";
  import { repositoryName } from "$lib/prismicio";
  import "../app.css";
  import LandscapeModal from "$lib/components/LandscapeModal.svelte";
  import Nav from "$lib/components/Nav.svelte";
  import Footer from "$lib/components/Footer.svelte";
  import { onMount } from "svelte";

  let { children, data } = $props();

  // Positive evidence for tests that the layout's client code has run: a child's
  // onMount (PrismicPreview's listeners included) runs before this one.
  onMount(() => document.documentElement.setAttribute("data-hydrated", ""));

  const SITE_NAME = "Vineyard Custom Homes";
  const SITE_URL = "https://www.vineyardconstruction.com";
  // Keep <= 70 chars for search-result display; the Treasure Valley service
  // area still surfaces in DEFAULT_DESCRIPTION, the schema areaServed, and the
  // gallery route title.
  const DEFAULT_TITLE = `${SITE_NAME} | Custom Home Builder in Eagle, ID`;
  const DEFAULT_DESCRIPTION =
    "Vineyard Custom Homes is a custom home builder in Eagle, Idaho, crafting luxury custom homes across the Treasure Valley with care and attention to detail.";
  const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;

  // Distinct, keyword-aware titles for the core static routes (used only when the CMS has none)
  const ROUTE_TITLES: Record<string, string> = {
    "/about": `About | ${SITE_NAME} — Custom Home Builder in Eagle, ID`,
    "/contact": `Contact | ${SITE_NAME} — Custom Home Builder in Eagle, ID`,
    "/gallery": `Our Work | Custom Homes in Eagle & the Treasure Valley — ${SITE_NAME}`,
  };

  const pageTitle = $derived.by(() => {
    const mt = page.data.meta_title;
    const t = page.data.title;
    if (page.url.pathname === "/") {
      // Homepage: use the keyword-rich default unless a genuinely custom meta_title is set
      if (mt && !/^vineyard custom homes\.?$/i.test(mt.trim())) return mt;
      return DEFAULT_TITLE;
    }
    if (mt) return mt;
    if (t) return t.toLowerCase().includes("vineyard") ? t : `${t} | ${SITE_NAME}`;
    if (ROUTE_TITLES[page.url.pathname]) return ROUTE_TITLES[page.url.pathname];
    // Last resort: derive a unique title from the URL slug so a CMS page with no
    // title/meta_title doesn't collapse onto the homepage's DEFAULT_TITLE.
    const slug = page.url.pathname
      .replace(/^\/+|\/+$/g, "")
      .split("/")
      .pop();
    if (slug)
      return `${slug.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())} | ${SITE_NAME}`;
    return DEFAULT_TITLE;
  });
  const description = $derived(page.data.meta_description || DEFAULT_DESCRIPTION);
  const ogImage = $derived(page.data.meta_image || DEFAULT_OG_IMAGE);
  const canonical = $derived(`${SITE_URL}${page.url.pathname === "/" ? "" : page.url.pathname}`);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    additionalType: "https://schema.org/GeneralContractor",
    name: SITE_NAME,
    url: SITE_URL,
    image: DEFAULT_OG_IMAGE,
    logo: `${SITE_URL}/web-app-manifest-512x512.png`,
    telephone: "+1-208-724-4034",
    address: {
      "@type": "PostalAddress",
      streetAddress: "12 N. Echohawk Lane, No. 102",
      addressLocality: "Eagle",
      addressRegion: "ID",
      postalCode: "83616",
      addressCountry: "US",
    },
    areaServed: ["Eagle, ID", "Boise, ID", "Meridian, ID", "Treasure Valley"],
    sameAs: ["https://www.instagram.com/vineyardcustomhomes/"],
  };
</script>

<svelte:head>
  <title>{pageTitle}</title>
  <meta name="description" content={description} />
  <meta property="og:title" content={pageTitle} />
  <meta property="og:type" content="website" />
  <meta property="og:url" content={canonical} />
  <meta property="og:site_name" content={SITE_NAME} />
  <meta property="og:description" content={description} />
  <meta property="og:image" content={ogImage} />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={pageTitle} />
  <meta name="twitter:description" content={description} />
  <meta name="twitter:image" content={ogImage} />
  <link rel="canonical" href={canonical} />
  <!-- eslint-disable-next-line svelte/no-at-html-tags -->
  {@html `<script type="application/ld+json">${JSON.stringify(structuredData)}</${"script"}>`}
</svelte:head>

<a
  href="#main"
  class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-40 focus:bg-white focus:text-dark focus:px-6 focus:py-4"
>
  Skip to content
</a>
<header>
  <Nav />
</header>
<!-- tabindex: the skip link moves focus here, not only the scroll position. -->
<main id="main" tabindex="-1" class="outline-none" style="overscroll-behavior: auto contain;">
  {@render children?.()}
</main>
<Footer />
<LandscapeModal />
{#if data.isPreviewSession}
  <PrismicPreview {repositoryName} />
{/if}
