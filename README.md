# Ankush Kumar — Portfolio

React + Vite + JavaScript (JSX) + Tailwind CSS v4. Converted from the Lovable (TanStack Start / TypeScript)
export of <https://ankush-builds-and-beyond.lovable.app> with the design, copy, motion and behaviour unchanged.

- Single page (`/`) with a 404 route for anything else
- No backend, no database, **no environment variables**. The contact form validates with `zod` and opens the
  visitor's email app with a prepared draft (`mailto:`).

## Requirements

Node.js 20.19+ (22 recommended) and npm.

## Quick start

```sh
npm install
npm run fetch-assets   # downloads the portrait image into public/images (see "Assets")
npm run dev            # http://localhost:5173
```

| Command                | What it does                        |
| ---------------------- | ----------------------------------- |
| `npm run dev`          | Dev server with hot reload          |
| `npm run build`        | Production build into `dist/`       |
| `npm run preview`      | Serve the production build locally  |
| `npm test`             | Unit and routing tests (Vitest)     |
| `npm run lint`         | ESLint                              |
| `npm run format`       | Prettier                            |
| `npm run fetch-assets` | Download missing images (see below) |

## Assets

The Lovable export did not contain the About-section portrait, only a pointer to it. The code expects it at
`public/images/ankush-about-portrait.jpeg`. Either run `npm run fetch-assets` (downloads it from the live
site) or copy the original file there yourself. **Commit the file** so Cloudflare builds include it.
Fonts (Geist, Geist Mono, Instrument Serif) load from Google Fonts via `index.html`.

## Structure

```text
public/            favicon, robots.txt, _redirects (SPA fallback), images/
src/
  App.jsx          router + error boundary
  main.jsx         entry
  pages/           Home.jsx, NotFound.jsx
  components/
    site/          hero, about, skills, projects, experience, contact, chrome, primitives, theme-switch
    ErrorBoundary.jsx
  content/         portfolio.js  <- all site copy and data lives here
  hooks/           use-motion.js
  lib/             contact.js (validation + mailto), scroll.js (Lenis), utils.js
  styles/index.css Tailwind v4 config, design tokens and custom CSS
  test/            Vitest tests
```

## Deploy: GitHub

```sh
git init
git add .
git commit -m "Initial commit"
git branch -M main
# create an empty repo on github.com (no README/.gitignore), then:
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

`node_modules`, `dist` and `.env*` are git-ignored.

## Deploy: Cloudflare Pages

1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** → pick the repo.
2. Build settings: Framework preset **Vite**, build command `npm run build`, output directory `dist`,
   production branch `main`. Optionally set `NODE_VERSION` to `22` under Settings → Variables.
3. **Save and Deploy**. Every later push to `main` redeploys automatically; other branches get preview URLs.
4. Custom domain: the Pages project → **Custom domains** → **Set up a domain** and follow the DNS prompts
   (automatic if the domain is already on Cloudflare).

`public/_redirects` (`/* /index.html 200`) makes direct links and refreshes work. There are no environment
variables to configure; if you add some later, they must be prefixed `VITE_` and are public in the browser.
