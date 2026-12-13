# Event Ticket Booking System

## Overview

A full-stack event ticket booking system built as a TDD kata for the Incubyte
assessment. Users register, browse and search upcoming events, book tickets, and
cancel their own bookings. Admins manage the event catalogue and seat inventory.
The submission is graded primarily on development process — a visible
Red-Green-Refactor commit history, meaningful tests, clean domain modelling, and
transparent AI usage — not on feature breadth.

## Goals

1. Every business rule in "Business Rules" below is covered by at least one
   meaningful test, written before its implementation.
2. The commit history reads as a TDD narrative: paired `test:` / `feat:` commits,
   every one carrying the AI co-author trailer.
3. Concurrency safety is demonstrated, not assumed — a test proves the system
   cannot oversell an event.

## Core User Flow

1. A visitor registers with an email and password, then logs in and receives a JWT.
2. They land on a dashboard of upcoming events, soonest first.
3. They search and filter by name, venue, category, date range, and price range.
4. They pick an event, choose a ticket quantity, and book. Seats decrease by
   exactly that amount.
5. They open "My Bookings", see their bookings with totals and status, and cancel
   one that is still cancellable. The tickets return to the event's inventory.
6. An admin additionally creates, updates, and deletes events, and adds seats.

## Domain Model

**Event** — id, unique event code, name, venue, category
(CONCERT | CONFERENCE | SPORTS | THEATRE), starts-at date and time, ticket price
in integer minor units, seats available.

**Booking** — id, user, event, ticket count, total price (event price at the moment
of booking x tickets), booked-at timestamp, status (CONFIRMED | CANCELLED),
cancelled-at timestamp.

**User** — id, email (unique), password hash, role (USER | ADMIN).

## Business Rules (these are the test cases)

1. **Unique event code** — no two events share a code. Creating or updating an
   event with an existing code is rejected with a clear error.
2. **Ticket count** — a whole number, at least 1, never more than seats available.
   An invalid request is rejected with a clear error and seats available does not change.
3. **No past events** — an event whose start has passed cannot be booked.
4. **Booking record** — every successful booking stores user, event, ticket count,
   total price (price at booking time x tickets), booking timestamp, and status.
5. **Cancellation** — only the user who made a booking can cancel it, and only
   before the event starts. Cancelling sets status to CANCELLED and returns the
   tickets to seats available. A booking cannot be cancelled twice.
6. **Authorisation** — create, update, delete, and add-seats are admin-only.
   Booking, listing own bookings, and cancelling require a valid token.

## API Surface

```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/events                  (admin)
GET    /api/events                  upcoming only, soonest first
GET    /api/events/search           name, venue, category, date range, price range
PUT    /api/events/:id              (admin)
DELETE /api/events/:id              (admin)
POST   /api/events/:id/book         { "tickets": 2 }
POST   /api/events/:id/add-seats    { "seats": 50 }  (admin)
GET    /api/bookings/me
POST   /api/bookings/:id/cancel     (owner only)
```

## Scope

### In Scope
- Every endpoint above, with every business rule tested
- Postgres via Prisma; auth via bcrypt + JWT; validation via Zod
- React SPA covering all user and admin flows
- README with setup instructions, screenshots, and the "My AI Usage" section
- A committed test report and a `prompts/` folder of raw AI history

### Out of Scope (deliberate, state this in the README)
- Payment processing, seat selection by seat number, email notifications
- Refunds, waitlists, pagination, rate limiting, i18n
- TDD on the frontend — the brief asks for Red-Green-Refactor "especially for the
  backend logic", so the TDD budget is spent there. This is a stated trade-off.

## Success Criteria

1. `npm test` is green, and every rule in "Business Rules" maps to a named test.
2. A test proves 20 concurrent single-ticket bookings against a 10-seat event
   produce exactly 10 confirmed bookings and 0 seats remaining.
3. `git log --oneline` shows paired `test:` / `feat:` commits throughout.
4. Every commit contains a `Co-authored-by:` trailer.
5. A fresh clone can be set up and run from the README alone.
