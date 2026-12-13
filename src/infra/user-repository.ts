import type { UserRepository } from "../app/ports";
import { EmailAlreadyRegistered } from "../domain/errors";
import { prisma } from "./prisma";
import { isUniqueViolation } from "./prisma-errors";

const publicFields = { id: true, email: true, role: true } as const;

export const prismaUserRepository: UserRepository = {
  create: async (user) => {
    try {
      return await prisma.user.create({
        data: user,
        select: publicFields,
      });
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new EmailAlreadyRegistered();
      }
      throw error;
    }
  },
  findCredentialsByEmail: (email) =>
    prisma.user.findUnique({ where: { email }, select: { ...publicFields, passwordHash: true } }),
};
