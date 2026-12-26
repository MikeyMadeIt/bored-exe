# Design system

Bored.exe uses a restrained monochrome interface so the locally drawn game covers and game boards provide their own visual character. Dark mode uses a near-black canvas and charcoal surfaces; light mode uses white with pale gray surfaces. A small amount of contrast marks selection, focus, and game-state changes.

## Color and type

| Token | Dark | Light | Use |
| --- | --- | --- | --- |
| `--ink` | `#08090a` | `#ffffff` | Page canvas |
| `--surface` | `#111213` | `#ffffff` | Cards and dialogs |
| `--surface-raised` | `#191a1b` | `#f5f5f5` | Hover and inset controls |
| `--border` | `#28292b` | `#e1e1e1` | Component boundaries |
| `--border-strong` | `#414345` | `#c7c7c7` | Control outlines |
| `--text` | `#f2f2f2` | `#171717` | Primary text |
| `--muted` | `#a1a2a4` | `#666666` | Supporting text |
| `--accent` | `#f2f2f2` | `#171717` | Primary actions and focus |

The interface uses the system sans-serif stack so headings, navigation, buttons, game titles, and body copy share one readable style. Page titles are 30–42px, section titles about 20px, card titles 13–14px, and supporting text 10–13px. Game-specific colors remain scoped to the Snake, 2048, and Reflex play surfaces.

## Layout and controls

- Main content is limited to 1120px, with a 248px sidebar on desktop and a 56px mobile header below 980px.
- Game covers use a consistent 28:19 ratio. Cards prioritize the artwork, then show the title, category, favorite action, and a single game link.
- Explore uses a full-width search row and one filter dialog at every width. Category, difficulty, and sort options use the same custom keyboard-operable menus; changes apply together or can be cancelled.
- Play mode hides site navigation, keeps game actions in a compact header, and scales boards to the available viewport. Snake and 2048 accept keyboard and swipe input; Reflex uses its large tap target.
- Controls are at least 40px, mobile navigation targets are 42–44px, and focus remains visible in both themes.

Radii stay small on cards, menus, and buttons. Shadows are reserved for overlays. Motion is short and optional; reduced-motion settings disable nonessential transitions.

## Theme and persistence

The synchronous `theme-boot.js` script applies the saved theme or system preference before the stylesheet loads. `theme.js` updates the controls, browser theme color, and shared localStorage record when the theme changes.

Favorites use the shared `bored-exe` localStorage record. Every favorite control reflects its saved state, the Favorites page updates immediately, and storage events synchronize other open tabs.

## Accessibility

Buttons and links retain visible keyboard focus. The navigation drawer and filter dialog close with Escape and return focus to their opening control. Custom dropdowns support arrow keys, Home/End, Enter, and Escape. Game boards expose their keyboard shortcuts and retain swipe input on touch screens.
