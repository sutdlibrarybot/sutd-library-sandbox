import { defineConfig } from "vite";

// Project-site path for https://sutdlibrarybot.github.io/sutd-library-ai-showcase/
export default defineConfig({
  base: "/sutd-library-ai-showcase/",
  server: { host: "127.0.0.1", port: 5173 },
  preview: { host: "127.0.0.1", port: 4173 },
});
