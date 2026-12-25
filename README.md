# Bored.exe

**Too bored? Run a game.** A small indie-style shelf of casual browser games.

## Run locally

Serve this folder so the browser can load ES modules:

```sh
python -m http.server 8000
```

Then visit <http://localhost:8000>. There is no build step or install command. Google Fonts and Lucide load from CDNs; the artwork and application code are local. The site has no backend, accounts, or remote data storage.

## Pages

- `index.html` — curated home, featured game, categories, and search
- `explore.html` — searchable, filterable, sortable game catalog
- `game.html?id=snake` — playable Snake
- `game.html?id=2048` — playable 2048
- `game.html?id=reflex` — playable Reflex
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

All 12 games have catalog metadata and distinct local art. Snake, 2048, and Reflex are playable; the other nine are clearly marked as coming soon. Search, category and difficulty filters, sorting (including recently added), favorites, the mobile filter sheet, drawer, settings, notifications, search overlay, and data-reset confirmation are functional. Recent-session history is not tracked yet.

Favorites, display preferences, the selected theme, Snake and 2048 best scores, and Reflex reaction records are stored in this browser’s localStorage. With no saved theme, the site follows the operating-system preference. The theme toggle uses a circular View Transition reveal when the browser supports it and changes immediately when it does not. See [Snake controls and implementation](docs/snake.md), [2048 and Reflex](docs/playable-games.md), [architecture](docs/architecture.md), and [design-system details](docs/design-system.md).

## Deploy

This is a static site. Deploy the project root to Vercel without a build command. `404.html` is included for not-found handling.
