import { defineConfig } from "astro/config";
import { site } from "./site.config.mjs";

export default defineConfig({
  site: site.url,
  output: "static",
  trailingSlash: "ignore",
  build: { format: "directory", inlineStylesheets: "auto" },
  // Agent worktrees and tool folders live inside the repo; watching them restarts the dev server mid-request.
  vite: { server: { fs: { allow: ["."] }, watch: { ignored: ["**/.worktrees/**", "**/.claude/**"] } } },
});
