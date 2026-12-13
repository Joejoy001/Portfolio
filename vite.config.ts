import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { host: "0.0.0.0", port: 5173, strictPort: false, allowedHosts: true },
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        /* Font files keep a stable, un-hashed name so index.html can preload
           the display face without a build step rewriting the hash. Content
           hashing buys nothing here: the files only change on a package
           upgrade, and a stale hash would 404 the preload silently. */
        assetFileNames: (info) =>
          /woff2?$/.test(info.names?.[0] ?? "")
            ? "assets/[name][extname]"
            : "assets/[name]-[hash][extname]",
        manualChunks: {
          react: ["react", "react-dom"],
          supabase: ["@supabase/supabase-js"],
        },
      },
    },
  },
  preview: { host: "0.0.0.0", allowedHosts: true },
});
