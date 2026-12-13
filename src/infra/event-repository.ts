import type { EventRepository } from "../app/ports";
import { DuplicateEventCode } from "../domain/errors";
import { prisma } from "./prisma";
import { isUniqueViolation } from "./prisma-errors";

export const prismaEventRepository: EventRepository = {
  create: async (event) => {
    try {
      return await prisma.event.create({ data: event });
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new DuplicateEventCode();
      }
      throw error;
    }
  },
};
