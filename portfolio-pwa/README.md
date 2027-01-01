# OnePavan — Portfolio PWA

A single-page, installable Progressive Web App portfolio for **Pavan Kumar Banala**, Integration &
Solution Architect (18+ years of enterprise delivery, 9+ on the MuleSoft Anypoint Platform).

It's hand-written HTML, CSS and JavaScript, with no framework, build step or npm dependencies.
It looks like an architect's blueprint, with a white "whiteprint" light theme, and works offline.

```
portfolio-pwa/
  index.html      # markup for all sections
  tokens.css      # colours, type, spacing and motion values for both themes
  base.css        # resets and shared defaults
  styles.css      # page layout, components, responsive and reduced-motion rules
  script.js       # nav, form, theme toggle, command menu, install, SW registration
  figure.js       # the hero drawing
  vendor/         # Hairline engine used by figure.js (MIT)
  manifest.json   # web app manifest
  sw.js           # service worker (offline caching)
  icons/          # app icon as SVG, 192px and 512px PNG
```

## Quick start

Serve the folder statically:

```bash
cd portfolio-pwa
python -m http.server 5173      # → http://localhost:5173
# or
npx serve .
```

> The service worker and the install prompt only work over `http://localhost` or `https://`.
> Opening `index.html` via `file://` renders the page, but no PWA features.

## What's filled in vs. what still needs your input

Already filled in from the resume: name, branding, email, bio, location (India), the full work history
(Cognizant, Infosys, Siemens, CSC), project write-ups, certifications and education, and the LinkedIn link.
The phone number is deliberately left off the public site.

Links that still hold a `[BRACKET]` placeholder are in the markup but carry the `hidden` attribute,
so visitors never see a dead link. Replace the placeholder, then remove `hidden`:

| Placeholder | Where | Replace with |
|---|---|---|
| `[RESUME_LINK]` | Hero "Download CV" | URL/path to your CV PDF |
| `[YOUR_PHOTO]` | About (a comment marks the spot) | `<img src="assets/profile.jpg" alt="Pavan Kumar Banala">` |
| `[PROJECT_N_URL]`, `[PROJECT_N_LIVE_URL]`, `[PROJECT_N_REPO_URL]` | Project cards | Case study / diagram links |
| `[GITHUB_URL]`, `[TWITTER_URL]`, `[STACKOVERFLOW_URL]` | Contact, footer | Social profiles (LinkedIn is already set) |
| `[GITHUB_PROFILE_URL]` | Below projects grid | GitHub profile |

**Icons:** the PNGs in `icons/` are exported from `icons/icon.svg`. Export them again if you change it.

**Contact form:** `handleSubmit()` in `script.js` posts to Netlify Forms, which registers the form at
deploy time. Set email alerts in Netlify under Forms > Submission notifications.

## Architecture notes

- **No framework.** Everything is plain DOM APIs and lives in one IIFE (`handleSubmit` is
  global because the form's `onsubmit` attribute calls it).
- **Themes.** Every colour is a token in `tokens.css`. The light theme overrides the same tokens under
  `[data-theme="light"]`, and the hero drawing takes its line colours from them too. If you change
  `--color-paper`, also update `theme-color` in `index.html` and `script.js`, and the colours in `manifest.json`.
- **Hero drawing.** `figure.js` draws three decks (systems, integration, AI agents) as SVG. The deck
  under the pointer, or whose caption is hovered, focused or tapped, opens.
- **PWA caching.**
  - The app shell is precached on install.
  - Navigations are **network-first**, falling back to the cache and then `index.html` when offline.
  - All other GET requests are **cache-first**. Only 200, non-opaque responses are cached.
  - After changing any asset, bump `VERSION` in `sw.js` and every `?v=` in `index.html` to the same number.
    Without that, returning visitors get the new page with their old cached files. Add new files to `ASSETS`.
- **Accessibility.**
  - `prefers-reduced-motion` turns motion off. All text is readable with JavaScript off.
  - Interactive elements are keyboard-reachable, with visible focus rings.
  - Icon-only controls have `aria-label`s.
  - Text contrast is at least 4.5:1 in both themes.

## Features

- **Career scale:** the line under the hero is drawn to scale, one unit per month, from the dates in Experience.
  Update the `--m` values in `index.html` when a role changes.
- **Light / dark theme:** the toggle is in the nav, and the choice is remembered.
- **Command menu:** press `Ctrl/⌘ K` or `/` to jump to a section, copy the email, open LinkedIn or switch theme.

## Deploy

Any static host works. HTTPS is required for the service worker.

- **Netlify:** the repo's root `netlify.toml` already publishes `portfolio-pwa/` with no build step.
- **GitHub Pages:** publish the `portfolio-pwa/` folder, for example with an Actions workflow
  that uploads it as the Pages artifact.
- **Vercel / Cloudflare Pages:** set the output (root) directory to `portfolio-pwa`. Leave the
  build command empty.
