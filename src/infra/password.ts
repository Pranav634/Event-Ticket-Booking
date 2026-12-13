import { compare, hash } from "bcryptjs";
import type { PasswordHasher } from "../app/ports";

const BCRYPT_COST = 10;

// A cost-10 hash of discarded random bytes: comparing against it when there is no
// user costs the same bcrypt work as a real check, and can never succeed.
const NO_USER_HASH = "$2b$10$ls.7GrzrjAlcsddgCXakj.JE.PIqOIZjVxsFGdZ.1DYLd7Dq5n/52";

export const bcryptPasswordHasher: PasswordHasher = {
  hash: (plainPassword) => hash(plainPassword, BCRYPT_COST),
  verify: async (plainPassword, passwordHash) => {
    const matches = await compare(plainPassword, passwordHash ?? NO_USER_HASH);
    return passwordHash !== null && matches;
  },
};
