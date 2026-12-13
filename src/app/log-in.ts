import type { TokenIssuer, UserRepository } from "./ports";

export interface LogInInput {
  readonly email: string;
  readonly password: string;
}

export type LogIn = (input: LogInInput) => Promise<{ token: string }>;

export function makeLogIn(deps: { users: UserRepository; tokens: TokenIssuer }): LogIn {
  return async ({ email }) => {
    const user = await deps.users.findByEmail(email);
    return { token: deps.tokens.issue(user) };
  };
}
