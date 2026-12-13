import type { UserRepository } from "../app/ports";
import { prisma } from "./prisma";

export const prismaUserRepository: UserRepository = {
  create: (user) =>
    prisma.user.create({ data: user, select: { id: true, email: true, role: true } }),
};
