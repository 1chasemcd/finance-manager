import os from "node:os";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  define: {
    __PACKAGE_ROOT__: JSON.stringify(import.meta.dirname),
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    include: ["tests/**/*.test.ts"],
    setupFiles: ["./tests/setup.ts"],
    testTimeout: 10_000,
    isolate: false,
    maxWorkers: Math.min(5, os.availableParallelism()),
  },
});
