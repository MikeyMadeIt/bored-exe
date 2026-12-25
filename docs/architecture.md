# Architecture

Bored.exe is a static, conventional multi-page site. Each HTML page is a document entry point; `js/app.js` starts shared navigation, search, and favorite behavior, then loads the module selected by `data-page` where one is needed.

## Structure

- `css/main.css` imports the base, shell, component, page, and responsive styles in one predictable order.
- `js/core/navigation.js` builds the shared desktop sidebar, mobile header, footer, and mobile drawer behavior.
- `js/core/theme-boot.js` applies the saved or system theme synchronously before styles are loaded; `js/core/theme.js` synchronizes accessible theme controls and the button-origin View Transition.
- `js/components/` contains the shared game card, custom confirmation dialog, search overlay, and toast notification.
- `js/games/registry.js` is the source of truth for the 12 game listings.
- `js/games/snake-engine.js` contains deterministic grid, direction, food, scoring, and collision logic. `js/games/snake.js` owns the canvas, controls, timer, visibility pause, and game lifecycle.
- `js/pages/` contains only page-specific rendering and behavior.
- `js/services/storage.js` owns localStorage reads and writes for favorites, display settings, the selected theme, and Snake’s best score.
- `assets/branding/` contains the local Bored.exe mark; `assets/games/` contains the local game covers and Snake emblem.

The mobile drawer and search/confirmation overlays are created by shared modules. The drawer locks background scrolling, closes on Escape, outside click, and navigation, and returns focus to its trigger. Search supports `/` and Ctrl/Command+K. Confirmation dialogs trap focus and return focus after closing. Search, sorting, and difficulty filters use the same keyboard-operable dropdown component; category filters use pressed-state chips.

## Persistence and current scope

Favorites, display preferences, an optional theme choice, and Snake’s best score are stored in one `bored-exe` localStorage record. If no theme has been chosen, each page follows the operating-system color preference. Clearing local data removes the saved theme and score as well. No account or remote data exists. Snake is playable; the other 11 registry entries remain explicit placeholders. Recently played remains a placeholder until more games can run.

## External assets

Space Grotesk and Inter load from Google Fonts. Lucide is loaded from its browser CDN build. Bootstrap was removed because the project does not use its classes or JavaScript; the site has its own small design system and no runtime package dependencies.

## Add a game

Add a record to `js/games/registry.js` and its local SVG cover in `assets/games/`. Set `playable: true` only after a page module and lifecycle are integrated. The shared catalog and search pick up the registry record automatically.
