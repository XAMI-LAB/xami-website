# AGENTS.md

Instructions for everyone who changes this repository, people and coding agents alike. Setup, the content file formats and the scripts are in [README.md](README.md); this file covers how to work here without breaking the live site or each other's work.

The repository is the website of the XAMI Lab at QUT, live at https://www.xami-lab.org. It is a React and Vite site that React Router builds into plain HTML files, hosted on Cloudflare Workers. Everything the site says lives in `content/`; the code in `app/` only decides how it looks.

## Working together

Everyone works on one shared branch, `preview`. There are no personal branches.

- `preview` is where all changes are made, by everyone. Each push to it rebuilds the preview site at https://preview.preview.xami-lab.org.
- `master` is the live site. Every push to it deploys www.xami-lab.org, so never commit or push to `master` directly. `preview` goes into `master` through a pull request once the preview site has been checked.
- Pull before you start (`git pull --rebase` on `preview`), and again just before you push, so you build on everyone else's latest work.
- Commit small changes and push them soon. `content/people.yaml` and `content/publications.bib` are edited by many people, and small, frequent pushes keep conflicts rare. If a pull stops on a conflict, keep both people's changes unless you agreed otherwise.
- Never force-push `preview` or rewrite its history: that deletes other people's work.
- After `preview` is merged into `master`, bring `preview` level again (`git merge --ff-only master` on `preview`) and push it.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/) and say what changed on the site, for example `feat(data): add Jane Doe to Members` or `fix: link each publication title to its DOI`.

## Checking a change

- `pnpm check` is the test: it type-checks the code, reads and checks every content file, and builds every page. Run it before every push.
- Cloudflare only runs `pnpm build`, which does not type-check. A type error that `pnpm check` would catch can still be deployed, so do not skip it.
- To see the built site, use `pnpm preview`, which serves it the way Cloudflare does. A plain file server that opens `people.html` shows the site's not-found page, because the site's router does not know the `.html` address.
- Each push shows a "Workers Builds: xami-website" check on its commit and pull request on GitHub, with a link to the build log. From the command line: `gh api repos/XAMI-LAB/xami-website/commits/<sha>/check-runs`.
- A change to how a page looks is not done until someone has looked at it on the preview site.

## Cloudflare

- One Worker, `xami-website`, is connected to this repository through Workers Builds. A push to `master` builds with `pnpm build` and deploys with `pnpm dlx wrangler deploy`. A push to `preview` builds the same way and uploads the preview site with `pnpm dlx wrangler preview`.
- There is no server code at runtime. The Worker serves the files in `build/client/`, and two plain files in `public/` control the rest: `_redirects` sends old addresses to current pages, and `_headers` sets caching and security headers.
- `wrangler.jsonc` keeps both workers.dev addresses off (`workers_dev` and `preview_urls` are `false`), because the site is reached only through xami-lab.org. Keep both lines: without `workers_dev`, a deploy turns the workers.dev address back on. Keep the `previews` block too, even empty, because `wrangler preview` needs it.
- The build settings, domains and DNS are set in the Cloudflare dashboard, not in this repository. Only the lab's Cloudflare administrators change them. Agents may read them but must not change them.
- Builds run automatically. Deploy by hand (`pnpm run deploy`) only when Workers Builds is down, and only with the administrators' agreement.

## Content and code

- Content belongs in `content/`, never hard-coded in components. If a page needs something the content files lack, add a field to the file and to `app/content/schema.ts`.
- The AI-readable files (`llms.txt`, `llms-full.txt` and each page as Markdown at its address with `.md` added) are written from the content by `app/content/text.server.ts`. A new content field or a new page needs a line there to appear in them.
- Keep page addresses stable. A new page goes in both `app/routes.ts` and `app/content/pages.ts`; a removed or renamed one needs a line in `public/_redirects`.
- `app/content/*.server.ts` runs only while the site is built. Pages import types and helpers from `app/content/model.ts`, never from `schema.ts`, so the checking code is not sent to visitors.
- Each page's styles are nested under one class on its `<main>` (for example `.p-people`), because visitors move between pages without a reload. `app/styles/site.css` holds the classes shared by every page, such as `.head` (the menu bar), `.wrap`, `.grad` and `.vh`; do not reuse those names for something else inside a page.
- People photos go in `public/photos/` as JPEG files cropped around the face, at most 320 pixels on the shorter side.
- Do not edit generated folders: `build/`, `.react-router/`, `node_modules/`.

## Packages

- Use `pnpm` only, from the repository root. `npm` and `npx` fail because `package.json` pins pnpm.
- New package versions must be at least 3 days old (`minimumReleaseAge` in `pnpm-workspace.yaml`). Do not bypass it; an urgent security fix gets a one-off entry under `minimumReleaseAgeExclude`.
- Only packages whose code reaches visitors go in `dependencies`; build tools go in `devDependencies`. The Third-party licences page is generated from `dependencies`.

## Design

The lab decides how the site looks, and these are its standing decisions.

- The words on the site are the lab's own text from the content files. Do not add taglines, helper text or descriptions the lab did not write.
- The research themes are illustrated by small HTML and CSS scenes in `app/scenes/` that show the real-world problem, not by icons or SVG pictograms.
- It is an academic site: no grids of headline numbers (paper or people counts) and no large portrait photos.
- Show a design change to the lab on the preview site, or as screenshots of a few options, before building it out in full.
