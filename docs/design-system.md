# Design system

Bored.exe uses an ink-and-lime identity with warm orange reserved for favorite feedback and a clear blue for informational states. Dark mode uses near-black green charcoal surfaces; light mode uses clean white and soft gray-green surfaces. Contrast, rather than glow or gradients, carries hierarchy.

## Color and type

| Token | Dark | Light | Use |
| --- | --- | --- | --- |
| `--ink` | `#090b0a` | `#ffffff` | Page canvas |
| `--surface` | `#111412` | `#ffffff` | Cards and dialogs |
| `--surface-raised` | `#191d1a` | `#f4f6f1` | Hover and inset controls |
| `--border` | `#282e29` | `#e1e6df` | Component boundaries |
| `--border-strong` | `#3b463e` | `#c6d0c4` | Control outlines |
| `--text` | `#f3f5ef` | `#192019` | Primary text |
| `--muted` | `#a2aaa2` | `#5e685e` | Supporting text |
| `--accent` | `#c8ed73` | `#4d7218` | Main action, selection, focus |
| `--secondary` | `#ffa16e` | `#a54a21` | Favorite feedback |
| `--info` | `#8fc8ee` | `#27698f` | Informational feedback |

A system sans-serif stack keeps all interface copy consistent; a system monospace is reserved for compact labels. Page titles scale from 28–40px, section titles from 18–22px, and card titles from 13–15px. The 12 covers use distinct gameplay subjects and colors inside a common 28:19 frame.

## Layout and controls

- Main content caps at 1220px, with a 248px desktop sidebar and a safe-area-aware mobile header below 980px.
- The catalog uses an auto-filling grid: four columns at normal desktop widths, two on narrow screens and tablets, and one at the smallest phone widths.
- Explore uses a full-width search row and a custom filter dialog. Category, difficulty, and sort changes are staged until Apply; Clear, Cancel, outside click, and Escape are supported.
- Play mode hides site navigation and uses separate board arrangements for Snake, 2048, and Reflex. Snake and 2048 support keyboard and swipe input; Reflex uses its large touch target.
- Controls remain at least 40px, mobile navigation targets at least 40px, and focus remains visible in both themes.

Radii stay modest. Shadows are reserved for overlays. Entrance and interaction motion is short, with reduced-motion support for both OS preference and saved settings.

## Theme and persistence

The synchronous `theme-boot.js` script applies theme, compact-card, and reduced-motion settings before styles load. `theme.js` updates controls, browser theme color, and the shared localStorage record.

Favorites use the shared `bored-exe` localStorage record. Favorite controls mirror saved state and browser storage events synchronize other open tabs.

## Accessibility

Buttons and links retain visible keyboard focus. The navigation drawer and filter dialog close with Escape and return focus. Custom dropdowns support arrow keys, Home/End, Enter, and Escape. Game boards expose keyboard shortcuts and preserve swipe input on touch screens.
