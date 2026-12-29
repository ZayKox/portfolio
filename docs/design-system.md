# Violet Field visual system — editorial edition

This document describes the system actually rendered by the portfolio. The theme tokens live in `src/styles/global.css`. It imports the base rules, navigation, page sections, resume and print styles from the same directory. Update each token and its documented value together.

## Principles

- Black, white and grays structure the identity, surfaces and main actions.
- Purple is a secondary color: it signals focus, editorial cues, statuses and some branding details without dominating the pages.
- Green and yellow are not used as accents.
- Hierarchy is based first on typography, spacing, contrasts, borders and surfaces.
- Light, dark and system themes keep the same structure and semantic roles.
- The effects remain simple, non-essential and compatible with the reduction of animations.
- Controls maintain visible focus and a touch target of approximately 44 px.

## Colors

| Token                 | Light                       | Dark                         | Role                                  |
| --------------------- | --------------------------- | ---------------------------- | ------------------------------------- |
| `--bg`                | `#faf9f7`                   | `#141418`                    | Neutral main background               |
| `--surface`           | `#ffffff`                   | `#1d1d23`                    | Cards and controls                    |
| `--surface-subtle`    | `#f0efed`                   | `#25252d`                    | Secondary surface                     |
| `--surface-strong`    | `#e4e2e8`                   | `#32323c`                    | Elevated surfaces and graphic shadows |
| `--text`              | `#202024`                   | `#f0eff4`                    | Main text                             |
| `--text-muted`        | `#606069`                   | `#aaa9b5`                    | Secondary text                        |
| `--border`            | `#d9d8de`                   | `#3e3d48`                    | Useful separators and outlines        |
| `--primary`           | `#242329`                   | `#f0eff4`                    | Actions and main surfaces reversed    |
| `--primary-hover`     | `#3f4146`                   | `#b8b7b1`                    | Primary-action hover                  |
| `--primary-contrast`  | `#ffffff`                   | `#1d1d23`                    | Content on main surface               |
| `--accent`            | `#6241cc`                   | `#9e88ed`                    | Secondary purple signal and focus     |
| `--accent-hover`      | `#4d31aa`                   | `#ae9af5`                    | Secondary-element hover               |
| `--accent-soft`       | `#eee9fb`                   | `#302944`                    | Discreet purple background            |
| `--accent-contrast`   | `#ffffff`                   | `#18151f`                    | Text on purple background             |
| `--accent-on-primary` | `#b39eff`                   | `#593abd`                    | Purple accent on main surface         |
| `--info`              | `#2563eb`                   | `#60a5fa`                    | Information                           |
| `--danger`            | `#d43f5e`                   | `#ff7a8a`                    | Error or danger                       |
| `--selection`         | `#c9bfee`                   | `#4d4173`                    | Text selection                        |
| `--shadow`            | `rgba(41, 42, 46, 0.13)`    | `rgba(0, 0, 0, 0.3)`         | Shadows                               |
| `--grid-line`         | `rgba(41, 42, 46, 0.07)`    | `rgba(216, 215, 209, 0.055)` | Decorative grid                       |
| `--header-bg`         | `rgba(250, 249, 247, 0.94)` | `rgba(20, 20, 24, 0.94)`     | Translucent header background         |

The system theme reuses dark values exactly when `prefers-color-scheme: dark` is active and no choices have been saved. The main text/background and purple/contrasting text pairs are checked at build with a threshold of `4.5:1`. Axe and browser tests complete this control over rendered components.

The dark theme uses anthracite surfaces for large areas such as project previews and the contact strip. Small controls and accents carry the strongest contrast.

The header theme selector uses CSS-only screen, sun and moon icons inside a 44 px native select. Its menu keeps localized system/light/dark labels, keyboard interaction and a visible focus outline. It stays hidden without JavaScript.

## Typography

All typefaces come from the visitor’s system.

- `--font-display` uses Avenir Next, Segoe UI or the system interface font for headings. Print keeps the previous Helvetica and Arial fallbacks for its one-page layout.
- `--font-editorial` uses Iowan Old Style, Palatino Linotype, Georgia or Times New Roman. Italic type distinguishes the second word of the homepage title and the closing question.
- `--font-body` uses Inter if present, then a system interface stack.
- `--font-mono` uses JetBrains Mono if present, then a monospace system stack.

Smooth scaling is defined by `--display`, `--h1`, `--h2`, `--h3` and `--body-large`. Headings use restrained letter spacing, tight line height, and balanced wrapping, with the same level `--h1` for the welcome and page titles, then distinct levels for sections and cards. The body remains at `1rem` with a line height of `1.65`; `--text-small` and `--text-meta` standardize secondary texts and editorial marks.

## Geometry and layout

| Token                   | Value                         | Usage                                               |
| ----------------------- | ----------------------------- | --------------------------------------------------- |
| `--radius-control`      | `0.6rem`                      | Buttons and small controls                          |
| `--radius-card`         | `1.125rem`                    | Cards and large panels                              |
| `--container`           | `76rem`                       | Maximum content width                               |
| `--gutter`              | `clamp(1.25rem, 4vw, 3rem)`   | Responsive page gutter                              |
| `--space-1`             | `0.5rem`                      | Micro gap                                           |
| `--space-2`             | `0.75rem`                     | Compact gap                                         |
| `--space-3`             | `1rem`                        | Standard gap                                        |
| `--space-4`             | `clamp(1.25rem, 2vw, 1.5rem)` | Internal card spacing                               |
| `--space-5`             | `clamp(1.75rem, 3vw, 2.5rem)` | Gap between content groups                          |
| `--space-6`             | `clamp(1.75rem, 3.5vw, 3rem)` | Major vertical rhythm                               |
| `--section-space`       | `clamp(3.5rem, 7vw, 6.5rem)`  | Shared vertical rhythm of sections                  |
| `--page-hero-top-space` | `clamp(1.75rem, 4vw, 3.5rem)` | Distance between the header and the start of a page |

