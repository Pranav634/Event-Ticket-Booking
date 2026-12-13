import type { UserRepository } from "../app/ports";
import { EmailAlreadyRegistered } from "../domain/errors";
import { Prisma } from "./generated/prisma/client";
import { prisma } from "./prisma";

const UNIQUE_CONSTRAINT_VIOLATION = "P2002";
const publicFields = { id: true, email: true, role: true } as const;

export const prismaUserRepository: UserRepository = {
  create: async (user) => {
    try {
      return await prisma.user.create({
        data: user,
        select: publicFields,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === UNIQUE_CONSTRAINT_VIOLATION
      ) {
        throw new EmailAlreadyRegistered();
      }
      throw error;
    }
  },
  findCredentialsByEmail: (email) =>
    prisma.user.findUnique({ where: { email }, select: { ...publicFields, passwordHash: true } }),
};
