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
- `app/actions/docs-page.tsx`, `app/docs.ts`, `app/docs-markdown.ts`: the `/docs` pages, rendered with `Bun.markdown`
- `app/docs-blocks.tsx`: what a docs page can show besides text (`ask`, `reply`, `call` and `result` blocks, pictures by name, notes, a tool's options). The top of the file lists them. A name that doesn't exist fails a test, never a page
- `app/guides.ts`, `content/guides/`, `app/actions/guide-page.tsx`: pages that answer one question people search for, such as `/edit-video-with-claude-code`. One Markdown file each, and the footer links to them all. What they say about other products comes from those products' own pages, and `checked` is the day someone last looked
- `app/sounds.ts`, `content/sounds/`: the sounds a docs page can play, made with `bun scripts/sound.ts`
- `app/ui/docs-frame.tsx`, `app/actions/docs-home.tsx`: the menu round every docs page, and the docs' first page. Both draw themselves from the pages' front matter and the tools' list
- `app/docs-search.ts`, `app/actions/public/docs-search.tsx`, `app/actions/public/find.ts`: search. The pages become `/search.json`, and the reader's browser looks through it
- `app/docs-plain.ts`: the docs for agents: every page at its address plus `.md`, `/llms.txt` and `/llms-full.txt`. A new kind of block in `docs-blocks.tsx` needs its text here too
- `content/docs/`: one Markdown file per page. `start/install.md` is served at `/docs/start/install`, and a folder's `index.md` at the folder. The front matter (`title`, `description`, `group`, `order`, optional `nav` and `also`, explained at the top of `app/docs.ts`) puts the page in the sidebar; there's no list to add it to. Don't write the title again as a heading. Link to another page by its file (`../tools/edit.md`), so the link works on GitHub too. `bun run test` says what's wrong with a page
- `content/tools/tools.json`, `app/tools.ts`: the tools the app gives an agent, exactly as the app lists them, and our group and summary for each. `bun run tools:sync` refreshes the list from an installed mockingbird
- `app/pages.ts`: every page of the site, for `/sitemap.xml`, breadcrumbs and share pictures. `app/share.ts` says what the share pictures show, and `bun run share` draws them
- `app/versioned.ts`: gives a file in `public/` its `?v=`. Files asked for with one are kept by browsers for a year, so link to them with `versioned('/path')`
- `app/ui/json-ld.tsx`: structured data for search engines. It may only say what the page shows
- `bun run indexnow` tells search engines which pages changed. It only shows what it would send, until you add `--send`
- `scripts/export.ts`: `bun run export` writes the whole site to `dist/` as plain files, by asking the app for its pages and following what they load. A new page needs nothing there. `scripts/files.ts` serves it the way GitHub Pages would, and `bun run check --dist` opens every page of it
- `app/films.ts`, `content/films/`: the finished videos, made with `bun scripts/film.ts`. `<Film name />` (`app/ui/film.tsx`) plays one with sound, `<Loop name />` (`app/ui/loop.tsx`) plays a silent one by itself. A page that shows either needs `<Pictures />` too
- `app/ui/`: server-only pieces (nav, section, picture, command, tabs, footer) and `links.ts`
- `app/actions/public/`: everything that runs in the browser. Each `*.tsx` here is a `clientEntry`
  - `lib/pixel-field.ts`: the fixed pixel canvas behind the home page (background, level meter, the wordmark that morphs into each scene's shape, the bird that flies into the nav)
  - `lib/shapes.ts`: each scene's shape, drawn from Nerd Font icons or canvas paths
    - `lib/shapes/`: one file for each shape whose parts move on their own; `lib/shape-kit.ts` is what they're made with
  - `lib/ground.ts`: the background's dots, ripples and level meter, for the home page and, calmer, the docs (`lib/docs-field.ts`)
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
