import { compare, hash } from "bcryptjs";
import type { PasswordHasher } from "../app/ports";

const BCRYPT_COST = 10;

export const bcryptPasswordHasher: PasswordHasher = {
  hash: (plainPassword) => hash(plainPassword, BCRYPT_COST),
  verify: (plainPassword, passwordHash) => compare(plainPassword, passwordHash),
};
