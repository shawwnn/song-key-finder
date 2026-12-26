import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { realpathSync } from "node:fs";

const client = path.resolve("client");

export default defineConfig({
  root: path.join(client, "testing/song-preview"),
  envDir: false,
  envPrefix: [],
  define: { __SONG_PREVIEW__: "true" },
  publicDir: false,
  plugins: [react()],
  resolve: { alias: [
    { find: "@shared", replacement: path.resolve("shared") },
    { find: "@/lib/use-song-leader-options", replacement: path.join(client, "testing/song-preview/leader-options.ts") },
    { find: "@/lib/song-bulletin-actions", replacement: path.join(client, "testing/song-preview/bulletin-actions.ts") },
    { find: "@/lib/supabase", replacement: path.join(client, "testing/song-preview/supabase.ts") },
    { find: "@", replacement: client },
  ] },
  server: {
    host: "127.0.0.1",
    port: 4174,
    strictPort: true,
    fs: { allow: [client, path.resolve("shared"), realpathSync("node_modules")] },
  },
});
