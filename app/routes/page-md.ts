import type { Route } from "./+types/page-md";
import { pageMarkdown } from "~/content/text.server";

// One module serves every page's Markdown version: "/people.md" is the People page, and so on.
export async function loader({ request }: Route.LoaderArgs) {
  // The build also asks for each address with ".data" added; both are the same page.
  const path = new URL(request.url).pathname.replace(/\.data$/, "").replace(/\.md$/, "");
  const markdown = pageMarkdown(path);
  if (markdown === undefined) throw new Response("Not found", { status: 404 });
  return new Response(markdown, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
