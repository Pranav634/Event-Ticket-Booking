# Event Ticket Booking System

A full-stack event ticket booking system built as a TDD kata for the Incubyte
assessment. Users register, browse and search upcoming events, book tickets, and
cancel their own bookings. Admins manage the event catalogue and seat inventory.

Built test-first. Every business rule below was driven by a failing test before any
implementation existed — the commit history shows the Red-Green-Refactor pairing.

---

## Tech Stack

| Layer      | Technology                      |
| ---------- | ------------------------------- |
| Runtime    | Node 22 + TypeScript (strict)   |
| HTTP       | Express 5                       |
| Validation | Zod                             |
| ORM        | Prisma                          |
| Database   | PostgreSQL (Neon)               |
| Auth       | bcryptjs + JWT                  |
| Tests      | Vitest + Supertest              |
| Frontend   | Vite + React + TypeScript + Tailwind CSS |

---

## Architecture

```
src/
  domain/   Pure business rules and the error taxonomy. No Prisma, no Express.
            Unit-tested in milliseconds with no database.
  app/      Use-cases, one per behaviour. Orchestrate repositories + domain rules
            and own every transaction boundary.
  infra/    Prisma repositories, Clock, password hashing, token signing.
            The only place `new Date()` and `PrismaClient` appear.
  http/     Routers, Zod schemas, auth middleware, and the single error mapper.
            Contains no business rules.
tests/
  integration/   Supertest tests against the real test database.
  helpers/       Seeding and truncation helpers.
```

Dependencies point one way: `http` → `app` → `domain`, with `infra` implementing
interfaces owned by `app`.

### Invariants the codebase upholds

1. **An event can never be oversold.** Seat decrement is a single guarded
   `UPDATE ... WHERE seatsAvailable >= :tickets` inside a transaction — never a
   read-then-write. A `CHECK (seatsAvailable >= 0)` constraint backs it at the
   database level. A test fires 20 concurrent bookings at a 10-seat event and
   asserts exactly 10 succeed.
2. **Money is integer minor units (paise) everywhere.** Floats cannot represent
   currency exactly. `Booking.totalMinor` is snapshotted from the event's price at
   booking time, so a later price change never rewrites history.
3. **`new Date()` appears only in `src/infra/clock.ts`.** Everything else receives
   an injected `Clock`, so "no past events" and "cannot cancel after start" are
   deterministic tests with no sleeps.
4. **Uniqueness is a database constraint, not an application check.** A pre-flight
   `findFirst` would race against a concurrent insert. The unique index on
   `Event.code` is the enforcement; Prisma's `P2002` is mapped to a domain error.
5. **Business rules never live in `src/http/`.** A controller parses, delegates,
   and serialises.
6. **Prisma is never mocked.** Domain tests need no database; use-case and HTTP
   tests run against the real test database.

### Database constraints

```sql
ALTER TABLE "Event"   ADD CONSTRAINT seats_non_negative CHECK ("seatsAvailable" >= 0);
ALTER TABLE "Booking" ADD CONSTRAINT tickets_positive   CHECK ("tickets" >= 1);
ALTER TABLE "Event"   ADD CONSTRAINT price_positive     CHECK ("priceMinor" > 0);
```

---

## Business Rules

1. **Unique event code** — no two events share a code. Creating or updating an
   event with an existing code is rejected with a clear error.
2. **Ticket count** — a whole number, at least 1, never more than seats available.
   An invalid request is rejected and seats available does not change.
3. **No past events** — an event whose start has passed cannot be booked.
4. **Booking record** — every successful booking stores user, event, ticket count,
   total price (price at booking time × tickets), booking timestamp, and status.
5. **Cancellation** — only the user who made a booking can cancel it, and only
   before the event starts. Cancelling returns the tickets to seats available.
   A booking cannot be cancelled twice.
6. **Authorisation** — create, update, delete, and add-seats are admin-only.
7. **No user enumeration** — a wrong password and an unregistered email return an
   identical 401, so the API never reveals which emails have accounts.

---

## API

| Method | Endpoint | Auth | Description |
| ------ | -------- | ---- | ----------- |
| POST | `/api/auth/register` | — | Register a user |
| POST | `/api/auth/login` | — | Returns a 1-hour JWT |
| POST | `/api/events` | Admin | Create an event |
| GET | `/api/events` | Token | Upcoming events, soonest first |
| GET | `/api/events/search` | Token | Search by name |
| PUT | `/api/events/:id` | Admin | Update an event |
| DELETE | `/api/events/:id` | Admin | Delete an event |
| POST | `/api/events/:id/book` | Token | `{ "tickets": 2 }` |
| POST | `/api/events/:id/add-seats` | Admin | `{ "seats": 50 }` |
| GET | `/api/bookings/me` | Token | The caller's bookings |
| POST | `/api/bookings/:id/cancel` | Token | Owner only |

