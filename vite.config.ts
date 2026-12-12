import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// Bundles the extension from src/ into dist/, one bundle per entry point:
// the popup and options pages, the background service worker and the
// content script. public/manifest.json is copied into dist/ as is and
// refers to the bundled file names set below.
export default defineConfig({
  root: fromRoot("./src"),
  publicDir: fromRoot("./public"),
  build: {
    outDir: fromRoot("./dist"),
    emptyOutDir: true,
    target: "chrome114",
    modulePreload: false,
    rollupOptions: {
      input: {
        popup: fromRoot("./src/popup/index.html"),
        options: fromRoot("./src/options/index.html"),
        background: fromRoot("./src/background/service-worker.ts"),
        content: fromRoot("./src/content/content-script.ts"),
      },
      output: {
        entryFileNames: "[name].js",
        chunkFileNames: "chunks/[name].js",
        assetFileNames: "assets/[name][extname]",
      },
    },
  },
});
