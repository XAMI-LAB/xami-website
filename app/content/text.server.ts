// The site's content written out as plain text files: for search engines (robots.txt, sitemap.xml),
// for AI readers (llms.txt as a short guide, each page as Markdown at its address with ".md" added,
// and llms-full.txt as everything in one Markdown file), and for home screens (site.webmanifest).
import { loadContent } from "./load.server";
import { type Person, displayName } from "./model";
import { GROUND_COLOUR, ICONS, SITE_PAGES } from "./pages";
import { readPrivacyPolicy } from "./privacy.server";

const GROUP_HEADINGS = [
  ["leader", "Leaders"],
  ["member", "Members"],
  ["collaborator", "Collaborators"],
  ["alumni", "Alumni"],
] as const;

const address = (url: string, path: string) => url + (path === "/" ? "/" : path);

export function robotsTxt(): string {
  const { site } = loadContent();
  return `User-agent: *\nAllow: /\n\nSitemap: ${site.lab.url}/sitemap.xml\n`;
}

export function sitemapXml(): string {
  const { site } = loadContent();
  const entries = SITE_PAGES.map((page) => `  <url><loc>${address(site.lab.url, page.path)}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join("\n")}\n</urlset>\n`;
}

/** What a phone or browser needs to put the site on a home screen: its name, its icons and its colours. */
export function webManifest(): string {
  const { site } = loadContent();
  const manifest = {
    name: site.lab.name,
    short_name: site.lab.name,
    description: site.descriptions.home ?? site.lab.intro,
    lang: "en-AU",
    start_url: "/",
    // The site is pages to read, not an app: it opens in the browser as any other site does.
    display: "browser",
    theme_color: GROUND_COLOUR,
    background_color: GROUND_COLOUR,
    icons: ICONS.manifest,
  };
  return JSON.stringify(manifest, null, 2) + "\n";
}

/** A short guide to the site: what the lab is and where each kind of information lives. */
export function llmsTxt(): string {
  const { site, people, themes, publications } = loadContent();
  const { lab } = site;
  const years = publications.map((p) => p.year).sort();
  const notes: Record<string, string> = {
    mission: site.mission.vision,
    people: GROUP_HEADINGS.map(
      ([group, heading]) => `${people.filter((p) => p.groups.includes(group)).length} ${heading.toLowerCase()}`,
    ).join(", "),
    research: themes.map((theme) => theme.title).join("; "),
    publications: `${publications.length} publications, ${years[0]} to ${years[years.length - 1]}, with links to each paper`,
    join: site.join.welcome,
  };
  // Each line leads to the page as plain Markdown where there is one, since that is what an AI reader wants.
  const pages = SITE_PAGES.filter((page) => page.path !== "/").map((page) => {
    const note = page.key ? notes[page.key] : undefined;
    const link = address(lab.url, page.path) + (page.markdown ? ".md" : "");
    return `- [${page.name}](${link})${note ? `: ${note}` : ""}`;
  });
  return (
    [
      `# ${lab.name}`,
      `> ${lab.intro}`,
      `${lab.name} is a research lab at ${lab.university}. Its website is ${lab.url}/. Every page listed below as a ".md" file is also a web page at the same address without ".md".`,
      `## Pages\n\n${pages.join("\n")}`,
      `## Research themes\n\n${themes
        .map(
          (theme) => `- [${theme.title}](${lab.url}/research#${theme.id})${theme.summary ? `: ${theme.summary}` : ""}`,
        )
        .join("\n")}`,
      `## Optional\n\n- [Everything on the site as one Markdown file](${lab.url}/llms-full.txt)`,
    ].join("\n\n") + "\n"
  );
}

function personLine(person: Person, group: (typeof GROUP_HEADINGS)[number][0]): string {
  const details =
    group === "alumni"
      ? [
          ...person.graduated.map((d) => [`${d.degree} Graduate`, d.year].filter(Boolean).join(", ")),
          ...(person.graduated.length ? person.affiliations.map((a) => `now at ${a}`) : []),
        ]
      : [person.position, ...person.affiliations].filter(Boolean);
  const links = Object.entries(person.links)
    .filter(([kind]) => kind !== "email")
    .map(([kind, href]) => `[${kind}](${href})`);
  return `- ${[displayName(person), ...details].join(", ")}${links.length ? ` (${links.join(", ")})` : ""}`;
}

/**
 * What each page says, as Markdown: the paragraphs and sub-headings under the page's own heading.
 * Sub-headings are written at the level they have in the one-file version ("###").
 */
