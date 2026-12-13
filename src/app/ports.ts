export type Role = "USER" | "ADMIN";

export interface NewUser {
  readonly email: string;
  readonly passwordHash: string;
}

// Deliberately has no passwordHash: the hash never leaves the infrastructure layer.
export interface RegisteredUser {
  readonly id: string;
  readonly email: string;
  readonly role: Role;
}

export interface UserRepository {
  create(user: NewUser): Promise<RegisteredUser>;
  findByEmail(email: string): Promise<RegisteredUser>;
}

export interface PasswordHasher {
  hash(plainPassword: string): Promise<string>;
}

export interface TokenIssuer {
  issue(user: RegisteredUser): string;
}
