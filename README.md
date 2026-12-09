# Applied AI at SUTD Library

A static showcase of six applied AI, automation, and workflow projects from the SUTD Library. The page is a public port of an internal showcase: same copy, order, and interactions, with private links removed. It does not load analytics.

## Run locally

Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://127.0.0.1:5173

## Production build

```bash
npm run build
npm run preview
```

The build checks that private links and tracking snippets are absent, typechecks, then writes `dist/`. Preview serves that folder at http://127.0.0.1:4173

## Deploy on Vercel

Import the repository. Vercel detects Vite and uses `npm run build` with output directory `dist`. No `vercel.json` is required. Leave Analytics and Speed Insights off so the site stays free of tracking.

Asset URLs are relative, so the same build works on a domain root.

## Deploy on GitHub Pages

The workflow in `.github/workflows/pages.yml` publishes `dist/` with GitHub Actions.

1. Push the repository to GitHub.
2. In Settings → Pages, set **Build and deployment** source to **GitHub Actions**.
3. Push to `main`, or run the "Deploy to GitHub Pages" workflow by hand.

Relative paths work for a user site (`https://<user>.github.io/`) and a project site (`https://<user>.github.io/<repo>/`).

To publish without Actions, run `npm run build` and upload the contents of `dist/` as the site root.

## Projects

1. Team Roster Manager (internal tool)
2. Your Say on Our Databases (public Apps Script web app)
3. SUTD Research Knowledge Map (public Apps Script web app)
4. Scopus Profile Builder (internal tool)
5. Library Room Booking, marked PROPOSAL (no public link)
6. E-resources Round-up (internal tool)

## What was left out on purpose

In-app bot links, internal Google Sheets, and the private room-booking proposal link are not in this site. Team Roster Manager, Scopus Profile Builder, and E-resources Round-up show a muted "Internal tool" label instead of a button. Your Say and the Knowledge Map keep their public Apps Script links.

Videos and posters live in `public/media/`. Scopus and E-resources are labelled as illustrative flows with no real records. The Knowledge Map caption notes that a clip may show an earlier build.

## Stack

Vite and TypeScript, with no UI framework. Geist and Geist Mono are self-hosted through the build, so the page does not call a font CDN. Filters, the project nav, card tilt, scroll reveal, workflow diagrams, details panels, and click-to-play video are plain DOM. `prefers-reduced-motion` stops the starfield drift, glow follow, tilt, staggered motion, and the auto-stepping diagram.
