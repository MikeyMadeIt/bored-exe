# Architecture

Bored.exe is a static, conventional multi-page site. Each HTML page is a document entry point; `js/app.js` starts shared navigation, search, and favorite behavior, then loads the module selected by `data-page` where one is needed.

## Structure

- `css/main.css` imports the base, shell, component, page, and responsive styles in one predictable order.
- `js/core/navigation.js` builds the shared desktop sidebar, mobile header, footer, and mobile drawer behavior.
- `js/core/theme-boot.js` applies the saved or system theme synchronously before styles are loaded; `js/core/theme.js` synchronizes accessible theme controls and the button-origin View Transition.
- `js/components/` contains the shared game card, custom confirmation dialog, search overlay, and toast notification.
- `js/games/registry.js` is the source of truth for the 16 game listings.
- `js/games/` holds the catalog registry and modular game presenters/engines. Snake and 2048 retain dedicated engines; `engines.js` contains tested Tic-Tac-Toe, Connect Four, and Minesweeper rules; `arcade.js`, `puzzles.js`, `memory.js`, and `strategy.js` own their game-specific input and lifecycle behavior.
- `js/pages/` contains only page-specific rendering and behavior.
- `js/services/storage.js` owns localStorage reads and writes for favorites, display settings, the selected theme, Snake/2048 best scores, and Reflex records.
- `assets/branding/` contains the browser favicon; the shared header/sidebar brand is the text `bored.exe`. `assets/games/` contains distinct local game covers.

The mobile drawer and search/confirmation overlays are created by shared modules. The drawer locks background scrolling, closes on Escape, outside click, and navigation, and returns focus to its trigger. Search supports `/` and Ctrl/Command+K. Confirmation dialogs trap focus and return focus after closing. Explore uses one custom filter dialog with keyboard-operable category, difficulty, and sort menus, plus clear, apply, and cancel actions.

## Persistence and current scope

Favorites, recent-play history, display preferences, an optional theme choice, and game records are stored in one `bored-exe` localStorage record. If no theme has been chosen, each page follows the operating-system color preference. Clearing local data removes the saved theme and records as well. No account or remote data exists. All 16 registry entries route to playable game modules.

## External assets

The interface uses a system sans-serif font stack with no remote font request. Lucide is loaded from its browser CDN build. The site has its own small design system and no runtime package dependencies.

## Add a game

Add a record to `js/games/registry.js` and its local SVG cover in `assets/games/`. Set `playable: true` only after a page module and lifecycle are integrated. Add record functions to the existing storage service when the game needs persistence. The shared catalog and search pick up the registry record automatically.
