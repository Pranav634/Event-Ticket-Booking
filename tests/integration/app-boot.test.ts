import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

// Vitest's module interop hides ESM import errors (e.g. named imports from a CommonJS
// package) that crash the app under plain Node, so load it in a real Node process.
describe("app module", () => {
  it("loads the app under plain Node ESM, outside Vitest", () => {
    const result = spawnSync(
      process.execPath,
      ["--import", "tsx", "--input-type=module", "-e", "await import('./src/http/app.ts')"],
      { encoding: "utf8", env: process.env },
    );

    expect(result.stderr).toBe("");
    expect(result.status).toBe(0);
  }, 30_000);
});
