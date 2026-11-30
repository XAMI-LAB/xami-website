// The pages of the site, in the order the menu and the footer list them.
// The menu, the footer, the sitemap, the page descriptions and the files for AI readers all draw on this one list.

export type SitePage = {
  /** the name the content files use for the page, where its description can be set */
  key?: "home" | "mission" | "people" | "research" | "publications" | "join" | "acknowledgements";
  path: string;
  /** the page's name in titles and lists */
  name: string;
  /** the page's label in the main menu, for the pages listed there */
  menu?: string;
  /** whether the page is also written out as plain Markdown, at its address with ".md" added, for AI readers */
  markdown?: true;
};

export const SITE_PAGES: SitePage[] = [
  { key: "home", path: "/", name: "Home" },
  { key: "mission", path: "/mission", name: "Mission", menu: "Mission", markdown: true },
  { key: "people", path: "/people", name: "People", menu: "People", markdown: true },
  { key: "research", path: "/research", name: "Research themes", menu: "Research", markdown: true },
  { key: "publications", path: "/publications", name: "Publications", menu: "Publications", markdown: true },
  { key: "join", path: "/join", name: "Join us", markdown: true },
  { key: "acknowledgements", path: "/acknowledgements", name: "Acknowledgements", markdown: true },
  { path: "/privacy-policy", name: "Privacy policy", markdown: true },
  { path: "/third-party-licenses", name: "Third-party licences" },
];

/** The picture shown when a page is shared, 1200 by 630. */
export const SHARE_IMAGE = "/share.png";

/** The language and region the site is written in, as link previews name it: Australian English. */
export const LOCALE = "en_AU";

/** The colour of the page's ground, which browsers use around the page and on a home screen. */
export const GROUND_COLOUR = "#f6f8f9";

/** The lab's mark as icons: for the browser tab, for an iPhone home screen, and for other home screens. */
export const ICONS = {
  tab: "/favicon-32x32.png",
  apple: "/apple-touch-icon.png",
  manifest: [
    { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
  ],
};
