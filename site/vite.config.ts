import { defineConfig } from "vitest/config";

export default defineConfig({
  // Relative URLs, so the build works at https://<user>.github.io/<repo>/ or any other path.
  base: "./",
  build: {
    target: "es2022",
    assetsInlineLimit: 0,
    sourcemap: false,
  },
  server: {
    fs: { allow: [".."] },
  },
  test: {
    include: ["src/**/*.test.ts"],
  },
});
