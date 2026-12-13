import { Unauthenticated } from "../domain/errors";
import type { PasswordHasher, TokenIssuer, UserRepository } from "./ports";

export interface LogInInput {
  readonly email: string;
  readonly password: string;
}

export type LogIn = (input: LogInInput) => Promise<{ token: string }>;

// One message for both failures, and the same bcrypt work for both, so neither the
// response nor its timing tells a caller which emails are registered.
const INVALID_CREDENTIALS = "Invalid email or password";

export function makeLogIn(deps: {
  users: UserRepository;
  passwords: PasswordHasher;
  tokens: TokenIssuer;
}): LogIn {
  return async ({ email, password }) => {
    const user = await deps.users.findCredentialsByEmail(email);
    const passwordMatches = await deps.passwords.verify(password, user?.passwordHash ?? null);
    if (!user || !passwordMatches) {
      throw new Unauthenticated(INVALID_CREDENTIALS);
    }
    return { token: deps.tokens.issue(user) };
  };
}
