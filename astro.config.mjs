import { defineConfig } from "astro/config";
import { site } from "./site.config.mjs";

export default defineConfig({
  site: site.url,
  output: "static",
  trailingSlash: "ignore",
  build: { format: "directory", inlineStylesheets: "auto" },
  vite: { server: { fs: { allow: ["."] } } },
});
