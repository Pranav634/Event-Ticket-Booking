import express, { type Express } from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { errorHandler } from "../../src/http/error-handler";
import { requireAdmin } from "../../src/http/middleware/require-admin";
import { makeRequireAuth } from "../../src/http/middleware/require-auth";
import { jwtTokenIssuer, jwtTokenVerifier } from "../../src/infra/tokens";

function appWithAdminRoute(): Express {
  const app = express();
  app.get("/admin-only", makeRequireAuth(jwtTokenVerifier), requireAdmin, (_req, res) => {
    res.status(200).json({ reached: true });
  });
  app.use(errorHandler);
  return app;
}

describe("requireAdmin", () => {
  it("rejects a non-admin from an admin-only route", async () => {
    const app = appWithAdminRoute();
    const userToken = jwtTokenIssuer.issue({ id: "user-1", email: "asha@example.com", role: "USER" });
    const adminToken = jwtTokenIssuer.issue({ id: "admin-1", email: "ravi@example.com", role: "ADMIN" });

    const asUser = await request(app).get("/admin-only").set("Authorization", `Bearer ${userToken}`);
    const asAdmin = await request(app).get("/admin-only").set("Authorization", `Bearer ${adminToken}`);

    expect(asUser.status).toBe(403);
    expect(asUser.body.error.code).toBe("FORBIDDEN");
    expect(asAdmin.status).toBe(200);
  });
});
