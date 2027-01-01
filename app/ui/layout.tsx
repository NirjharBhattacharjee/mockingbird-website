import type { Handle, RemixNode } from 'remix/component'

import { FlavorButton } from '../actions/public/flavor-button.tsx'
import { FONT_ROWS, layout, measure } from '../actions/public/lib/pixel-font.ts'
import { NavGround } from '../actions/public/nav-ground.tsx'
import { CREDITS } from '../credits.ts'
import { guides } from '../guides.ts'
import { RELEASE, whatsOut } from '../release.ts'
import { versioned } from '../versioned.ts'
import { links } from './links.ts'

type Vars = Record<string, string>

/** A nav link with a one-letter shortcut (handled by FlavorButton). */
function NavLink(handle: Handle<{ shortcut: string; href: string; current?: boolean; class?: string; children?: RemixNode }>) {
  return () => {
    let { shortcut, href, current, children } = handle.props
    return (
      <li class={handle.props.class}>
        <a href={href} data-key={shortcut} aria-current={current ? 'page' : undefined} class="nav-link" aria-keyshortcuts={shortcut}>
          <span aria-hidden="true" class="nav-key">
            [{shortcut}]
          </span>
          {children}
        </a>
      </li>
    )
  }
}

// The strip over the nav: what's out today. The home page says it beside its
// buttons instead. One short line on phones, so it never wraps at 320px.
function ReleaseStrip() {
  return () => (
    <a
      href={links.release}
      class="group pointer-events-auto flex h-8 items-center justify-center gap-3 overflow-hidden border-b border-surface0 bg-crust px-4 text-[max(12px,min(0.75rem,3.2vw))] whitespace-nowrap text-soft hover:text-text sm:text-[0.8125rem]"
    >
      <span class="lg:hidden">{RELEASE.editor ? `${RELEASE.version} is out` : `${RELEASE.version} is out, the editor is next`}</span>
      <span class="max-lg:hidden">{whatsOut}</span>
      <span class="text-sky underline underline-offset-4 max-sm:hidden">What’s in it</span>
    </a>
  )
}

// One bar on every page: the strip, the bird, three links and the flavour. On
// the home page's first screen it's see-through and the bird isn't in it yet
// (it's in the picture). Once the wordmark has gone under it, it gets its
// ground (public/nav-ground.tsx), so nothing slides under the links unreadably.
// Without JavaScript it always has it.
export function Nav(handle: Handle<{ home?: boolean; current?: string }>) {
  return () => {
    let { home, current } = handle.props
    return (
      <header class="nav" data-over={home ? '' : undefined} data-sticks="">
        {/* past the bar and, in the docs, the menu: 50 links and more */}
        <a href="#main" class="skip">
          Skip to the page
        </a>
        {!home && <ReleaseStrip />}
        <nav aria-label="Main" class="flex h-14 items-center gap-3 px-4">
          <a
            id="home-slot"
            href="/"
            data-flies={home ? '' : undefined}
            // home to home reloads the document: a client-side navigation
            // diffs the page in place and drops the canvas pixel-field prepended to <body>
            data-rmx-document={home ? '' : undefined}
            class="pointer-events-auto flex min-h-11 items-center gap-2.5"
            aria-label="mockingbird home"
          >
            <img src={versioned('/brand/logo.webp')} alt="" width="28" height="36" class="pixelated h-9 w-auto" />
            <span class="hidden text-[1.125rem] font-extrabold tracking-tight text-sky sm:inline">mockingbird</span>
          </a>
          <ul class="pointer-events-auto ml-auto flex items-center gap-1 sm:gap-3">
            <NavLink shortcut="d" href={links.docs} current={Boolean(current)}>
              Docs
            </NavLink>
            <NavLink shortcut="i" href="/#install">
              Install
            </NavLink>
            <NavLink shortcut="g" href={links.repo} class="hidden sm:block">
              GitHub
            </NavLink>
            <li>
              <FlavorButton />
            </li>
          </ul>
        </nav>
        {home && <NavGround />}
      </header>
    )
  }
}

export interface Tab {
  label: string
  color?: string
  body: RemixNode
}

// Radio buttons styled as tabs (see .tabs in app.css), so they work without
// JavaScript and the arrow keys move between them.
export function Tabs(handle: Handle<{ name: string; label: string; tabs: Tab[] }>) {
  return () => {
    let { name, label, tabs } = handle.props
    return (
      <div class="tabs">
        <fieldset class="tablist">
          <legend class="sr-only">{label}</legend>
          {tabs.map((tab, i) => (
            <label style={tab.color ? ({ '--tab': tab.color } as Vars) : undefined}>
              <input type="radio" class="sr-only" name={name} value={String(i)} checked={i === 0} />
              {tab.label}
            </label>
          ))}
        </fieldset>
        {tabs.map((tab) => (
          <div class="tabpanel mt-6">{tab.body}</div>
        ))}
      </div>
    )
  }
}

const LINKS = (): [string, [string, string][]][] => [
  ['Good questions', guides().map(({ nav, path }) => [nav, path])],
  ['Start', [['Install it', links.start], ['Make your first edit', links.firstEdit], ['Things you can make', links.make], ['Fix a problem', links.troubleshooting]]],
  ['Look closer', [['The editor', links.editor], ['Every tool', links.tools], ['What stays on your computer', links.privacy], ['Why it’s free', links.philosophy]]],
  ['Take part', [['The code', links.repo], ['Releases', links.releases], ['Report a problem', links.newIssue], ['Help build it', links.contributing]]],
]

/** The wordmark in the home page's own pixels, for where there's no canvas. */
const WORDMARK = layout('mockingbird')
  .map(({ x, y }) => `M${x} ${y}h1v1h-1z`)
  .join('')

// The last frame of every page: the name, where to go, and the small print at
// the foot of a film poster.
export function Footer() {
  return () => (
    <footer id="footer" class="footer">
      <div class="page">
        <svg class="footer-word" viewBox={`0 0 ${measure('mockingbird')} ${FONT_ROWS}`} shape-rendering="crispEdges" role="img" aria-label="mockingbird">
          <path d={WORDMARK} />
        </svg>
        <div class="footer-links">
          <p>The video editor you talk to. Free, all of it, for everyone.</p>
          {LINKS().map(([title, items]) => (
            <div>
              <h2>{title}</h2>
              <ul>
                {items.map(([label, href]) => (
                  <li>
                    <a href={href}>{label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p class="footer-credits">
          The films on this site are{' '}
          {Object.values(CREDITS).map((film, i, all) => (
            <>
              {i > 0 && (i === all.length - 1 ? ' and ' : ', ')}
              <a href={film.href}>{film.title}</a> ({film.year}, {film.by}, <a href={film.licenceHref}>{film.licence}</a>)
            </>
          ))}
          . The type is JetBrains Mono, and the colours are Catppuccin. mockingbird is open source under the <a href={links.license}>MIT licence</a>. This
          site has no trackers, no cookies and no ads.
        </p>
      </div>
    </footer>
  )
}
