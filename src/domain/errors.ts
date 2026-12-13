export abstract class AppError extends Error {
  abstract readonly code: string;
  abstract readonly status: number;
}

export class ValidationFailed extends AppError {
  readonly code = "VALIDATION_FAILED";
  readonly status = 400;

  constructor() {
    super("The request is invalid");
  }
}

export class Unauthenticated extends AppError {
  readonly code = "UNAUTHENTICATED";
  readonly status = 401;

  constructor(message = "Authentication required") {
    super(message);
  }
}

export class Forbidden extends AppError {
  readonly code = "FORBIDDEN";
  readonly status = 403;

  constructor() {
    super("You are not allowed to do this");
  }
}

export class DuplicateEventCode extends AppError {
  readonly code = "DUPLICATE_EVENT_CODE";
  readonly status = 409;

  constructor() {
    super("An event with this code already exists");
  }
}

export class EventNotFound extends AppError {
  readonly code = "EVENT_NOT_FOUND";
  readonly status = 404;

  constructor() {
    super("The event does not exist");
  }
}

export class EmailAlreadyRegistered extends AppError {
  readonly code = "EMAIL_ALREADY_REGISTERED";
  readonly status = 409;

  constructor() {
    super("An account with this email already exists");
  }
}

export class InsufficientSeats extends AppError {
  readonly code = "INSUFFICIENT_SEATS";
  readonly status = 422;

  constructor() {
    super("Not enough seats available");
  }
}

export class EventAlreadyStarted extends AppError {
  readonly code = "EVENT_ALREADY_STARTED";
  readonly status = 422;

  constructor() {
    super("The event has already started");
  }
}

export class BookingNotFound extends AppError {
  readonly code = "NOT_FOUND";
  readonly status = 404;

  constructor() {
    super("The booking does not exist");
  }
}

export class BookingAlreadyCancelled extends AppError {
  readonly code = "BOOKING_ALREADY_CANCELLED";
  readonly status = 409;

  constructor() {
    super("The booking is already cancelled");
  }
}
