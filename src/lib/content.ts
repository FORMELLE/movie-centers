import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";
import { CONTENT_SECTIONS, ContentSection, ItemMeta } from "./site";

const contentDir = path.join(process.cwd(), "content");

function toIsoDate(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value ?? "").slice(0, 10);
}

function normalize(slug: string, data: Record<string, unknown>): ItemMeta {
  const meta: Record<string, unknown> = { ...data, slug, date: toIsoDate(data.date) };
  meta.title = String(data.title ?? slug);
  // Retire les champs vides pour garder un objet sérialisable
  for (const k of Object.keys(meta)) if (meta[k] === undefined || meta[k] === null) delete meta[k];
  return meta as unknown as ItemMeta;
}

function listFiles(section: ContentSection): string[] {
  const dir = path.join(contentDir, section);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith(".md"));
}

export function getItems(section: ContentSection): ItemMeta[] {
  const items = listFiles(section).map((file) => {
    const slug = file.replace(/\.md$/, "");
    const raw = fs.readFileSync(path.join(contentDir, section, file), "utf8");
    return normalize(slug, matter(raw).data);
  });
  // Plus récent d'abord
  return items.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function getAllMeta(): Record<ContentSection, ItemMeta[]> {
  return Object.fromEntries(CONTENT_SECTIONS.map((s) => [s, getItems(s)])) as Record<
    ContentSection,
    ItemMeta[]
  >;
}

export function getSlugs(section: ContentSection): string[] {
  return listFiles(section).map((f) => f.replace(/\.md$/, ""));
}

export async function getItem(section: ContentSection, slug: string) {
  const raw = fs.readFileSync(path.join(contentDir, section, `${slug}.md`), "utf8");
  const { data, content } = matter(raw);
  const processed = await remark().use(html).process(content);
  return { meta: normalize(slug, data), contentHtml: processed.toString() };
}
