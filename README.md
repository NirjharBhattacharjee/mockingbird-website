<h3 align="center">
  <img src=".github/assets/wordmark.png" width="560" alt="mockingbird">
</h3>

<p align="center">
  The website for <a href="https://github.com/NirjharBhattacharjee/mockingbird">mockingbird</a>, a free, open source video editor you talk to.<br>
  Live at <a href="https://mockingbirdvoice.org">mockingbirdvoice.org</a>.
</p>

<p align="center">
  <a href="https://mockingbirdvoice.org"><img src="https://img.shields.io/badge/live-mockingbirdvoice.org-cba6f7?style=for-the-badge&logo=googlechrome&logoColor=cdd6f4&labelColor=313244" alt="live at mockingbirdvoice.org"></a>
  <a href="https://github.com/NirjharBhattacharjee/mockingbird-website/commits/main"><img src="https://img.shields.io/github/last-commit/NirjharBhattacharjee/mockingbird-website?style=for-the-badge&logo=git&color=a6e3a1&logoColor=cdd6f4&labelColor=313244" alt="last commit"></a>
  <img src="https://img.shields.io/badge/built%20with-Remix%203-89b4fa?style=for-the-badge&logo=remix&logoColor=cdd6f4&labelColor=313244" alt="built with Remix 3">
  <img src="https://img.shields.io/badge/runs%20on-Bun-f5e0dc?style=for-the-badge&logo=bun&logoColor=cdd6f4&labelColor=313244" alt="runs on Bun">
  <img src="https://img.shields.io/badge/trackers-none-fab387?style=for-the-badge&logo=lock&logoColor=cdd6f4&labelColor=313244" alt="no trackers">
  <img src="https://img.shields.io/badge/license-MIT-94e2d5?style=for-the-badge&logo=opensourceinitiative&logoColor=cdd6f4&labelColor=313244" alt="MIT license">
</p>

<p align="center">
  <img src=".github/assets/opening.gif" width="960" alt="The home page opening: the wordmark is spelled in pixels, they rain down into the editor's window, and a finished trailer plays in it"><br>
  <sub>The trailer is cut from <a href="https://durian.blender.org">Sintel</a>, © 2010 Blender Foundation, <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>.</sub>
</p>

The site explains mockingbird: an MCP server your agent drives to edit real
footage on your computer, and an editor where you talk to that agent and see
each change in pictures. The home page sits on a pixel canvas that changes
shape as you scroll. It tells one real edit as you go, and a timeline along
the bottom, the dock, follows you and can play the page. The docs at [/docs](https://mockingbirdvoice.org/docs)
are one Markdown file per page in [`content/docs/`](content/docs). Edit one, or
add one, and it's in the sidebar: the top of [`app/docs.ts`](app/docs.ts) says
how. Docs for people working on mockingbird itself are in the
[mockingbird repo](https://github.com/NirjharBhattacharjee/mockingbird/tree/staging/docs).

This repo is separate from the app on purpose: nothing here ships with
mockingbird, and nothing in the app depends on it.

## 🚀 Run it

You need [Bun](https://bun.sh).

```sh
bun install
bun run dev
```

Then open http://localhost:44100. `bun run dev` rebuilds the CSS and restarts
the server on change, so reload the browser after an edit.

| Command | Does |
|---|---|
| `bun run dev` | Dev server with CSS watch and restart on change |
| `bun run start` | Production mode |
| `bun run css` | Builds `public/styles.css` |
| `bun run css:watch` | Builds it again on every change |
| `bun run test` | Tests (under Bun, the docs need `Bun.markdown`) |
| `bun run typecheck` | Type-check |
| `bun run export` | The whole site as plain files, in `dist/` |
| `bun run files` | Serves `dist/` the way GitHub Pages would |
| `bun run ready` | Every page, script and style, compressed, in `ready/`, for the server to send as they are. The `Dockerfile` runs it |
| `bun run check` | Every page in a real Chrome. `--dist` checks the exported files, `--url` a running site |
| `bun run look` | Pictures of the pages in Chrome, for looking at a change |
| `bun run share` | Draws the pictures shown when a page is shared |
| `bun run icons` | Makes the icons from the logo |
| `bun run tools:sync` | Refreshes the list of tools from an installed mockingbird |
| `bun run indexnow` | Shows what it would tell search engines changed. `--send` tells them |

## ⌨️ On the page

| Key | Does |
|---|---|
| **T** | Cycle the Catppuccin flavors |
| **↑ / ↓** | Move between sections |
| **/** | Search the docs |

The page lists its other keys beside the controls they belong to.

## 🧭 Ground rules

From mockingbird's [philosophy](https://github.com/NirjharBhattacharjee/mockingbird/blob/main/docs/PHILOSOPHY.md):

- No analytics, trackers, cookies or third-party requests. Fonts are self-hosted.
- Never call the microphone.
- Nothing that implies a paid tier. Mockingbird is free forever.
- Respect `prefers-reduced-motion`. Every animation has a still fallback.

## 📚 More

- [AGENTS.md](AGENTS.md): project layout and how Remix 3 works here
- [CONTRIBUTING.md](CONTRIBUTING.md): checks to run, and how deploys work
- [design/REDESIGN.md](design/REDESIGN.md): what the site is meant to be: the idea, the words, the look
- [HOSTING.md](HOSTING.md): moving the site to GitHub Pages, step by step
- [design/MOTION.md](design/MOTION.md): motion notes

Every merge to `main` deploys to [mockingbirdvoice.org](https://mockingbirdvoice.org) on Render, once CI passes on that commit.

MIT, same as mockingbird.
