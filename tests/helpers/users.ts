import { jwtTokenIssuer } from "../../src/infra/tokens";
import { prisma } from "../../src/infra/prisma";
import type { Role } from "../../src/app/ports";

let sequence = 0;

export async function seedUser(role: Role = "USER"): Promise<{ id: string; token: string }> {
  sequence += 1;
  const user = await prisma.user.create({
    data: {
      email: `${role.toLowerCase()}-${sequence}@example.com`,
      passwordHash: "$2a$10$dummyhashnotusedfortesting000000000000000000",
      role,
    },
  });
  const token = jwtTokenIssuer.issue({ id: user.id, email: user.email, role });
  return { id: user.id, token: `Bearer ${token}` };
}
