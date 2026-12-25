# Design system

Bored.exe uses quiet warm neutrals so the original local game artwork supplies most of the color. Ochre is reserved for primary actions and focus; terracotta identifies saved games and destructive states. Dark is the default. The light palette keeps the same hierarchy with warm paper surfaces and darker accent text.

## Color tokens

| Token              | Dark      | Light     | Use                      |
| ------------------ | --------- | --------- | ------------------------ |
| `--ink`            | `#171918` | `#f3f1e9` | Page canvas              |
| `--surface`        | `#202321` | `#fffdf8` | Cards and dialogs        |
| `--surface-raised` | `#272b28` | `#f0ede5` | Hover and inset controls |
| `--surface-soft`   | `#1c1f1d` | `#f8f6f0` | Quiet panels             |
| `--border`         | `#353a36` | `#ded9ce` | Component boundaries     |
| `--border-strong`  | `#4a514b` | `#bdb5a6` | Control outlines         |
| `--text`           | `#ebe9e1` | `#292b26` | Primary text             |
| `--muted`          | `#a5aaa3` | `#61665e` | Supporting text          |
| `--accent`         | `#d8ae62` | `#986318` | Main actions             |
| `--accent-strong`  | `#ebc878` | `#80530f` | Accent text on surfaces  |
| `--accent-ink`     | `#201b11` | `#fffdf8` | Text on main actions     |
| `--secondary`      | `#d7886e` | `#a8523d` | Favorite state           |
| `--info`           | `#87b8c6` | `#356c7b` | Informational state      |
| `--success`        | `#9dc77a` | `#427449` | Successful outcomes      |
| `--warning`        | `#d8ae62` | `#80530f` | Caution states           |
| `--danger`         | `#cf7777` | `#a63e42` | Destructive action       |

Supporting tokens in `css/base/variables.css` cover navigation, inset controls, selected states, notifications, shadows, and the theme transition. Focus rings use the current accent at low opacity. Text colors are chosen for their pairing with their themed surfaces; borders are not used as text. The light button label on its primary accent is 5.0:1; the dark button label on its primary accent is 8.3:1.

The 2048 board uses a quiet clay-to-sage value ramp (`--tile-2` through `--tile-2048`) with dark, high-contrast numerals. Reflex has separate ready, waiting, go, and early-start surface/text tokens so its signal remains clear in both themes.

## Typography

- Space Grotesk: page, section, game, and card headings.
- Inter: body copy, navigation, metadata, inputs, and buttons.
- Display heading: 40–48px desktop; 40–48px mobile, with a shorter line length.
- Page heading: 32px desktop, 28–32px mobile.
- Section heading: 20–22px.
- Card title: 16px.
- Body: 14–15px; support copy: 12–14px; metadata: 11–12px.
- Heading line heights stay compact (1.08–1.25); body copy uses 1.5–1.6.

Use `max-width` for paragraphs and let text wrap naturally. The homepage tagline break is intentional; other copy should not use manual line breaks for layout.

## Spacing and dimensions

All layout spacing follows the 4px scale: `--space-1` 4px, `--space-2` 8px, `--space-3` 12px, `--space-4` 16px, `--space-5` 20px, `--space-6` 24px, `--space-8` 32px, `--space-10` 40px, `--space-12` 48px, `--space-16` 64px, and `--space-20` 80px. Use the nearest scale value for component spacing rather than introducing one-off values.

| Element                 | Standard                                                     |
| ----------------------- | ------------------------------------------------------------ |
| Desktop sidebar         | 248px wide; 16px side padding                                |
| Main content            | 1120px maximum width; 32px desktop inset, 20px mobile gutter |
| Standard button / input | 44px high                                                    |
| Small button            | 32px high                                                    |
| Navigation target       | 44px minimum                                                 |
| Icon button             | 40px; 44px in the mobile header                              |
| Game art                | 28:19 card ratio, matching the local SVG covers              |
| Search dialog           | 600px maximum                                                |
| Confirmation dialog     | 440px maximum                                                |

## Radii and icons

Use 4px (`--radius-xs`) for tiny details, 6px (`--radius-sm`) for small labels, 8px (`--radius-md`) for controls, 12px (`--radius-lg`) for cards, 16px (`--radius-xl`) for larger panels, and 20px (`--radius-2xl`) for dialogs. `--radius-full` is reserved for filter chips. Buttons and inputs use 8px.

Lucide is the only interface icon set. Icons use a 1.8px stroke: sidebar 19px, header/action buttons 18–19px, inline 14–16px, and empty-state feature icons 24px. Keep decorative icons secondary to their labels.

## Motion and accessibility

Motion tokens are 120ms fast, 180ms normal, 220ms enter, and 260ms slow. Use the standard easing token for drawer and theme reveal. Cards lift only slightly; buttons move by 1px on press. Dialogs scale in gently. No continuous background motion is used.

The theme toggle stores `dark` or `light` in the shared `bored-exe` localStorage record. With no saved choice, a synchronous pre-style script reads the system preference on every page. The View Transition circular reveal is centered on the clicked toggle and expands to the farthest viewport corner. Browsers without View Transition support switch immediately. The system reduced-motion preference and the saved Reduce motion setting disable nonessential animation.

All controls retain keyboard focus outlines. Drawers and dialogs trap focus, close with Escape, and restore focus to their trigger. Hover effects are supplementary and touch targets remain usable without hover.

## Layout breakpoints

- At 980px and below, the desktop sidebar is replaced by a compact top bar and left-opening drawer.
- At 700px and below, hero and game detail layouts stack; Explore keeps search beside a filter-sheet trigger.
- At 420px and below, small home grids stack while the full catalog keeps two columns where space permits.
- At 360px and below, the mobile header tightens its brand and action spacing for 320px screens.

Snake is laid out around a square board that scales to the content width. The on-screen D-pad and action buttons stay below the board, while the quick rules move below the controls on narrow screens. 2048 uses a square 4×4 tile board with value-specific warm tile colors; Reflex uses a large, high-contrast signal surface. Their game colors have separate light and dark tokens. The game artwork uses a 28:19 cover ratio, matching the shared card image rule.
