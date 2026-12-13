# Architecture Context

## Stack

| Layer      | Technology                        | Role |
| ---------- | --------------------------------- | ---- |
| Runtime    | Node 22 + TypeScript (strict)     | Backend runtime |
| HTTP       | Express 5                         | Routing, middleware |
| Validation | Zod                               | Parse and validate every request at the edge |
| ORM        | Prisma                            | Queries, migrations, transactions |
| Database   | PostgreSQL (Neon)                 | Persistence; `main` branch for dev, `test` branch for tests |
| Auth       | bcryptjs + jsonwebtoken           | Password hashing, stateless JWT |
| Tests      | Vitest + Supertest                | Unit tests on domain, integration tests on HTTP |
| Frontend   | Vite + React + TypeScript         | SPA |
| Styling    | Tailwind CSS v4                   | Tokens defined in `ui-context.md` |

## System Boundaries

- `src/domain/` — Pure business rules and value objects. Owns ticket-count
  validation, price arithmetic, cancellation eligibility, and the error taxonomy.
  Imports nothing from Prisma, Express, or `infra/`. Its tests run in milliseconds
  with no database.
- `src/app/` — Use-cases, one per endpoint behaviour (`BookTickets`,
  `CancelBooking`, `CreateEvent`, `SearchEvents`...). Orchestrates repositories
  plus domain rules and owns every transaction boundary. Depends on interfaces,
  not on Prisma directly.
- `src/infra/` — Prisma repositories implementing the interfaces `app/` declares,
  plus `clock.ts`, `password.ts`, `tokens.ts`. The only place `new Date()` and
  `PrismaClient` appear.
- `src/http/` — Express app, routers, Zod request schemas, `requireAuth` and
  `requireAdmin` middleware, and the single error mapper. Contains no business rules.
- `tests/integration/` — Supertest tests against the real test database.
- `prisma/` — Schema and migrations.
- `frontend/` — Vite React SPA. Talks to the API only over HTTP.

Dependency direction is one-way: `http` → `app` → `domain`, with `infra`
implementing interfaces owned by `app`. Nothing points back inwards.

## Storage Model

- **PostgreSQL** holds everything: users, events, bookings. There is no cache, no
  blob storage, and no in-memory state — the brief requires a real database.
- `seatsAvailable` lives on `Event` as the single authoritative seat count. It is
  only ever mutated by a guarded UPDATE, never computed from booking rows at read time.
- Money is stored as `priceMinor` and `totalMinor`, integer paise. No floats, no
  decimals, anywhere.
- `Booking.totalMinor` is a snapshot of `Event.priceMinor * tickets` taken at
  booking time, so later price changes never rewrite history.

## Auth and Access Model

- Registration hashes the password with bcrypt (cost 10) and never returns it.
- Login returns a signed JWT carrying `{ sub: userId, role }`, 1-hour expiry.
- `requireAuth` rejects a missing, malformed, or expired token with 401.
- `requireAdmin` runs after `requireAuth` and rejects a non-admin with 403.
- Booking ownership is checked in the use-case, not in middleware: cancelling a
  booking you do not own is 403, not 404.

## Invariants — the codebase must never violate these

1. **Seats can never go negative, and an event can never be oversold.** Seat
   decrement is a single guarded `UPDATE ... WHERE seatsAvailable >= :tickets`
   inside a transaction. Never read-then-write. The init migration backs this, and
   the rules next to it, with three CHECK constraints at the database level:
   `Event.seatsAvailable >= 0` (no oversell), `Booking.tickets >= 1` (business
   rule 2, ticket count) and `Event.priceMinor > 0` (behaviour 11, positive price).
2. **Money is integer minor units everywhere.** A float in a price path is a bug.
3. **`new Date()` appears only in `src/infra/clock.ts`.** Everything else receives
   an injected `Clock`, so every time-dependent rule is deterministically testable
   and no test sleeps.
4. **Uniqueness is a database constraint, not an application check.** The unique
   index on `Event.code` is the enforcement; the Prisma `P2002` error is mapped to
   a `DuplicateEventCode` domain error. A pre-flight `findFirst` would race.
5. **Business rules never live in `src/http/`.** A controller parses, delegates,
   and serialises. Nothing else.
6. **`src/domain/` has no infrastructure imports.** If a domain file needs Prisma,
   the logic is in the wrong layer.
7. **One error taxonomy, one mapper.** Use-cases throw typed `AppError` subclasses
   carrying `code` and `status`; a single Express error handler renders
   `{ error: { code, message, details? } }`. Controllers never hand-build an error response.
8. **Prisma is never mocked.** Domain tests need no database; use-case and HTTP
   tests run against the real test database and truncate between tests.

## Error Taxonomy

| Error | code | HTTP |
| ----- | ---- | ---- |
| `ValidationFailed` | `VALIDATION_FAILED` | 400 |
| `Unauthenticated` | `UNAUTHENTICATED` | 401 |
| `Forbidden` | `FORBIDDEN` | 403 |
| `EventNotFound` / `BookingNotFound` | `NOT_FOUND` | 404 |
| `DuplicateEventCode` | `DUPLICATE_EVENT_CODE` | 409 |
| `BookingAlreadyCancelled` | `BOOKING_ALREADY_CANCELLED` | 409 |
| `EmailAlreadyRegistered` | `EMAIL_ALREADY_REGISTERED` | 409 |
| `InsufficientSeats` | `INSUFFICIENT_SEATS` | 422 |
| `EventAlreadyStarted` | `EVENT_ALREADY_STARTED` | 422 |
