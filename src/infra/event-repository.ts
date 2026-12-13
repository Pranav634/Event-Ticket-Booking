import type { EventRepository } from "../app/ports";
import { prisma } from "./prisma";

export const prismaEventRepository: EventRepository = {
  create: (event) => prisma.event.create({ data: event }),
};
