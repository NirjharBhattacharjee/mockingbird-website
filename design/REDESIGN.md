# The redesign

The brief for everyone working on this site, people and agents. Read it before you touch a page.

## The idea

**The page is an edit.** The background's pixels are the raw footage. They fly together into the real app, and the page plays like a film on a timeline you can scrub.

Three things carry it. Everything else stays quiet.

1. **Pixels become the app.** The wordmark's pixels fly apart and land as the editor's window, cell for cell, then resolve into the real screenshot. Every picture on the site arrives the same way: a mosaic that sharpens.
2. **The dock is the page's timeline.** A slim bar along the bottom, drawn like the app's own timeline: one clip per section, a red playhead that follows your scroll, a time code. Drag it to scrub the page, or press play and it scrolls for you.
3. **One key changes everything.** T switches the flavour of the page and of the app inside every picture. They're the same four Catppuccin flavours in both.

What we kept from the old site, because it's who mockingbird is: the bird, the pixel wordmark, the neon glow, the shapes that morph from section to section, the ripples under your pointer, the Catppuccin flavours, and flying the bird at the end.

## Real things only

- Every picture of the app is a photograph of the real app. Every result on the site came out of a real run. No mock-ups, no drawn timelines, no made-up numbers.
- The films are Blender's open movies (Creative Commons Attribution). Their credit goes where they're shown (`app/credits.ts`).
- A claim on a page has to be checkable: in the app, in `content/tools/tools.json`, or in mockingbird's own docs. If you can't check it, cut it.
- What the app can't do yet, we don't promise. What a release has or hasn't got is said in one place, `app/release.ts`.

## Words

Write to one person who edits video and has never read a manual.

- Say what it does, then how to do it. Short sentences, everyday words, "you".
- Name a thing the way the app names it: Timeline, Basic, Hex, Curves, Finish, Match, Changes, Side chat.
- Spell it "colour" and "flavour", like the app. Tool names keep their own spelling (`color_grade`).
- Sentence case everywhere, buttons and labels too.
- No hype ("powerful", "seamless", "effortless", "unleash"), no exclamation marks, no em dashes, no jokes that need explaining.
- No git words for the editor: commit, branch, merge, worktree, SHA.
- Nothing that hints at a paid tier. It's free, all of it, and always.

## Look

- **Colour**: only the flavour's variables in `app/styles/app.css`. Check every screen in Mocha and in Latte.
- **Type**: JetBrains Mono for everything. Headings are extra bold and tight, body text is 16px, nothing is smaller than 13px.
- **Corners**: stepped like pixel art (`.px-corners`), never rounded.
- **Pictures are big.** The page column is 1320px (`.page`), and an app picture fills it. Reading text stays under 65 characters a line.
- **Headlines** sit straight on the background.
- **Skip** small labels above headings, all-caps labels, arrows after links, grids of identical cards, and things that fade up as you scroll. If everything moves, nothing does.

## Motion

- The pixels are the one big movement. A section may add one thing of its own that answers what you do.
- Everything works with `prefers-reduced-motion`: the same content, held still.
- Everything works without JavaScript: you can read it all and see every picture.

## The home page

One file per section in `app/actions/home/`, in the order of `sections.ts`. Two people never need the same file.

| id | What it shows |
|---|---|
| `top` | The bird, the wordmark, what this is in one line, and the top of the app |
| `edit` | One real edit, from the request to the finished trailer, inside the real app |
| `hands` | The timeline, and what each track is for |
| `colour` | A shot before and after, and the app's colour pages |
| `shorts` | A vertical short with word by word captions |
| `ask` | Things to ask for, each with what came back |
| `motion` | Graphics written as code, and the frames they make |
| `tools` | All the tools, each one a link to its page |
| `agents` | The agents it works with, and how to connect yours |
| `flavours` | The four flavours, on the page and in the app |
| `local` | What stays on your computer |
| `install` | How to install it |
| `questions` | What people ask |
| `involved` | How to help |
| `fly` | Fly the bird |

## What plays

- **The story** (`edit`): one real edit of Sintel, told by scrolling. Every time, picture and quote in it is what happened (`public/media/story/`). Without JavaScript or with reduced motion it's a list.
- **Films** are finished videos made with mockingbird (`content/films`). One with sound waits for you to press play. A silent loop may play by itself.
- **Sounds** let a docs page be heard: before and after a cut, a mix that's too loud (`content/sounds`).

## Without a server

`bun run export` writes the whole site as files, so nothing on a page may need a server to answer. See [HOSTING.md](../HOSTING.md).

## The docs

Written for the person using mockingbird. Contributor docs stay in the mockingbird repo.

- A page per tool, a page per job ("make a short", "cut the pauses"), and a guide to the editor.
- `content/guides` has pages that each answer one question people search for.
- A page answers, in this order: what it's for, what to say, what you get, the options, what to know, where to go next.
- Show the real request and the real result before any table.

## Small pull requests

- One idea each, under 15 files and about 300 lines. Pictures don't count.
- Commit as you go, each commit one step that works. Sign off (`git commit -s`).
- Branch from `origin/next`, open the PR into `next`. `main` is the live site and only gets `next` when it's ready.
- Before you push: `bun run typecheck`, `bun run css`, `bun run test`, and look at the page yourself on a wide screen and a phone, in Mocha and Latte.
