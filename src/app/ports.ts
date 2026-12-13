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
