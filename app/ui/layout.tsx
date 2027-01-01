import type { Handle, RemixNode } from 'remix/component'

import { FlavorButton } from '../actions/public/flavor-button.tsx'
import { cx } from '../actions/public/lib/events.ts'
import { RELEASE, whatsOut } from '../release.ts'
import { links } from './links.ts'

type Vars = Record<string, string>

/** "[g] guide": a nav link with a one-letter shortcut (handled by FlavorButton). */
function Chip(handle: Handle<{ shortcut: string; href: string; current?: string; class?: string; children?: RemixNode }>) {
  return () => {
    let { shortcut, href, current, children } = handle.props
    let here = href === current
    return (
      <li class={handle.props.class}>
        <a
          href={href}
          data-key={shortcut}
          aria-current={here ? 'page' : undefined}
          class={cx('chip', here && 'border-sky bg-base text-text')}
          aria-keyshortcuts={shortcut}
        >
          <span aria-hidden="true" class="text-sky">
            [{shortcut}]
          </span>
          {children}
        </a>
      </li>
    )
  }
}

// The strip over the nav on every page: what's out today. One short line on
// phones, so it never wraps at 320px.
function ReleaseStrip() {
  return () => (
    <a
      href={links.release}
      class="group pointer-events-auto flex h-8 items-center justify-center gap-3 overflow-hidden border-b border-surface0 bg-crust px-4 text-[12px] whitespace-nowrap text-soft hover:text-text sm:text-[13px]"
    >
      <span class="lg:hidden">{RELEASE.editor ? `${RELEASE.version} is out` : `${RELEASE.version} is out, the editor is next`}</span>
      <span class="max-lg:hidden">{whatsOut}</span>
      <span class="text-sky underline underline-offset-4 max-sm:hidden">What’s in it</span>
    </a>
  )
}

// On the home page the bar is see-through and the bird flies into the home
// link as you scroll (`data-flies`). Elsewhere it's a solid bar. It spans the
// full width, inset like the section index, so it sits on the screen edges.
// The release strip sits on top of it, on every page.
export function Nav(handle: Handle<{ home?: boolean; current?: string }>) {
  return () => {
    let { home, current } = handle.props
    return (
      <header
        class={cx(
          'fixed inset-x-0 top-0 z-50',
          home ? 'pointer-events-none' : 'border-b border-surface0 bg-crust/85 backdrop-blur-md',
        )}
      >
        <ReleaseStrip />
        <nav aria-label="Main" class="flex h-18 items-center gap-3 px-4">
          <a
            id="home-slot"
            href="/"
            data-flies={home ? '' : undefined}
            // home to home reloads the document: a client-side navigation
            // diffs the page in place and drops the canvas pixel-field prepended to <body>
            data-rmx-document={home ? '' : undefined}
            class="pointer-events-auto flex items-center gap-2.5"
            aria-label="mockingbird home"
          >
            <img src="/brand/logo.png" alt="" width="28" height="36" class="pixelated h-9 w-auto" />
            <span class="hidden text-[18px] font-extrabold tracking-tight text-sky sm:inline">mockingbird</span>
          </a>
          <ul class="pointer-events-auto ml-auto flex items-center gap-2">
            <Chip shortcut="i" href="/#install" class="hidden md:block">
              install
            </Chip>
            <Chip shortcut="g" href={links.docs} current={current}>
              guide
            </Chip>
            <Chip shortcut="p" href={links.philosophy} current={current} class="hidden sm:block">
              philosophy
            </Chip>
            <Chip shortcut="h" href={links.repo} class="hidden sm:block">
              github
            </Chip>
            <li>
              <FlavorButton />
            </li>
          </ul>
        </nav>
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

export function Footer() {
  let columns: [string, [string, string][]][] = [
    ['Explore', [['A real edit', '/#edit'], ['Colour', '/#colour'], ['Shorts', '/#shorts'], ['What to ask', '/#ask'], ['The tools', '/#tools'], ['Install', '/#install']]],
    ['Docs', [['Getting started', links.start], ['User guide', links.docs], ['The editor', links.editor], ['The engine', links.engine], ['Tools (MCP)', links.mcp], ['Architecture', links.architecture], ['Models', links.models], ['Troubleshooting', links.troubleshooting]]],
    ['Project', [['GitHub', links.repo], ['Releases', links.releases], [`Version ${RELEASE.version}`, links.release], ['Security & privacy', links.privacy], ['License (MIT)', links.license]]],
    ['Community', [['Issues', links.issues], ['Contributing', links.contributing], ['Philosophy', links.philosophy]]],
  ]
  return () => (
    <footer id="footer" class="relative z-10 border-t border-surface0 bg-crust">
      <div class="mx-auto grid max-w-[1200px] gap-10 px-4 pt-16 pb-20 md:grid-cols-[1.3fr_repeat(4,1fr)]">
        <div class="space-y-3">
          <p class="text-[18px] font-extrabold text-sky">mockingbird</p>
          <p class="text-[14px] text-overlay">
            The video editor for AI agents.
            <br />
            Free, every feature. Your footage never leaves your computer.
          </p>
          <p class="text-[14px] text-green">No analytics or trackers on this site.</p>
        </div>
        {columns.map(([title, items]) => (
          <div>
            <p class="mb-3 text-[14px] font-bold text-text">{title}</p>
            <ul class="space-y-2 text-[14px]">
              {items.map(([label, href]) => (
                <li>
                  <a href={href} class="text-soft hover:text-text">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div class="mx-auto max-w-[1200px] border-t border-surface0 px-4 py-5 text-[13px] text-overlay">
        MIT licensed. Made with open source, for everyone.
      </div>
    </footer>
  )
}
