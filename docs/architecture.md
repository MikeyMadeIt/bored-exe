# Architecture

Bored.exe is a static, conventional multi-page site. Each HTML page is a document entry point; `js/app.js` starts shared navigation, search, and favorite behavior, then loads the module selected by `data-page` where one is needed.

## Structure

- `css/main.css` imports the base, shell, component, page, and responsive styles in one predictable order.
- `js/core/navigation.js` builds the shared desktop sidebar, mobile header, footer, and mobile drawer behavior.
- `js/core/theme-boot.js` applies the saved or system theme synchronously before styles are loaded; `js/core/theme.js` synchronizes accessible theme controls and the button-origin View Transition.
- `js/components/` contains the shared game card, custom confirmation dialog, search overlay, and toast notification.
- `js/games/registry.js` is the source of truth for the 12 game listings.
- `js/games/` holds the catalog registry and separate game engines/presenters. Snake keeps deterministic grid movement and collision logic in `snake-engine.js`; `2048-engine.js` owns 4×4 merging and game-state checks; `2048.js` and `reflex.js` render their games and own input/lifecycle behavior.
- `js/pages/` contains only page-specific rendering and behavior.
- `js/services/storage.js` owns localStorage reads and writes for favorites, display settings, the selected theme, Snake/2048 best scores, and Reflex records.
- `assets/branding/` contains the browser favicon; the shared header/sidebar brand is the text `bored.exe`. `assets/games/` contains distinct local game covers and the Snake emblem.

The mobile drawer and search/confirmation overlays are created by shared modules. The drawer locks background scrolling, closes on Escape, outside click, and navigation, and returns focus to its trigger. Search supports `/` and Ctrl/Command+K. Confirmation dialogs trap focus and return focus after closing. Desktop sorting and difficulty use the shared keyboard-operable dropdown; mobile Explore uses a custom filter sheet with category, difficulty, sort, clear, and apply controls.

## Persistence and current scope

Favorites, display preferences, an optional theme choice, Snake/2048 best scores, and Reflex reaction records are stored in one `bored-exe` localStorage record. If no theme has been chosen, each page follows the operating-system color preference. Clearing local data removes the saved theme and records as well. No account or remote data exists. Snake, 2048, and Reflex are playable; nine registry entries remain explicit previews. Recent-session history is not tracked.

## External assets

Space Grotesk and Inter load from Google Fonts. Lucide is loaded from its browser CDN build. Bootstrap was removed because the project does not use its classes or JavaScript; the site has its own small design system and no runtime package dependencies.

## Add a game

Add a record to `js/games/registry.js` and its local SVG cover in `assets/games/`. Set `playable: true` only after a page module and lifecycle are integrated. Add record functions to the existing storage service when the game needs persistence. The shared catalog and search pick up the registry record automatically.
