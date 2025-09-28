import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    "background/index": "src/background/index.ts",
    "content/watchTracker": "src/content/watchTracker.ts",
    "content/uiInjector": "src/content/uiInjector.ts",
    "content/customShortcuts": "src/content/customShortcuts.ts",
    "content/multiview": "src/content/multiview.ts",
    "popup/main": "src/popup/main.ts",
    "options/main": "src/options/main.ts"
  },
  splitting: false,
  sourcemap: true,
  format: ["esm"],
  target: "es2021",
  outDir: "dist",
  clean: false,
  dts: false,
  minify: false,
  bundle: true,
  treeshake: true,
  noExternal: ["date-fns"]
});
