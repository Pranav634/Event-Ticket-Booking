# Fire this at Claude Code at 21:15. One shot. Do not iterate.

```
Backend is done. Build the frontend now in ONE pass. Do NOT use TDD for this —
context/project-overview.md declares that out of scope deliberately.

Read context/ui-context.md first and use its design tokens exactly: the 12 CSS
custom properties, Inter + JetBrains Mono, the radius scale, the three-state rule
(loading / empty / error) on every async view.

Create the app with:
  npm create vite@latest frontend -- --template react-ts
  cd frontend && npm i && npm i -D tailwindcss @tailwindcss/vite && npm i react-router-dom lucide-react

Build exactly this, nothing more:

1. src/lib/api.ts — one fetch wrapper owning VITE_API_URL (default
   http://localhost:4000), the Authorization: Bearer header read from
   localStorage, and unwrapping the { error: { code, message } } envelope into a
   thrown Error carrying code and message. No component calls fetch directly.

2. src/context/AuthContext.tsx — token + user {id, email, role} in state, hydrated
   from localStorage on boot. login(), register(), logout().

3. src/components/ — Button (primary/secondary/danger/ghost, loading, disabled),
   Input, Label, FieldError, Card, Badge, Modal (Escape + backdrop close),
   Spinner, EmptyState, ErrorBanner, QuantityStepper. Tokens only, no hex values.

4. Pages, wired with react-router-dom:
   /login and /register — forms, inline field errors, redirect to / on success
   / — events dashboard. Top bar with product name, nav, logout. A search input
       that calls GET /api/events/search?name=. Grid of event cards: category
       badge, name, venue, formatted date, footer row with price left and Book
       right. Book is disabled with a reason beside it when seats are 0
       ("Sold out") or the event has started ("Already started").
   Book modal — QuantityStepper capped at seatsAvailable, shows running total,
       POSTs /api/events/:id/book, shows the API error message on failure.
   /bookings — table of the user's bookings: event, tickets, total, booked date,
       status badge. Cancel button with a confirm Modal, hidden for CANCELLED and
       for events that have started.
   /admin — visible only when user.role === 'ADMIN'. Create-event form, an event
       list with Edit / Delete, and an Add seats control.

Formatting: prices are integer paise — divide by 100 at the render boundary only
and show as ₹1,250. Dates render as "Sat, 14 Mar 2026 · 7:30 PM".

Create frontend/.env with VITE_API_URL=http://localhost:4000

Then run `npm run build` to prove it compiles, and commit everything as
`feat: add React SPA for events, bookings and admin` with a body noting this was
built in a single pass rather than test-first, and the Co-authored-by trailer.

Do not refactor the backend. Do not add libraries beyond those listed. If
something doesn't compile, fix it; do not redesign.
```
