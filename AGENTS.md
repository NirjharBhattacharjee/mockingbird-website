# mockingbird-website agent guide

The website for [mockingbird](https://github.com/NirjharBhattacharjee/mockingbird), the video editing engine for AI agents (an MCP server an agent drives to edit real footage locally) and its editor. It is not about voice dictation: that was removed after v0.3.2. Remix 3, TypeScript, Tailwind v4, run with Bun.

## Commands

```sh
bun install
bun run dev        # builds CSS, watches it, and restarts the server on change: http://localhost:44100
bun run start      # production mode
bun run test       # remix test
bun run typecheck
```

There's no HMR script: the scaffold's `hmr.ts` relies on a Node-only runner. `bun --watch` restarts the server, so reload the browser after a change.

## Remix 3

This is Remix 3, not Remix 2 or React Router. Components are setup functions that return a render function, and they hydrate one by one through `clientEntry`. Read `.agents/skills/remix/SKILL.md`, then `node_modules/remix/INDEX.md`, before using an unfamiliar API.

## Layout

- `app/routes.ts`, `app/router.ts`, `app/actions/controller.tsx`: route contract, router, actions
- `app/actions/document.tsx`: the `<html>` shell (fonts, `/styles.css`, `/theme-init.js`, import map)
- `app/actions/home/`: the home page, one file per section. `sections.ts` is their order, names, colours and pixel shapes, `page.tsx` puts them together, and `app/ui/section.tsx` is the layout they share
- `app/actions/docs-page.tsx`, `app/docs.ts`: the `/docs` pages, rendered with `Bun.markdown` from `content/docs/`. `DOCS` is the nav order, titles and blurbs. `rewriteHref` points links between synced docs at these pages and the rest of the repo at GitHub
- `content/docs/`: the docs pages, as Markdown. Two kinds, told apart by `site: true` in `app/docs.ts`:
  - **Site-owned** (`GETTING_STARTED.md`, `ENGINE.md`, `EDITOR.md`): written for this site, for people who aren't developers. Edit them here. Write plain, short sentences, link to other docs as `/docs/<slug>`, show pictures from `/media/` (the editor's are `/media/editor-*.png`), and never use git words for the editor (commit, branch, merge, SHA, worktree). `EDITOR.md` says what's built and what's still coming, so check it against mockingbird's `docs/WORKSPACE.md` before changing it
  - **Synced**: copies of mockingbird's `docs/*.md`. Don't edit them here. `bun run docs:sync` (`scripts/docs-sync.ts`) copies only the upstream files named in `DOCS`, from `../mockingbird/docs` or `$MOCKINGBIRD_DIR/docs`, and the pictures they show to `public/media/docs/`. It never touches a `site: true` file. To add or drop a synced doc, change `DOCS`, then sync and delete the old file by hand. Sync from mockingbird's `staging` docs, not `main`, until the workspace docs are promoted
- `app/pages.ts`: every page of the site, for `/sitemap.xml`, breadcrumbs and share pictures. `app/share.ts` says what the share pictures show, and `bun run share` draws them
- `app/versioned.ts`: gives a file in `public/` its `?v=`. Files asked for with one are kept by browsers for a year, so link to them with `versioned('/path')`
- `app/ui/json-ld.tsx`: structured data for search engines. It may only say what the page shows
- `bun run indexnow` tells search engines which pages changed. It only shows what it would send, until you add `--send`
- `app/ui/`: server-only pieces (nav, section, picture, command, tabs, footer) and `links.ts`
- `app/actions/public/`: everything that runs in the browser. Each `*.tsx` here is a `clientEntry`
  - `lib/pixel-field.ts`: the fixed pixel canvas behind the home page (background, level meter, the wordmark that morphs into each scene's shape, the bird that flies into the nav)
  - `lib/shapes.ts`: each scene's shape, drawn from Nerd Font icons or canvas paths
  - `lib/pixel-font.ts`: the "mockingbird" pixel font
  - `lib/flight.ts`: the last scene's fly-the-bird mode: input, motion, the back-view sprites and notes
  - `lib/events.ts`: window events the hydrated pieces use to talk to each other
- `app/styles/app.css`: Tailwind entry, fonts, Catppuccin flavors as CSS variables, tabs, docs prose, motion. `section.css` is the home page's layout
- `public/`: static files served as-is. `public/styles.css` is generated, don't edit it

The tests run under Bun (`bun --bun remix test`) because the docs need `Bun.markdown`.

## Ground rules

These come from mockingbird's [PHILOSOPHY.md](https://github.com/NirjharBhattacharjee/mockingbird/blob/main/docs/PHILOSOPHY.md):

- No analytics, trackers, cookies or third-party requests. Fonts are self-hosted.
- Never call the microphone.
- Nothing that implies a paid tier, credits, or "free for now".
- Respect `prefers-reduced-motion`. Every animation needs a still fallback.
