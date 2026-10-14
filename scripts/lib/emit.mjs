// Shared output step for every machine's build.mjs.
// A figure is written once per language as a fragment the Astro page inlines
// (dist-figures/<slug>.<lang>.json) and, for the line check, as standalone
// dark and light pages (dist-figures/<slug>[-light].html, English).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const OUT = join(ROOT, "dist-figures");
export const LANGS = ["en", "tr"];

export function readMeta(here) {
  return JSON.parse(readFileSync(join(here, "meta.json"), "utf8"));
}

// Pick one language from a { en, tr } value; anything else passes through.
export function pick(value, lang) {
  if (value && typeof value === "object" && !Array.isArray(value) && ("en" in value || "tr" in value)) return value[lang] ?? value.en;
  return value;
}

/**
 * @param {object} o
 * @param {string} o.slug
 * @param {(lang: string) => { body: string, css: string, script: string }} o.render
 * @param {(o: { title: string, theme: string, body: string, script: string, width: number }) => string} o.pageHtml kit pageHtml
 * @param {string} o.title
 * @param {number} [o.width]
 */
export function emitFigure({ slug, render, pageHtml, title, width = 1040 }) {
  mkdirSync(OUT, { recursive: true });
  const sizes = [];
  for (const lang of LANGS) {
    const { body, css, script } = render(lang);
    const fragment = { slug, lang, body, css, script };
    const text = JSON.stringify(fragment);
    writeFileSync(join(OUT, `${slug}.${lang}.json`), text);
    sizes.push(`${lang} ${(text.length / 1024).toFixed(0)} KB`);
    if (lang === "en") {
      for (const theme of ["dark", "light"]) {
        const page = pageHtml({ title, theme, body: `<style>${css}</style>${body}`, script, width });
        writeFileSync(join(OUT, `${slug}${theme === "light" ? "-light" : ""}.html`), page);
      }
    }
  }
  console.log(`wrote ${slug} · ${sizes.join(" · ")}`);
}
