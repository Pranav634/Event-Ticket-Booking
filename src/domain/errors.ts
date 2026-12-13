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

export class EmailAlreadyRegistered extends AppError {
  readonly code = "EMAIL_ALREADY_REGISTERED";
  readonly status = 409;

  constructor() {
    super("An account with this email already exists");
  }
}
