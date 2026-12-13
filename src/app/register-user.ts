import type { PasswordHasher, RegisteredUser, UserRepository } from "./ports";

export interface RegisterUserInput {
  readonly email: string;
  readonly password: string;
}

export type RegisterUser = (input: RegisterUserInput) => Promise<RegisteredUser>;

export function makeRegisterUser(deps: {
  users: UserRepository;
  passwords: PasswordHasher;
}): RegisterUser {
  return async ({ email, password }) => {
    const passwordHash = await deps.passwords.hash(password);
    return deps.users.create({ email, passwordHash });
  };
}
