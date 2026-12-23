# Temporary festive overlay (Christmas 2026)

This folder is a **self-contained, temporary** festive layer for fcichs.co.za.

It is active through **2 January 2027, 23:59:59 Africa/Johannesburg (UTC+2)**.
After that instant the client script does not render anything.

## What it adds

- Full-width warm-gold architectural fairy lights hung flush under the navbar gold border, with staggered chase, twinkle, and pulse flashes
- Raining Christmas sparkles: 4-point gold stars, gold glitter motes, and snow flurries drifting down the page
- A pause/hide toggle (bottom-left)
- Automatic disable after the expiry timestamp
- `prefers-reduced-motion` support (steady lights, no particles)

All overlay layers use `pointer-events: none` except the toggle, so links, forms, and navigation stay usable. Nothing in this module changes document flow, so there is no layout shift.

The string-lights layer sits below the sticky header and the homepage Reside Gold Award ribbon, so the ribbon stays crisp while lights continue across the full viewport.

## Touchpoints to remove on 3 January 2027

1. Delete this folder: `assets/festive-2026/`
2. In each public HTML page, delete the two commented blocks marked `TEMP FESTIVE 2026`:
   - the stylesheet link in `<head>`
   - the script tag before `</body>`

Pages that include those touchpoints:

- `index.html`
- `about.html`
- `apply.html`
- `application-success.html`
- `brand-resources.html`
- `contact.html`
- `developments.html`
- `downloads.html`
- `ipma-global-awards-2025.html`
- `news.html`
- `programmes.html`
- `projects.html`
- `reside-awards-2026.html`

Internal tools (`signature-builder.html`, `signaturebuilder/`, `logos.html`) are not wired in.

Search the repo for `TEMP FESTIVE 2026` to confirm every include is gone.
