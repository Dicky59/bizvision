import { defineConfig } from "vitest/config";

const r = (p: string) => new URL(p, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

export default defineConfig({
  resolve: {
    alias: [
      { find: /^@fixtures\//, replacement: r("./docs/a6-contract/fixtures/") },
      { find: /^@\//, replacement: r("./src/") },
    ],
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}", "test/**/*.test.{ts,tsx}"],
    restoreMocks: true,
  },
});
