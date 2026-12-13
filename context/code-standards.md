# Code Standards

## General

- Keep modules small and single-purpose. One use-case per file, named for the
  behaviour it performs (`book-tickets.ts`, not `bookingService.ts`).
- Fix root causes. Never add a workaround at a layer boundary to paper over a bug
  in a layer below.
- Name things after the domain: `seatsAvailable`, `totalMinor`, `cancelBooking` —
  not `data`, `handle`, `process`, `manager`, `helper`, `util`.
- No commented-out code, no `TODO` left in a commit, no dead exports.
- Comments explain *why*, never *what*. If a comment restates the code, delete it
  and improve the name instead. The guarded UPDATE and the price snapshot each
  deserve one short "why" comment, because the reason is not obvious from the code.

## TypeScript

- `strict: true`, `noUncheckedIndexedAccess: true`. No `any`, no non-null `!`
  outside tests.
- Validate unknown external input at the system boundary before trusting it, then
  pass typed values inwards. Nothing past `src/http/` handles raw `unknown`.
- Prefer explicit return types on exported functions.
- Use `readonly` on domain value objects; domain objects are never mutated in place.

## Express

- One router per resource, mounted in `src/http/app.ts`.
- A controller does exactly three things: parse with Zod, call one use-case,
  serialise the result. No conditionals on business state.
- All errors reach the client through the single error-handling middleware
  registered last. Controllers never `res.status(...).json({ error: ... })` directly.
- Use `express.json()` with a size limit. No cookies; the token travels in
  `Authorization: Bearer <token>`.

## Prisma

- Transactions via `prisma.$transaction(async (tx) => ...)`, and every query inside
  that block uses `tx`, never the outer client.
- Seat mutation is always `tx.event.updateMany({ where: { id, seatsAvailable: { gte: n } }, ... })`
  and the result's `count === 0` is the failure signal.
- Catch `P2002` in the repository layer and rethrow the matching domain error.
  Prisma error codes never escape `src/infra/`.
- Migrations are checked in. Never use `db push` on a migrated schema.

## Validation

- One Zod schema per request body or query, colocated with its router.
- Ticket and seat counts: `z.number().int().positive()`. Rejecting `2.5` and `0`
  is a business rule with its own test, not an afterthought.
- Prices arrive as integer minor units; the API never accepts a float price.

## Testing

- Unit tests sit beside the code as `*.test.ts` inside `src/domain/`.
- Integration tests live in `tests/integration/` and go through Supertest against
  the real app and the real test database.
- Every test name states a behaviour in plain words:
  `rejects a booking for more tickets than seats available`.
  Never `test booking`, never `should work`.
- Arrange-Act-Assert, with a blank line between the three parts.
- One behaviour per test, one logical assertion group per test.
- Shared setup goes in `tests/helpers/` (`seedEvent`, `registerUser`, `truncateAll`).
- Never mock Prisma. Never assert on an error message string — assert on the
  `code` and the HTTP status.
- No snapshot tests, no tests for getters, no tests written only to raise coverage.
- Every rule test asserts the side effect too: a rejected booking must also assert
  that `seatsAvailable` is unchanged.

## Frontend

- Function components, hooks only. No class components.
- One `src/lib/api.ts` fetch wrapper owning the base URL, the JWT header, and
  error unwrapping. No component calls `fetch` directly.
- Auth state in one `AuthContext`; the token is read from `localStorage` on boot.
- Styling uses only the tokens in `ui-context.md`. No hardcoded hex values.
- Every async view handles three states explicitly: loading, empty, error.
- Disable, never hide, an unavailable action — and say why next to it.

## File Organization

- `src/domain/` — rules, value objects, `errors.ts`
- `src/app/` — one file per use-case, plus `ports.ts` for repository interfaces
- `src/infra/` — `prisma.ts`, repositories, `clock.ts`, `password.ts`, `tokens.ts`
- `src/http/` — `app.ts`, `routes/`, `schemas/`, `middleware/`, `error-mapper.ts`
- `tests/integration/`, `tests/helpers/`
- `frontend/src/` — `pages/`, `components/`, `lib/`, `context/`
