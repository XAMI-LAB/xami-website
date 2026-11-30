import "@fontsource-variable/red-hat-display";
import "@fontsource-variable/red-hat-text";
import "@fontsource-variable/red-hat-text/wght-italic.css";
import "./styles/site.css";

import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import type { Route } from "./+types/root";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { loadContent } from "./content/load.server";
import { GROUND_COLOUR, ICONS, SITE_PAGES } from "./content/pages";

export async function loader() {
  const { site, people } = loadContent();
  const contact = people.find((p) => p.id === site.lab.contact);
  // A page without a description of its own is described by the lab's words for it, or as the home page is.
  const fallback: Record<string, string> = { mission: site.mission.vision, join: site.join.welcome };
  const general = site.descriptions.home ?? site.lab.intro;
  const descriptions = Object.fromEntries(
    SITE_PAGES.map((page) => [page.path, (page.key && (site.descriptions[page.key] ?? fallback[page.key])) || general]),
  );
  return {
    name: site.lab.name,
    university: site.lab.university,
    url: site.lab.url,
    descriptions,
    // The shared picture shows the lab's logo and heading over its research themes.
    shareAlt: `${site.lab.name}: ${site.lab.heading}`,
    universityShort: site.lab.universityShort,
    founded: site.lab.founded,
    sites: site.sites,
    contactEmail: contact?.links.email,
  };
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content={GROUND_COLOUR} />
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        <link rel="icon" href={ICONS.tab} type="image/png" sizes="32x32" />
        <link rel="apple-touch-icon" href={ICONS.apple} />
        <link rel="manifest" href="/site.webmanifest" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App({ loaderData }: Route.ComponentProps) {
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <Header name={loaderData.name} university={loaderData.university} sites={loaderData.sites} />
      <Outlet />
      <Footer
        name={loaderData.name}
        universityShort={loaderData.universityShort}
        founded={loaderData.founded}
        sites={loaderData.sites}
        contactEmail={loaderData.contactEmail}
      />
    </>
  );
}
