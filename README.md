# CamON

A minimal, mobile-first call sheet app for film shoots — no sign-in, no backend required.

## What it does

- **Shoot day setup**: Enter an optional production/day title, shoot date, location (with a one-tap Google Maps link on the call sheet), and general crew call time.
- **Scenes & Cast**: Add, inline-edit, or remove scenes (scene number, short description, time) and cast (actor name, character, call time).
- **Phone-ready Call Sheet**: Switches into a clean, chronological call sheet merging general call, cast calls, and scenes in time order, with quick filters (`All`, `Scenes`, `Cast`) and a Cast Calls summary.
- **Browser persistence & phone sharing**: Auto-saves to `localStorage`. Click **Share Link** to copy a URL with the call sheet encoded in the hash (`#s=...`) so anyone can open the exact schedule on their phone without signing in. Also includes a clean `@media print` stylesheet for saving as PDF.

## Run locally

```bash
npm install
npm run dev
```

Build for production (deploys cleanly as a static site to Vercel, Netlify, or GitHub Pages):

```bash
npm run build
```

## How AI coding tools were used

Built with Antigravity (Gemini):
- Structured the data model, chronological timeline sorting, `localStorage` persistence, and base64url hash sharing.
- Designed and implemented the editor, mobile-first call sheet layout, and print stylesheet.
- Verified with `tsc`, `vite build`, `oxlint`, and live browser inspection on desktop and mobile viewports.
