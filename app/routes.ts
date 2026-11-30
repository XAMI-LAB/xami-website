import { type RouteConfig, index, route } from "@react-router/dev/routes";
import { SITE_PAGES } from "./content/pages";

export default [
  index("routes/home.tsx"),
  route("mission", "routes/mission.tsx"),
  route("people", "routes/people.tsx"),
  route("research", "routes/research.tsx"),
  route("publications", "routes/publications.tsx"),
  route("join", "routes/join.tsx"),
  route("acknowledgements", "routes/acknowledgements.tsx"),
  route("privacy-policy", "routes/privacy-policy.tsx"),
  route("third-party-licenses", "routes/third-party-licenses.tsx"),

  // files written out from the content when the site is built
  route("robots.txt", "routes/robots-txt.ts"),
  route("sitemap.xml", "routes/sitemap-xml.ts"),
  route("llms.txt", "routes/llms-txt.ts"),
  route("llms-full.txt", "routes/llms-full-txt.ts"),
  route("site.webmanifest", "routes/site-webmanifest.ts"),
  // each page again as plain Markdown, for AI readers
  ...SITE_PAGES.filter((page) => page.markdown).map((page) =>
    route(`${page.path.slice(1)}.md`, "routes/page-md.ts", { id: `markdown${page.path}` }),
  ),

  // any other address
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
