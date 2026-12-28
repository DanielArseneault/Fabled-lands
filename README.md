# Fabled Lands — Character Sheet

A simple, persistent character sheet for one player of *Fabled Lands* Book 1:
*The War-Torn Kingdom* (Dave Morris & Jamie Thomson). It replaces the paper
Adventure Sheet, Codewords list, and Ship's Manifest in the back of the book.

## What's in it

- **Adventure** — name, profession, god, rank, defence; the six abilities
  (Charisma, Combat, Magic, Sanctity, Scouting, Thievery) with +/− steppers;
  stamina (unwounded / current, with a health bar); 12 possession slots;
  money with quick +1/+10/−1/−10 controls; resurrection arrangements, titles
  and honours, blessings.
- **Codewords** — all 36 A-codewords from Book 1 as checkboxes, with search,
  plus custom codewords for later books.
- **Ships** — add/remove ship rows: type, name, crew quality, cargo capacity,
  current cargo, where docked.
- **Map** — two maps from the book, each stitched into one image and
  embedded as text (`map-data.js`, `world-map-data.js`): Sokara (Book 1's
  kingdom) and The Fabled Lands (the whole world of Harkuna). Pan/pinch-zoom
  on both, each with its own movable "You are here" pin that saves with the
  character.
- **Notes** — free-text notes, backup export/import, and reset.

## How saving works

Everything auto-saves to the browser's `localStorage` on the device being
used — no account, no server, no database. Reloading restores the character
exactly as left. The "Saved" pill in the header confirms each save.

Because the save lives on one device/browser, use **Export backup (JSON)**
in the Notes tab now and then: it's the recovery copy if browser
data is ever cleared, and **Import backup** moves the character to another
device.

## Deploying (Vercel)

Plain static site — `index.html`, `styles.css`, `app.js`. No framework, no
build step, no environment variables.

1. Push this folder to a GitHub repo.
2. In Vercel: **Add New → Project**, import the repo.
3. Framework preset: **Other**. Leave build command and output directory
   empty (defaults serve the repo root).
4. Deploy. Every push to the production branch redeploys automatically.

Any other static host (Netlify, GitHub Pages, Cloudflare Pages) works the
same way — just serve the folder.

## Local use

Open `index.html` directly in a browser, or serve the folder:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000
```

Unofficial fan-made tool. *Fabled Lands* is the work of Dave Morris and
Jamie Thomson.
