import { prisma } from "../../src/infra/prisma";

export async function truncateAll(): Promise<void> {
  await prisma.$executeRawUnsafe('TRUNCATE TABLE "Booking", "Event", "User" CASCADE');
}
