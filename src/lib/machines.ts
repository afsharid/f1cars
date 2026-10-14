import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Lang } from "./i18n";

type Text = { en: string; tr: string };
export interface Machine {
  slug: string;
  kind: "car" | "engine";
  year: number;
  order: number;
  parent?: string;
  children?: string[];
  title: Text;
  summary: Text;
  specs: { label: Text; value: Text }[];
}

export interface Fragment {
  slug: string;
  lang: Lang;
  body: string;
  css: string;
  script: string;
}

const ROOT = process.cwd();
const MACHINES = join(ROOT, "machines");
const FIGURES = join(ROOT, "dist-figures");

export function machines(): Machine[] {
  return readdirSync(MACHINES, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(MACHINES, entry.name, "meta.json")))
    .map((entry) => JSON.parse(readFileSync(join(MACHINES, entry.name, "meta.json"), "utf8")) as Machine)
    .sort((a, b) => a.order - b.order);
}

export function fragment(slug: string, lang: Lang): Fragment {
  const file = join(FIGURES, `${slug}.${lang}.json`);
  if (!existsSync(file)) throw new Error(`missing figure ${file}: run npm run figures first`);
  return JSON.parse(readFileSync(file, "utf8")) as Fragment;
}

// A script body safe to put inside <script>.
export const scriptSafe = (source: string) => source.replace(/<\/(script)/gi, "<\\/$1");
