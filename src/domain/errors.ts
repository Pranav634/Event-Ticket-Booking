export abstract class AppError extends Error {
  abstract readonly code: string;
  abstract readonly status: number;
}

export class EmailAlreadyRegistered extends AppError {
  readonly code = "EMAIL_ALREADY_REGISTERED";
  readonly status = 409;

  constructor() {
    super("An account with this email already exists");
  }
}
