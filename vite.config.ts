import { defineConfig } from "vite";

// Relative asset paths so the same build works on Vercel and GitHub Pages.
export default defineConfig({
  base: "./",
  server: { host: "127.0.0.1", port: 5173 },
  preview: { host: "127.0.0.1", port: 4173 },
});
