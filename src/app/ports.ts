import type { Category } from "../domain/event";

export type Role = "USER" | "ADMIN";

export interface NewUser {
  readonly email: string;
  readonly passwordHash: string;
}

// Deliberately has no passwordHash: this is the shape that may reach a response.
export interface RegisteredUser {
  readonly id: string;
  readonly email: string;
  readonly role: Role;
}

// Only LogIn ever sees this; it never crosses into src/http/.
export interface UserCredentials extends RegisteredUser {
  readonly passwordHash: string;
}

export interface UserRepository {
  create(user: NewUser): Promise<RegisteredUser>;
  findCredentialsByEmail(email: string): Promise<UserCredentials | null>;
}

export interface PasswordHasher {
  hash(plainPassword: string): Promise<string>;
  // A null hash still costs a full comparison and always fails (see password.ts).
  verify(plainPassword: string, passwordHash: string | null): Promise<boolean>;
}

export interface TokenIssuer {
  issue(user: RegisteredUser): string;
}

export interface AuthenticatedUser {
  readonly userId: string;
  readonly role: Role;
}

export interface TokenVerifier {
  verify(token: string): AuthenticatedUser;
}

export interface NewEvent {
  readonly code: string;
  readonly name: string;
  readonly venue: string;
  readonly category: Category;
  readonly startsAt: Date;
  readonly priceMinor: number;
  readonly seatsAvailable: number;
}

// Not named Event: @types/node declares a global Event that would shadow it silently.
export interface SavedEvent extends NewEvent {
  readonly id: string;
}

// Everything an admin may edit. seatsAvailable is excluded: it only ever changes
// through a guarded UPDATE, or a plain write could undo a concurrent booking.
export type EventDetails = Omit<NewEvent, "seatsAvailable">;

export interface EventSearch {
  readonly name?: string;
  readonly venue?: string;
  readonly category?: Category;
  readonly from?: Date;
  readonly to?: Date;
  readonly minPrice?: number;
  readonly maxPrice?: number;
}

export interface EventRepository {
  create(event: NewEvent): Promise<SavedEvent>;
  update(id: string, details: EventDetails): Promise<SavedEvent>;
  delete(id: string): Promise<void>;
  addSeats(id: string, seats: number): Promise<SavedEvent>;
  listStartingAfter(instant: Date): Promise<SavedEvent[]>;
  search(criteria: EventSearch): Promise<SavedEvent[]>;
}

export interface SavedBooking {
  readonly id: string;
  readonly userId: string;
  readonly eventId: string;
  readonly tickets: number;
  readonly totalMinor: number;
  readonly status: "CONFIRMED" | "CANCELLED";
  readonly bookedAt: Date;
  readonly cancelledAt: Date | null;
}

export interface BookingRepository {
  book(params: {
    userId: string;
    eventId: string;
    tickets: number;
    bookedAt: Date;
    now: Date;
  }): Promise<SavedBooking>;
  listByUser(userId: string): Promise<SavedBooking[]>;
  cancel(params: { bookingId: string; userId: string; cancelledAt: Date; now: Date }): Promise<SavedBooking>;
}

export interface Clock {
  now(): Date;
}
