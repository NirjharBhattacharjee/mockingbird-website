# Fonts

Self-hosted so the site makes no third-party requests.

- JetBrains Mono Nerd Font: JetBrains Mono by JetBrains (https://github.com/JetBrains/JetBrainsMono), patched with icons by Nerd Fonts (https://github.com/ryanoasis/nerd-fonts). SIL Open Font License 1.1.

The files are subsets of the Nerd Fonts release build: Regular, Bold and ExtraBold cut to Latin and common symbols, and a file with only the icons the site draws (`ICON` in `app/actions/public/lib/shapes.ts`). Browsers fetch that one only when a page shows an icon.

To add an icon, make that file again from the release's `JetBrainsMonoNerdFont-Regular.ttf`, with every icon's code, and put the same codes in its `unicode-range` in `app/styles/app.css`:

```
uvx --from 'fonttools[woff]' pyftsubset JetBrainsMonoNerdFont-Regular.ttf --flavor=woff2 --layout-features='' \
  --unicodes=f008,f06e,f0c4,f0d0,f1fb,f489 --output-file=public/fonts/jetbrains-mono-nerd-icons.woff2
```
