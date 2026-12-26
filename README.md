# Bored.exe

**Too bored? Run a game.** A small indie-style shelf of casual browser games.

## Run locally

Serve this folder so the browser can load ES modules:

```sh
python -m http.server 8000
```

Then visit <http://localhost:8000>. There is no build step or install command. Lucide loads from its CDN; the artwork and application code are local. The site has no backend, accounts, or remote data storage.

Run the dependency-free rule and catalog checks with `npm test` (Node.js 20 or newer).

## Pages

- `index.html` — curated home, featured game, categories, and search
- `explore.html` — searchable, filterable, sortable game catalog
- `game.html?id=...` — shared player for all 16 games
- `favorites.html` — games saved in this browser
- `settings.html` — local display preferences, theme choice, and confirmed data reset
- `about.html` — project and scope
- `404.html` — not found page

## Project structure

```text
.
├── assets/branding/       # browser favicon
├── assets/games/          # original local SVG game covers and game art
├── css/
│   ├── base/              # reset, design tokens, typography
│   ├── components/        # buttons, cards, forms, overlays
│   ├── layout/            # sidebar, shell, responsive behavior
│   ├── pages/             # page-specific presentation
│   └── main.css           # ordered imports
├── docs/                  # architecture and design system
├── js/
│   ├── components/        # cards, dialogs, search, notifications
│   ├── core/              # shared navigation
│   ├── games/             # game registry, Snake engine, and game module
│   ├── pages/             # page-specific behavior
│   └── services/          # localStorage
├── index.html, explore.html, game.html, favorites.html
├── settings.html, about.html, 404.html
├── manifest.webmanifest
└── robots.txt
```

## Current scope

All 16 games are playable and have distinct local SVG art. The collection covers Arcade, Puzzle, Brain & Reflex, and Strategy games. Search, combined category and difficulty filters, sorting, favorites, and recently played history are integrated with the shared registry and local storage. The player uses per-game modules with cleanup hooks; persistent records are stored locally where a game tracks them.

Favorites, recent games, display preferences, theme selection, and game records are stored in this browser’s localStorage. With no saved theme, the site follows the operating-system preference. The theme toggle uses a circular View Transition reveal when the browser supports it and changes immediately when it does not. See [Snake controls and implementation](docs/snake.md), [2048 and Reflex](docs/playable-games.md), [architecture](docs/architecture.md), and [design-system details](docs/design-system.md).

## Deploy

This is a static site. Deploy the project root to Vercel without a build command. `404.html` is included for not-found handling.
