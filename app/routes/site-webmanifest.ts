import { webManifest } from "~/content/text.server";

export async function loader() {
  return new Response(webManifest(), { headers: { "Content-Type": "application/manifest+json; charset=utf-8" } });
}
