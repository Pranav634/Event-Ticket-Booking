# UI Context

## Theme

Dark only. No light mode, no theme toggle. The visual language is a focused
ticketing surface: near-black background, two layered surface tones, a single vivid
violet accent reserved for primary actions and prices, and generous vertical
rhythm. Restraint reads as intent — one accent, consistent radii, real spacing.
Do not add gradients on text, glassmorphism, animated backgrounds, or emoji as icons.

## Colors

Defined once as CSS custom properties in `frontend/src/index.css` and exposed to
Tailwind v4 via `@theme`. All components use the tokens. No hardcoded hex values
anywhere in a component.

| Role              | CSS Variable        | Value     |
| ----------------- | ------------------- | --------- |
| Page background   | `--bg-base`         | `#0A0A0B` |
| Card surface      | `--bg-surface`      | `#141417` |
| Raised surface    | `--bg-elevated`     | `#1C1C21` |
| Primary text      | `--text-primary`    | `#F4F4F5` |
| Muted text        | `--text-muted`      | `#8E8E99` |
| Primary accent    | `--accent-primary`  | `#6D5EF8` |
| Accent hover      | `--accent-hover`    | `#8577FF` |
| Default border    | `--border-default`  | `#26262C` |
| Focus ring        | `--ring`            | `#6D5EF8` |
| Error             | `--state-error`     | `#F2555A` |
| Success           | `--state-success`   | `#39C988` |
| Warning           | `--state-warning`   | `#E8A33D` |

Accent is a fill colour with `--text-primary` on top, used for primary buttons,
the active nav item, and ticket prices. Never use accent for body text on the base
background. Status colours appear only in badges and inline messages.

## Typography

| Role      | Font                             | Variable      |
| --------- | -------------------------------- | ------------- |
| UI text   | Inter, then system-ui fallback   | `--font-sans` |
| Numerals  | JetBrains Mono                   | `--font-mono` |

- Prices, seat counts, ticket counts, and dates use `--font-mono` with
  `tabular-nums` so columns align.
- Scale: page title `text-3xl font-semibold tracking-tight`, card title
  `text-lg font-medium`, body `text-sm`, meta `text-xs text-muted`.
- One `font-semibold` per visual block. No all-caps except badges (`text-xs
  uppercase tracking-wide`).

## Border Radius

| Context                | Class          |
| ---------------------- | -------------- |
| Inputs, buttons, badges| `rounded-md`   |
| Cards and panels       | `rounded-xl`   |
| Modals and overlays    | `rounded-2xl`  |

## Spacing and Layout

- Page container: `max-w-6xl mx-auto px-6 py-10`.
- Top bar: fixed height `h-14`, `border-b border-default`, product name left,
  nav + user menu right. "My Bookings" and "Admin" appear only when entitled.
- Event grid: `grid gap-5 sm:grid-cols-2 lg:grid-cols-3`.
- Event card: surface background, `border border-default`, `p-5`, hover raises to
  `--bg-elevated` with a 150ms transition. Order inside the card is category badge,
  name, venue, date-time, then a footer row with price left and the Book button right.
- Search bar: one full-width text input plus a filter row that collapses behind a
  "Filters" disclosure below `sm`. Filters are category select, date-from, date-to,
  price-min, price-max, and a Reset.
- Modal: centred, `max-w-md`, `rounded-2xl`, `bg-elevated`, backdrop
  `bg-black/60`. Closes on Escape and on backdrop click.
- Forms: label above input, `space-y-4`, errors as `text-xs text-error` under the field.
- Tables ("My Bookings"): `border-b border-default` rows, no zebra striping,
  `text-sm`, mono for numbers.

## Component Conventions

Hand-written components, no component library — at this budget a CLI install is
not worth the time. Build exactly these and reuse them:

`Button` (variants: primary, secondary, danger, ghost; props: `loading`, `disabled`)
`Input` `Select` `Label` `FieldError` `Card` `Badge` `Modal` `Spinner`
`EmptyState` `ErrorBanner` `QuantityStepper`

Rules:
- Every interactive element has a visible focus ring: `focus-visible:ring-2
  focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-bg-base`.
- A disabled button is `opacity-50 cursor-not-allowed` and is paired with a short
  reason beside it — "Sold out", "Already started", "Cancelled".
- Every async view renders three states explicitly: loading (Spinner), empty
  (EmptyState with a sentence), error (ErrorBanner with the API's message).
- Destructive actions (Cancel booking, Delete event) use the danger variant and
  confirm in a Modal.
- Dates render as `Sat, 14 Mar 2026 · 7:30 PM`. Prices render as `₹1,250` computed
  from minor units — divide by 100 at the render boundary only.

## Icons

Lucide React, stroke-based only. `h-4 w-4` inline, `h-5 w-5` in buttons. No other
icon set, no emoji in the UI.

## Accessibility

- Every input has a real `<label>` tied by `htmlFor`.
- The modal traps focus and restores it on close.
- Error messages are linked to their field with `aria-describedby`.
- Never signal state by colour alone — pair it with text.
