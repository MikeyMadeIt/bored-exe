# Design system

## Palette

The interface uses warm neutral surfaces so game artwork can carry the color. Ochre is the single primary action color; dusty terracotta appears only on secondary favorite and danger states.

| Token              | Value     | Use                          |
| ------------------ | --------- | ---------------------------- |
| `--ink`            | `#171918` | Main canvas                  |
| `--surface`        | `#202321` | Cards and panels             |
| `--surface-raised` | `#272b28` | Hover and elevated surfaces  |
| `--surface-soft`   | `#1c1f1d` | Quiet inset panels           |
| `--border`         | `#353a36` | Default separation           |
| `--border-strong`  | `#4a514b` | Active outlines and controls |
| `--text`           | `#ebe9e1` | Primary text                 |
| `--muted`          | `#a5aaa3` | Secondary text               |
| `--accent`         | `#d8ae62` | Primary actions and emphasis |
| `--accent-strong`  | `#ebc878` | Accent text on dark surfaces |
| `--secondary`      | `#d7886e` | Favorite state               |
| `--info`           | `#87b8c6` | Reserved information state   |
| `--danger`         | `#cf7777` | Destructive actions          |

The primary accent is intended for dark text. Accent text on dark surfaces uses the lighter `--accent-strong`. Main text and muted text are light enough to remain readable against the charcoal canvas. Borders are for grouping and should not be used as text.

Relative luminance checks give `--text` on `--ink` 14.5:1, `--muted` on `--ink` 7.5:1, `--accent-strong` on `--ink` 11.0:1, and `--accent-ink` on `--accent` 8.3:1. These exceed WCAG AA text contrast for the listed pairings.

## Typography

- Display: Space Grotesk, for page and game titles.
- Body: Inter, for paragraphs, controls, and metadata.
- Eyebrows are small uppercase labels; use them sparingly to clarify hierarchy.

## Spacing and shape

All spacing uses a 4px base scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, and 64px. Radii are 6px (small badges), 10px (controls), 14px (cards), 18px (large panels), and 999px (filter chips only).

Buttons and inputs share a 44px standard height; small buttons use 34px. Navigation targets are at least 44px tall. The desktop sidebar is 248px wide. Content tops out at 1120px, and overlay panels top out at 600px for search and 440px for confirmations.

## Interaction

Use short transitions around 140–220ms. Hover is supplementary; labels and controls remain visible and usable without it. Both the operating-system reduced-motion preference and the saved setting reduce transitions and animations. Focus indicators use the primary accent with a 2px outline.

## Layout breakpoints

At 980px and below, the desktop sidebar gives way to a compact top bar and left-opening drawer. At 700px and below, the home hero and detail layouts stack and catalog controls use a vertical layout. At 420px, small home category and popular-game groupings become one column while the full catalog keeps two narrow library columns where space permits.
