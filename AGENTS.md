# AGENTS.md

Notes for anyone changing this repository, people and coding agents alike. Setup and the content file formats are in [README.md](README.md).

The site is the XAMI Lab website, live at https://www.xami-lab.org. Everything it says lives in `content/`; the code in `app/` only decides how it looks.

## Branches and deploying

- Work on `preview`. Pushing it rebuilds https://preview.preview.xami-lab.org. Pull before you push, since others edit the same files.
- `master` is the live site: pushing it deploys www.xami-lab.org. Merge `preview` into `master` when the preview looks right.
- Before you commit or push, look at the change locally with `pnpm dev` (http://localhost:5173, reloads as you edit), or `pnpm preview` to see the built site as Cloudflare will serve it.
- Run `pnpm check` before pushing. Cloudflare only runs `pnpm build`, which skips the type check.
- Cloudflare's build settings, domains and DNS are in its dashboard, not in this repository. In `wrangler.jsonc`, keep `workers_dev` and `preview_urls` set to `false` and keep the `previews` block.

## Code and content

- Use `pnpm`, from the repository root. New package versions must be at least 3 days old (`minimumReleaseAge` in `pnpm-workspace.yaml`).
- Put text in `content/`, not in components. A new content field also needs a line in `app/content/schema.ts`, and in `app/content/text.server.ts` if it should appear in the Markdown and `llms` files.
- Each page's styles are nested under its `<main>` class (for example `.p-people`). Shared classes such as `.head`, `.wrap`, `.grad` and `.vh` live in `app/styles/site.css`.
- People photos: JPEG cropped around the face, at most 320 pixels on the shorter side, in `public/photos/`.
- Opening a built page such as `people.html` from a plain file server shows the not-found page; use `pnpm preview` instead.

## Design

- Only the lab's own words: no taglines or helper text it did not write.
- Research themes are illustrated with HTML and CSS scenes in `app/scenes/`, not icons.
- No grids of headline numbers and no large portrait photos.
