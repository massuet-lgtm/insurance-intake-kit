import { defineConfig } from "tsup";

export default defineConfig({
  entry: { browser: "src/index.ts" },
  format: ["iife"],
  globalName: "InsuranceIntakeKit",
  minify: true,
  platform: "browser",
  sourcemap: false,
  splitting: false,
  clean: false,
  outDir: "dist",
});
