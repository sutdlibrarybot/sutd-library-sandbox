# Applied Agentic AI at SUTD Library

A static showcase of six applied AI, automation, and workflow projects from the SUTD Library. The page is a public port of an internal showcase: same copy, order, and interactions, with private links removed. It does not load analytics.

## Run locally

Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://127.0.0.1:5173/sutd-library-sandbox/

## Production build

```bash
npm run build
npm run preview
```

The build checks that private links and tracking snippets are absent, typechecks, then writes `dist/`. `npm run dev` opens the app at http://127.0.0.1:5173/sutd-library-sandbox/

To preview the production files the way GitHub Pages will, serve `dist/` at that same prefix (a plain static server with `dist` mounted at `/sutd-library-sandbox/`). `vite preview` returns the HTML at that path, but it does not serve the video and poster files from `public/` there.

## Deploy on GitHub Pages

The public site is https://sutdlibrarybot.github.io/sutd-library-sandbox/

`vite.config.ts` sets `base` to `/sutd-library-sandbox/`, so scripts, fonts, posters, and videos resolve on that project site. The workflow in `.github/workflows/pages.yml` builds `dist/` and deploys it with GitHub Actions on every push to `main`.

1. The repository must be public and named `sutd-library-sandbox` under @sutdlibrarybot.
2. In Settings → Pages, set **Build and deployment** source to **GitHub Actions**.
3. Push to `main`, or run the "Deploy to GitHub Pages" workflow by hand.

## Deploy on Vercel

This build's asset prefix is the GitHub Pages project path. A Vercel deploy at the domain root needs `base` set back to `/` before `npm run build`. Leave Analytics and Speed Insights off so the site stays free of tracking.

## Projects

1. Team Roster Manager (internal tool)
2. Your Say on Our Databases (public Apps Script web app)
3. SUTD Human Library (public Apps Script web app)
4. Scopus Profile Builder (internal tool)
5. E-resources Radar, marked IN TESTING (internal tool)
6. Library Room Booking, marked PROPOSAL (no public link)

## What was left out on purpose

In-app bot links, internal Google Sheets, and the private room-booking proposal link are not in this site. Team Roster Manager, Scopus Profile Builder, and E-resources Radar show a muted "Internal tool" label instead of a button. Your Say and the SUTD Human Library keep their public Apps Script links.

Each project plays a short looping motion story: the problem, the project, how it works, and what changes. Labels are generic. Scopus and E-resources are marked as having no real records. Room booking is a proposal, not a live system. The roster story copy lives in `src/stories.ts` as `ROSTER_STORY`.

## Stack

Vite and TypeScript, with no UI framework. Geist and Geist Mono are self-hosted through the build, so the page does not call a font CDN. The hero field, motion stories, project summary, card tilt, and workflow diagrams are plain DOM and canvas. `prefers-reduced-motion` holds each story on its outcome and stops drift, tilt, and the marquee.