The composition uses an off-white background, white surfaces and discreet light dividers; the dark transposes this hierarchy on three anthracite levels. Shadows are diffuse, corners softened, and purple accents limited to cues, controls, and depth of visuals.

Container is limited to 76rem. The desktop header measures at least 4.75rem; the controls keep their targets of 2.75rem and the native theme selector offers system, light and dark. On mobile, navigation remains visible and wraps onto as many lines as needed, including with increased text spacing. The sticky header reserves its measured height for anchors and keyboard focus; without JavaScript, or when it would occupy a third of the viewport, it stays in document flow. The footer separates navigation links from secondary information with a rule and a second row.

The homepage opens with a professional example and the approved portrait. Fine circuit traces frame the portrait on desktop. On mobile the portrait sits beside the title. The double slash in the header reappears as a single stroke beside section headings. A project selection, experience timeline, linked skill examples and a contact invitation follow. The introduction gives the work preference once. Full search criteria live on Contact, and the CV keeps the education history. The primary action downloads the CV and the secondary action opens an email.

The leading Homelab card spans the grid. Its title, question and page link precede an interactive diagram of the target architecture. The diagram keeps a dark background in both themes. A CSS projection of a server connects to three labeled roles. The selected role has a filled radio control, a highlighted connection and an explanation. The group has one Tab stop, supports arrow keys and works without JavaScript. The project link extends across the card outside the diagram.

Palimia and Ludosaic follow in two columns above 48rem and stack on smaller screens. Their approved local captures sit on distinct muted backgrounds. The previews preserve both application headers, the first four Palimia suggestions and the three games on the Ludosaic home screen. Skill links open individual examples in the experience disclosure via fragment identifiers.

Case studies keep complete local screenshots, useful alternatives, localized captions and native enlargement links. Native details show a separate mobile capture of a Palimia library entry or a CSS window over the Grid Duel board. Ludosaic uses the matching interface language. Palimia has a French interface in both studies. Short architecture and contents disclosures reduce the mobile path to contributions. The contents sidebar opens by default on desktop with JavaScript and remains operable without JavaScript. TMDB attribution uses an official logo and an English-language notice on both language routes. This does not certify any third-party artwork rights.

The homepage uses compact section spacing and thin dividers. Shared page headings use the same top gap, with less space on short screens. Resume and contact actions follow their introduction. Project details provide a contents list derived from the MDX headings, sticky on desktop and in normal flow below 64rem. Sticky sidebars use the measured header height. CV printing styles remain dedicated to paper and PDFs are regenerated after any source change.

French and English home heroes also use `--h1` and a fixed top alignment. Titles scale from `clamp(1.95rem, 10.1vw, 2.75rem)` on narrow screens to `clamp(2.75rem, 5.65vw, 5.35rem)` above 30rem. The alignment test covers all public routes, including both home pages.

## Movement and interaction

| Token               | Value                            | Usage                |
| ------------------- | -------------------------------- | -------------------- |
| `--duration-fast`   | `140ms`                          | Control response     |
| `--duration-base`   | `220ms`                          | Component transition |
| `--duration-reveal` | `450ms`                          | Non-essential reveal |
| `--ease-out`        | `cubic-bezier(0.2, 0.8, 0.2, 1)` | Common curve         |

Theme change neutralizes transitions during one frame to avoid insufficient intermediate contrast. With `prefers-reduced-motion: reduce`, animations and transitions become almost instantaneous. No content or action depends on movement, hover, or color alone.

Keyboard focus uses secondary purple with an outline of `0.19rem` and an offset of `0.22rem`. Primary interactive elements aim for at least `2.75rem` or `3rem` in height. The theme selector exposes system, light and dark choices with a stable accessible label. Choosing system clears the override and resumes tracking system changes; unavailable storage does not block control. The theme selector and copy button remain hidden without JavaScript. The address copy announces its success or refusal in an accessible status region.

## Brand and media

The header’s two inclined bars become a white and violet double slash on a dark tile for the browser and Apple icons. The portfolio sharing cards use a larger, shaded version of the same mark. The localized role is the largest text, with Ethan’s name above and the three homepage specialties below. The public signature `ZayKo` remains in the header.

Future project media must be approved, cleaned of any private data, explicitly sized and optimized before integration. Images never replace essential textual information.

## Evolution rules

1. Reuse an existing token before adding a local value.
2. Give any new token a role, not the name of a page or component.
3. Add together its light, dark and system variants when it depends on the theme.
4. Keep the main actions monochrome and reserve purple for secondary signals.
5. Check contrast, focus, reduced motion, 320 px and both languages for any visible components.
6. Update this document and build validation when a required token changes.

At 480px and below, the five primary navigation links use a grid with a minimum 44px per column. Text may wrap with increased visitor spacing. Cross-document transitions are enabled only when reduced motion is not requested.
