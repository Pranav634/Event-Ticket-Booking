import { jwtTokenIssuer } from "../../src/infra/tokens";

// No API creates an admin, and events do not reference users, so a signed token
// is all an event test needs.
export function bearer(role: "USER" | "ADMIN"): string {
  const token = jwtTokenIssuer.issue({ id: `${role.toLowerCase()}-1`, email: "t@example.com", role });
  return `Bearer ${token}`;
}
