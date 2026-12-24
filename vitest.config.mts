import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": `${import.meta.dirname}/src` } },
  test: {
    include: ["tests/**/*.test.ts"],
    env: {
      BETTER_AUTH_SECRET: "only-for-tests-0123456789-abcdefghijkl",
      BETTER_AUTH_URL: "http://localhost:3000",
    },
  },
});
