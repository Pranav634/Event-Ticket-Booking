import express, { type Express } from "express";
import { sign } from "jsonwebtoken";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { errorHandler } from "../../src/http/error-handler";
import { makeRequireAuth } from "../../src/http/middleware/require-auth";
import { jwtTokenIssuer, jwtTokenVerifier } from "../../src/infra/tokens";

function appWithProtectedRoute(): Express {
  const app = express();
  app.get("/protected", makeRequireAuth(jwtTokenVerifier), (_req, res) => {
    res.status(200).json({ reached: true });
  });
  app.use(errorHandler);
  return app;
}

const user = { id: "user-1", email: "asha@example.com", role: "USER" } as const;

describe("requireAuth", () => {
  it("rejects a protected request with a missing or invalid token", async () => {
    const app = appWithProtectedRoute();
    const secret = process.env.JWT_SECRET!;
    const wrongSecret = sign({ role: user.role }, "not-the-real-secret", { subject: user.id });
    const expired = sign(
      { role: user.role, exp: Math.floor(Date.now() / 1000) - 60 },
      secret,
      { subject: user.id },
    );

    const missing = await request(app).get("/protected");
    const rejected = await Promise.all(
      ["Bearer not-a-jwt", `Bearer ${wrongSecret}`, `Bearer ${expired}`].map((header) =>
        request(app).get("/protected").set("Authorization", header),
      ),
    );
    const valid = await request(app)
      .get("/protected")
      .set("Authorization", `Bearer ${jwtTokenIssuer.issue(user)}`);

    for (const response of [missing, ...rejected]) {
      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe("UNAUTHENTICATED");
    }
    expect(valid.status).toBe(200);
  });
});