function pageBodies(): Record<string, string[]> {
  const { site, people, themes, publications } = loadContent();
  const { lab, mission, join, acknowledgements } = site;
  const byId = new Map(people.map((person) => [person.id, person]));
  const byKey = new Map(publications.map((publication) => [publication.key, publication]));
  const cite = (key: string) => {
    const p = byKey.get(key);
    return p
      ? `- ${p.authors.map((a) => a.name).join(", ")}. ${p.title}. ${[p.venue, p.year].filter(Boolean).join(", ")}.${p.href ? ` ${p.href}` : ""}`
      : "";
  };
  const years = [...new Set(publications.map((p) => p.year))];
  return {
    "/mission": [
      `### Vision\n\n${mission.vision}`,
      `### Mission\n\n${mission.points.map((point, i) => `${i + 1}. ${point.lead} ${point.text}`).join("\n")}`,
      `### Values\n\n${mission.values.map((value) => `- ${value}`).join("\n")}`,
    ],
    "/research": themes.map((theme) =>
      [
        `### ${theme.title}`,
        ...theme.description,
        theme.people.length
          ? `People: ${theme.people
              .map((id) => byId.get(id))
              .filter((p) => p !== undefined)
              .map(displayName)
              .join(", ")}`
          : "",
        theme.publications.length ? `Publications:\n\n${theme.publications.map(cite).join("\n")}` : "",
      ]
        .filter(Boolean)
        .join("\n\n"),
    ),
    "/people": GROUP_HEADINGS.map(([group, heading]) => {
      const members = people.filter((person) => person.groups.includes(group));
      return `### ${heading}\n\n${members.map((person) => personLine(person, group)).join("\n")}`;
    }),
    "/publications": years.map(
      (year) =>
        `### ${year}\n\n${publications
          .filter((p) => p.year === year)
          .map((p) => cite(p.key))
          .join("\n")}`,
    ),
    "/join": [
      join.welcome,
      ...join.paths.map((p) => {
        const links = (list: { label: string; url: string }[]) =>
          list.map((l) => ` [${l.label}](${l.url.startsWith("/") ? lab.url + l.url : l.url})`).join("");
        return [
          `### ${p.title}`,
          ...p.intro,
          p.steps.map((step, i) => `${i + 1}. ${step.title}. ${step.text}${links(step.links)}`).join("\n"),
          p.note ? p.note.text + links(p.note.links) : "",
          `What to send:\n\n${p.send.map((item) => `- ${item}`).join("\n")}`,
        ]
          .filter(Boolean)
          .join("\n\n");
      }),
    ],
    "/acknowledgements": [
      `### Acknowledgement of Traditional Owners\n\n${acknowledgements.traditionalOwners}`,
      `### Affiliated institutions and research centres\n\n${acknowledgements.institutions
        .flatMap((group) => group.row)
        .map((org) => `- ${org.name}`)
        .join("\n")}`,
      `### Scholarships, grants and awards\n\n${acknowledgements.schemes.map((scheme) => `- ${scheme}`).join("\n")}`,
    ],
  };
}

/** Everything the site says, as one Markdown file. */
export function llmsFullTxt(): string {
  const { lab } = loadContent().site;
  const bodies = pageBodies();
  const sections = [
    `# ${lab.name}`,
    `> ${lab.intro}`,
    `${lab.name} is a research lab at ${lab.university}. Website: ${lab.url}/`,
    ...SITE_PAGES.filter((page) => bodies[page.path]).flatMap((page) => [`## ${page.name}`, ...bodies[page.path]]),
  ];
  return sections.join("\n\n") + "\n";
}

/**
 * One page as plain Markdown, for AI readers: the same words as the web page, without its layout.
 * Returns nothing for a page that has no Markdown version.
 */
export function pageMarkdown(path: string): string | undefined {
  const { lab } = loadContent().site;
  const page = SITE_PAGES.find((p) => p.path === path && p.markdown);
  if (!page) return undefined;
  const from = `From the website of ${lab.name}, a research lab at ${lab.university}. Web page: ${address(lab.url, path)}`;
  if (path === "/privacy-policy")
    return [`# ${page.name}`, `> ${from}`, readPrivacyPolicy().trim()].join("\n\n") + "\n";
  const body = pageBodies()[path];
  if (!body) return undefined;
  // On its own the page is the top heading, so its sub-headings move up one level.
  const raised = body.map((part) => part.replace(/^###(?= )/gm, "##"));
  return [`# ${page.name}`, `> ${from}`, ...raised].join("\n\n") + "\n";
}
