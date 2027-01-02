# AGENTS.md

4rays.net is the Four Rays marketing site: a home page at `/` and a landing page
for the xbridge CLI at `/xbridge`. It is a static Astro site styled with Tailwind
CSS v4. Netlify deploys every push to `main` to production.

## Commands

Use pnpm, never npm or yarn. The Node version is in `.nvmrc`.

```bash
pnpm install
pnpm dev              # Dev server at localhost:4321
pnpm format           # Format all files with Prettier
pnpm format:check     # CI
pnpm check            # CI: type check
pnpm build            # CI: build to dist/
pnpm previews         # Render the link preview images again (see below)
```

## Before You Finish

- Run the three CI commands. There are no automated tests.
- For a visual change, look at the page in a browser at phone and desktop widths.
  Check the home page in light and dark, and with reduced motion.

## Boundaries

- Push to `main` or merge a pull request only when the owner asks for it.
- Do not add pages, a blog, or content collections unless the owner asks.
- Do not add a locale until the owner supplies the translated copy.

## Conventions

- Import from `src/` with the `@/` alias.
- Commit subjects are in sentence case and imperative, with no prefix and no
  trailing period: `Add robots.txt`.
- Update this file when a change makes it wrong. Leave out what the code already
  shows.

## Things the Code Does Not Make Obvious

### Copy

- Home page copy is in `src/translations/en.json`. The xbridge page copy is in
  `src/pages/xbridge.astro`, and its commands are in `src/data/xbridge.ts`.
- When the xbridge CLI changes, check that page and its commands against the
  [xbridge README](https://github.com/4rays/xbridge).
- In `src/data/open-source.ts`, link to a project's own page if it has one, or
  else to GitHub.

### Colors and themes

- Use the color tokens from `src/styles.css`. Do not hardcode colors in
  components.
- Dark mode follows the `dark` class on `<html>`, not a media query.
  `SetTheme.astro` sets the class before first paint, so it must stay first in
  the `<head>` of `Base.astro`.
- `/xbridge` is dark only. It passes `theme="dark"` to `Base.astro` and replaces
  the tokens with its own palette.
- The lattice canvas parses the `--lattice-*` tokens itself. Keep its color
  tokens as plain RGB triplets, except `--lattice-base`, which is a full color.

### Link preview images

- Every page gets `public/previews/four-rays.png` unless it passes its own
  `previewImage` to `Base.astro`. The images must be 1200x630.
- Run `pnpm previews` after a change to the xbridge band, or to the home page
  logo, wordmark, lattice, or colors. Look at the images, then commit them.
- `scripts/preview-images.mjs` has its own copy of the logo outline. When
  `CompanyLogo.astro` changes, update `LOGO` in the script too.
- The script needs macOS, a Retina display, and the `agweb` CLI with its window
  visible. CI does not run it.
- `pnpm previews --social <file.png>` also writes a 2400x1350 xbridge image for
  social media posts.
