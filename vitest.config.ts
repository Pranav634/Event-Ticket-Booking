import { readFileSync } from "node:fs";
import { parse } from "dotenv";
import { defineConfig } from "vitest/config";

// Tests only ever touch the Neon `test` branch, however vitest is launched.
const testEnv = parse(readFileSync(".env.test"));

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "tests/**/*.test.ts"],
    env: testEnv,
    // Integration tests share one database and truncate it between tests.
    fileParallelism: false,
    passWithNoTests: true,
    // The on-disk module cache twice served stale modules here, failing every
    // suite at load with "Cannot read properties of undefined (reading 'config')".
    fsModuleCache: false,
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: ["src/infra/generated/**", "src/**/*.test.ts"],
    },
  },
});
