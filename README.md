# Bored.exe

**Too bored? Run a game.** A small, darkly playful home for instant browser games.

## Run locally

This is a static HTML, CSS, and JavaScript project. Serve the folder locally so the browser can load its ES modules:

```sh
python -m http.server 8000
```

Then visit <http://localhost:8000>. No build step or package install is required. Bootstrap 5, Lucide icons, and the Space Grotesk / Inter fonts are loaded from their CDNs; the layout and game artwork are local.

## Pages

- `index.html` — home, featured pick, popular games, categories, and search
- `explore.html` — searchable and filterable catalog
- `game.html?id=snake` — game details and clearly marked coming-soon player state
- `favorites.html` — saved games, stored in this browser
- `settings.html` — local display preferences and local-data reset
- `about.html` — project notes
- `404.html` — not found page

## Project structure

```text
.
├── index.html, explore.html, game.html, favorites.html
├── settings.html, about.html, 404.html
├── assets/
│   ├── css/               # tokens, components, responsive rules
│   └── images/games/      # original local SVG game illustrations
├── js/
│   ├── app.js             # shared navigation, icons, preferences, card UI
│   ├── data/games.js      # game registry
│   ├── pages/             # page-specific behavior
│   └── utils/storage.js   # localStorage helpers
└── README.md
```

## Current scope

All 12 catalog entries are registered with descriptions, categories, difficulty, instructions, controls, and estimated playtime. Their player screens are placeholders; no game mechanics are implemented yet. Favorites and display settings use localStorage only. IndexedDB can be introduced later if richer local game data needs it. There is no backend, account system, or game runtime in this initial foundation.

## Deploy

The site is static and can be deployed to Vercel with the project root as the output directory. No build command is needed. `404.html` provides the not-found page.
