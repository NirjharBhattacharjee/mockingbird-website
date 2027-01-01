# mockingbird-website agent guide

The website for [mockingbird](https://github.com/NirjharBhattacharjee/mockingbird), a free, open source video editor you talk to: your AI agent drives it over MCP to edit real footage on your own computer. It is not about voice dictation: that was removed after v0.3.2. Remix 3, TypeScript, Tailwind v4, run with Bun.

## Commands

```sh
bun install
bun run dev        # builds CSS, watches it, and restarts the server on change: http://localhost:44100
bun run start      # production mode
bun run css        # builds public/styles.css
bun run test       # remix test
bun run typecheck
bun run check      # every page in a real Chrome
bun run look       # pictures of pages, to see a change: bun run look / --flavour latte
bun run export     # the whole site as files in dist/; bun run files serves them
```

The other scripts in `package.json` are explained beside what they make, below.

There's no HMR script: the scaffold's `hmr.ts` relies on a Node-only runner. `bun --watch` restarts the server, so reload the browser after a change.

## Remix 3

This is Remix 3, not Remix 2 or React Router. Components are setup functions that return a render function, and they hydrate one by one through `clientEntry`. Read `.agents/skills/remix/SKILL.md`, then `node_modules/remix/INDEX.md`, before using an unfamiliar API.

## Layout

- `app/routes.ts`, `app/router.ts`, `app/actions/controller.tsx`: route contract, router, actions
- `app/actions/document.tsx`: the `<html>` shell (fonts, `/styles.css`, `/theme-init.js`, import map)
- `app/actions/home/`: the home page, one file per section. `sections.ts` is their order, names, colours and pixel shapes, `page.tsx` puts them together, and `app/ui/section.tsx` is the layout they share
- The first screen: `home/window.tsx` and `app/actions/public/lib/landing.ts`, where the wordmark's pixels pour into a picture of the editor
- The story (`home/edit.tsx`): one real edit, told by scrolling. `app/actions/public/story.tsx` runs it, `app/actions/public/lib/story.ts` has its times and places, `story-canvas.ts` and `story-clock.ts` draw it, and its numbers and pictures are in `public/media/story/`. Without JavaScript or with reduced motion it's a list
- The dock, the home page's own timeline along the bottom: `app/ui/dock.tsx` draws it, `app/actions/public/dock.tsx` runs it, `app/actions/public/lib/dock.ts` is its arithmetic
- `app/actions/docs-page.tsx`, `app/docs.ts`, `app/docs-markdown.ts`: the `/docs` pages, rendered with `Bun.markdown`
- `app/docs-blocks.tsx`: what a docs page can show besides text (`ask`, `reply`, `call` and `result` blocks, pictures by name, notes, a tool's options). The top of the file lists them. A name that doesn't exist fails a test, never a page
- `app/guides.ts`, `content/guides/`, `app/actions/guide-page.tsx`: pages that answer one question people search for, such as `/edit-video-with-claude-code`. One Markdown file each, and the footer links to them all. What they say about other products comes from those products' own pages, and `checked` is the day someone last looked
- `app/sounds.ts`, `content/sounds/`: the sounds a docs page can play, made with `bun scripts/sound.ts` (needs ffmpeg), which writes `public/media/sounds/`
- `app/media.ts`, `content/media/`: the pictures, made with `bun scripts/media.ts`, which writes `public/media/`. `<Picture name />` shows one. `app/unused.test.ts` fails on a picture or a sound nothing asks for
- `app/release.ts`: what's out, in one place. `app/credits.ts`: whose films are shown, and under what licence
- `app/ui/docs-frame.tsx`, `app/actions/docs-home.tsx`: the menu round every docs page, and the docs' first page. Both draw themselves from the pages' front matter and the tools' list
- `app/docs-search.ts`, `app/actions/public/docs-search.tsx`, `app/actions/public/find.ts`: search. The pages become `/search.json`, and the reader's browser looks through it
- `app/docs-plain.ts`: the docs for agents: every page at its address plus `.md`, `/llms.txt` and `/llms-full.txt`. A new kind of block in `docs-blocks.tsx` needs its text here too
- `content/docs/`: one Markdown file per page. `start/install.md` is served at `/docs/start/install`, and a folder's `index.md` at the folder. The front matter (`title`, `description`, `group`, `order`, optional `nav` and `also`, explained at the top of `app/docs.ts`) puts the page in the sidebar; there's no list to add it to. Don't write the title again as a heading. Link to another page by its file (`../tools/edit.md`), so the link works on GitHub too. `bun run test` says what's wrong with a page
- `content/docs/help/words.md`, `app/words.ts`: what words like LUFS mean. The first one on a docs page links there by itself
- `content/tools/settings.yaml`: what every setting of every tool does, in words for a person. A test names the ones without
- `content/tools/tools.json`, `app/tools.ts`: the tools the app gives an agent, exactly as the app lists them, and our group and summary for each. `bun run tools:sync` refreshes the list from an installed mockingbird
- `app/pages.ts`: every page of the site, for `/sitemap.xml`, breadcrumbs and share pictures. `app/share.ts` says what the share pictures show, and `bun run share` draws them
- `app/versioned.ts`: gives a file in `public/` its `?v=`. Files asked for with one are kept by browsers for a year, so link to them with `versioned('/path')`
- `app/ui/json-ld.tsx`: structured data for search engines. It may only say what the page shows
- `bun run indexnow` tells search engines which pages changed. It only shows what it would send, until you add `--send`
- `scripts/crawl.ts` asks the app for its pages and follows what they load, so a new page needs nothing in the two scripts that use it
- `scripts/ready.ts`, `app/ready.ts`: what's live. `bun run ready` makes every page, script and style once, compressed, while the site's image is built. With `READY=ready` the server only sends those, and the app behind them starts when somebody asks for something else. The free server is too weak to draw and compress a page for every visitor, and CI times it on a tenth of a processor
- `scripts/export.ts`: `bun run export` writes the whole site to `dist/` as plain files. `scripts/files.ts` serves it the way GitHub Pages would, and `bun run check --dist` opens every page of it
- `app/films.ts`, `content/films/`: the finished videos, made with `bun scripts/film.ts`, which writes `public/media/films/`. `bun scripts/levels.ts` works out their loudness for the level meter behind the page. `<Film name />` (`app/ui/film.tsx`) plays one with sound, `<Loop name />` (`app/ui/loop.tsx`) plays a silent one by itself. A page that shows either needs `<Pictures />` too
- `app/recordings.ts`, `content/recordings/`: somebody using each tab of the editor's bottom panel, made with `bun scripts/recording.ts`, which writes `public/media/hands/`. `home/hands.tsx` shows them, and `app/actions/public/recordings.tsx` plays the open one
- `app/ui/`: server-only pieces (`layout.tsx` has the nav, footer and tabs; section, picture, compare, film, loop, dock) and `links.ts`
- `app/actions/public/`: everything that runs in the browser. Each `*.tsx` here is a `clientEntry`
  - `lib/pixel-field.ts`: the fixed pixel canvas behind the home page (background, level meter, the wordmark that morphs into each scene's shape, the bird that flies into the nav)
  - `lib/shapes.ts`: each scene's shape, drawn from Nerd Font icons or canvas paths
    - `lib/shape-kit.ts`: what they're made with
    - `lib/shapes/wheel.ts`: the colour wheel, out of the pixels of the two pictures in `#colour`. If those change, run `bun scripts/wheel.ts`
  - `lib/ground.ts`: the background's dots, ripples and level meter, for the home page and, calmer, the docs (`lib/docs-field.ts`)
  - `lib/pixel-font.ts`: the "mockingbird" pixel font
  - `lib/flight.ts`: the last scene's fly-the-bird mode: input, motion, the back-view sprites and notes
  - `lib/events.ts`: window events the hydrated pieces use to talk to each other
- `app/styles/app.css`: Tailwind entry, fonts, Catppuccin flavors as CSS variables, tabs, motion. Beside it a file per thing (`docs.css`, `dock.css`, `film.css` and so on). `section.css` is the home page's layout, and imports a file per section from `home/`
- `public/`: static files served as-is. `public/styles.css` is generated, don't edit it
- `scripts/site.ts` starts the site and a Chrome for `check`, `look` and `share`. Tests sit beside what they test
- `design/REDESIGN.md`: the idea, the words and the look. [HOSTING.md](HOSTING.md): the static export on GitHub Pages

The tests run under Bun (`bun --bun remix test`) because the docs need `Bun.markdown`.

## Ground rules

These come from mockingbird's [PHILOSOPHY.md](https://github.com/NirjharBhattacharjee/mockingbird/blob/main/docs/PHILOSOPHY.md):

- No analytics, trackers, cookies or third-party requests. Fonts are self-hosted.
- Never call the microphone.
- Nothing that implies a paid tier, credits, or "free for now".
- Respect `prefers-reduced-motion`. Every animation needs a still fallback.