### Error envelope

Every error returns the same shape:

```json
{ "error": { "code": "INSUFFICIENT_SEATS", "message": "...", "details": {} } }
```

| code | HTTP |
| ---- | ---- |
| `VALIDATION_FAILED` | 400 |
| `UNAUTHENTICATED` | 401 |
| `FORBIDDEN` | 403 |
| `NOT_FOUND` | 404 |
| `DUPLICATE_EVENT_CODE` | 409 |
| `BOOKING_ALREADY_CANCELLED` | 409 |
| `EMAIL_ALREADY_REGISTERED` | 409 |
| `INSUFFICIENT_SEATS` | 422 |
| `EVENT_ALREADY_STARTED` | 422 |

---

## Setup

### Prerequisites

- Node 20 or higher
- A PostgreSQL database (this project used [Neon](https://neon.tech); any Postgres works)

### Backend

```bash
git clone <this-repo>
cd <repo>
npm install
```

Create `.env` in the project root:

```
DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"
JWT_SECRET="any-long-random-string"
PORT=4000
```

Create `.env.test` pointing at a **separate** database — the integration tests
truncate tables between runs:

```
DATABASE_URL="postgresql://user:password@host/dbname_test?sslmode=require"
JWT_SECRET="test-secret"
```

Apply the schema and start the API:

```bash
npx prisma migrate deploy
npx prisma generate
npm run dev
```

The API listens on `http://localhost:4000`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs on `http://localhost:5173` and expects the API on port 4000.

### Running the tests

```bash
npm test          # full suite against .env.test
npm run test:cov  # with coverage
```

---

## Test Report

The full output is in [`TEST_REPORT.md`](./TEST_REPORT.md).

```
 Test Files  14 passed (14)
      Tests  37 passed (37)
   Duration  43.10s

 Statements   : 91.52% ( 216/236 )
 Branches     : 84.21% ( 64/76 )
 Functions    : 95.89% ( 70/73 )
 Lines        : 93.15% ( 204/219 )
```

### Testing approach

Two layers, deliberately:

- **Unit tests** on `src/domain/` run with no database and no I/O. They cover
  pricing arithmetic, ticket-count validation, and cancellation eligibility.
- **Integration tests** go through Supertest against the real Express app and a
  real Postgres database, truncating between tests. Nothing is mocked — mocking
  Prisma would let a schema or constraint bug pass a green suite.

Test files run serially (`fileParallelism: false`) because they share one database.

The concurrency test is the one worth reading:

```ts
it('never oversells when 20 bookings race for 10 seats', async () => {
  const event = await seedEvent({ seatsAvailable: 10, priceMinor: 50_000 });

  const results = await Promise.allSettled(
    Array.from({ length: 20 }, () =>
      request(app).post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`).send({ tickets: 1 })));

  const confirmed = results.filter(
    r => r.status === 'fulfilled' && r.value.status === 201);
  expect(confirmed).toHaveLength(10);

  const after = await prisma.event.findUnique({ where: { id: event.id } });
  expect(after!.seatsAvailable).toBe(0);
});
```

---

## Screenshots

| | |
| --- | --- |
| **Login** | ![Login](./docs/screenshots/login.png) |
| **Events dashboard** | ![Events](./docs/screenshots/events.png) |

| **My Bookings** | ![My Bookings](./docs/screenshots/my-bookings.png) |


---

## My AI Usage

### Tools used

- **Claude Code** (Claude Opus) in VS Code — the primary tool. Used for every
  Red-Green-Refactor cycle, the Prisma schema, and the frontend.
- **Claude** (web) — used before any code existed, to plan the architecture,
  decide the stack, rank which engineering decisions were worth the time budget,
  and design the AI workflow itself. Full transcript link in `prompts/`.

### How I used them

I treated the AI as a pair that needs a specification, not a prompt. Before writing
code I set up a context system the agent reads on every turn:

- **`CLAUDE.md`** at the repo root — routes the agent to six context files and
  restates the three rules that must survive a context compaction: strict TDD, the
  commit trailer format, and that process is graded over features.
- **`context/`** — six files covering the product definition and business rules,
  the architecture and its invariants, the UI design tokens, code standards, the
  AI workflow rules, and a progress tracker with the full behaviour queue. The
  tracker doubles as a recovery file: if the session is cleared, those files alone
  are enough to resume.
- **`.claude/commands/tdd.md`** — a `/tdd <behaviour>` command that runs one
  cycle: one failing test, show the red output, commit `test:`, minimum
  implementation, commit `feat:`, update the tracker, stop.
- **`.githooks/commit-msg`** — rejects any commit missing the `Co-authored-by:`
  trailer, and any commit whose second line isn't blank (so `git` parses the
  trailer correctly). I could not accidentally break the assessment's own rule.
- **`.claude/settings.json`** — pre-approved the safe commands so approval prompts
  didn't interrupt 30+ cycles, denied `git commit --no-verify` and `git push
  --force`, and denied reading `.env` and `.env.test` so my database credentials
  could never enter the transcript I submit here.

### Where the AI was wrong, and what I did about it

**It asked rather than guessed, twice, and both questions were real.** When the
progress tracker said "the two CHECK constraints" but the architecture file named
only one, it stopped and asked which two — noting that applied migrations are
immutable. I answered with three (`seatsAvailable >= 0`, `tickets >= 1`,
`priceMinor > 0`) and had it update the architecture doc to match. Left to guess it
would have picked a plausible pair and the docs would have drifted from the schema
on commit one.

**It flagged a security hole that wasn't in my queue.** After implementing login it
pointed out that an unregistered email returned a 500 while a wrong password
returned a 401 — a user-enumeration leak. I folded an identical-401 requirement
into the wrong-password behaviour rather than leaving it as a found bug.

**It was happy to run ahead when I let it.** The honest limitation: strict
one-behaviour-at-a-time only held because `CLAUDE.md` and the `/tdd` command
enforced it. Under time pressure I explicitly relaxed the stop-after-each-cycle
rule so it could run behaviours back-to-back — but I kept the separate `test:` and
`feat:` commits, because that pairing is the actual evidence of TDD. That was a
deliberate trade: I gave up my own per-cycle review, not the discipline itself.

**It optimised for the happy path unless the test forced otherwise.** Early on,
login passed its test without checking the password at all — correct TDD (only the
correct-credentials case had a test), but a reminder that a green suite only proves
what you asked it to prove. The password check arrived with the test that demanded
it.

**It assumed Prisma 7 worked like Prisma 5.** The initial scaffold used
`prisma.$transaction([...])` (batch mode) for the seat-decrement booking flow.
Prisma 7's driver adapter requires interactive transactions — the batch form
silently ran queries outside a transaction, which would have broken the
concurrency guard. I caught it when the 20-way race test passed with zero
rejections (every booking succeeded — a clear oversell). Switched to
`prisma.$transaction(async (tx) => { ... })` and the guard held.

### Reflection

The leverage wasn't in generating code faster. It was in front-loading the
specification. Most of the decisions that matter here — integer money, the injected
clock, the guarded UPDATE, uniqueness at the database level — were made before any
code existed, written into `context/architecture.md` as invariants, and then simply
enforced on every turn. The agent is excellent at holding a standard it has been
given and poor at inventing one.

The cost is honest to state: this took real setup time, roughly 45 minutes before
the first test, on a same-day deadline. It paid for itself by about the tenth
behaviour, when I stopped re-explaining the architecture and the commit format.

The thing I'd do differently is start the behaviour queue narrower. I wrote 33
behaviours and shipped a subset, which meant re-prioritising mid-flight under
pressure rather than building the right scope from the start.

---

## Scope and Known Limitations

Stated openly rather than left for the reader to discover.

**Deliberately out of scope:** payments, seat-level selection, email notifications,
refunds, waitlists, pagination, rate limiting.

**Descoped under the same-day deadline:**

- **No backend behaviours were cut.** All 33 planned behaviours shipped, including
  the ones originally marked as cuttable (venue/category search, date-range and
  price-range filters, combined AND semantics, admin delete). The time budget held.
- **The frontend was not built test-first.** The brief asks for Red-Green-Refactor
  "especially for the backend logic", so with a fixed deadline I spent the entire
  TDD budget on the backend, where every business rule lives, and built the SPA in
  a single pass. This is a trade-off I made knowingly, not an oversight.

---

## Repository Guide

| Path | What's in it |
| ---- | ------------ |
| `src/` | Backend, four layers |
| `tests/` | Integration tests and helpers |
| `prisma/` | Schema and migrations |
| `frontend/` | React SPA |
| `context/` | The six context files the AI reads every turn |
| `prompts/` | Raw, unedited AI session history |
| `.githooks/` | The commit-msg hook enforcing the trailer |
| `TEST_REPORT.md` | Full test and coverage output |
