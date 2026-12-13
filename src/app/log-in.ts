import { Unauthenticated } from "../domain/errors";
import type { PasswordHasher, TokenIssuer, UserRepository } from "./ports";

export interface LogInInput {
  readonly email: string;
  readonly password: string;
}

export type LogIn = (input: LogInInput) => Promise<{ token: string }>;

// One message for both failures, so a caller cannot tell which emails are registered.
const INVALID_CREDENTIALS = "Invalid email or password";

export function makeLogIn(deps: {
  users: UserRepository;
  passwords: PasswordHasher;
  tokens: TokenIssuer;
}): LogIn {
  return async ({ email, password }) => {
    const user = await deps.users.findCredentialsByEmail(email);
    if (!user || !(await deps.passwords.verify(password, user.passwordHash))) {
      throw new Unauthenticated(INVALID_CREDENTIALS);
    }
    return { token: deps.tokens.issue(user) };
  };
}
