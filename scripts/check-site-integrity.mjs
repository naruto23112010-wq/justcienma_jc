import { readdir, readFile, stat } from "node:fs/promises";
import { dirname, extname, join, resolve, sep } from "node:path";

const root = process.cwd();
const ignored = new Set([".git", "node_modules", ".vercel"]);
const htmlFiles = [];

async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!ignored.has(entry.name)) await walk(join(directory, entry.name));
    } else if (extname(entry.name).toLowerCase() === ".html") {
      htmlFiles.push(join(directory, entry.name));
    }
  }
}

const failures = [];
const warnings = [];
await walk(root);

for (const file of htmlFiles) {
  const html = await readFile(file, "utf8");
  const relative = file.slice(root.length + 1).split(sep).join("/");
  if (!/^\s*<!doctype html>/i.test(html)) failures.push(relative + ": missing HTML5 doctype");
  if (!/<html\b[^>]*\blang\s*=\s*["'][^"']+["']/i.test(html)) failures.push(relative + ": missing html lang attribute");
  if (!/<html\b[^>]*\bdir\s*=\s*["'](?:rtl|ltr)["']/i.test(html)) warnings.push(relative + ": html direction is not explicitly set");
  if (!/<meta\b[^>]*name\s*=\s*["']viewport["']/i.test(html)) failures.push(relative + ": missing viewport meta");
  if (!/<title>\s*[^<]+\s*<\/title>/i.test(html)) failures.push(relative + ": missing page title");

  const tags = html.matchAll(/<(?:script|link)\b[^>]*>/gi);
  for (const match of tags) {
    const tag = match[0];
    const isScript = /^<script\b/i.test(tag);
    const attr = isScript ? "src" : "href";
    const valueMatch = isScript
      ? tag.match(/\\bsrc\\s*=\\s*(?:"([^"]*)"|'([^']*)')/i)
      : tag.match(/\\bhref\\s*=\\s*(?:"([^"]*)"|'([^']*)')/i);
    const value = valueMatch?.[1] ?? valueMatch?.[2];
    if (!value || value.includes("${")) continue;
    if (/^(?:https?:)?\/\//i.test(value) || /^(?:data:|blob:|javascript:|#)/i.test(value)) {
      if (isScript && /^http:/i.test(value)) failures.push(relative + ": insecure external script URL " + value);
      continue;
    }
    const pathname = value.split(/[?#]/, 1)[0];
    if (!pathname) continue;
    const target = pathname.startsWith("/")
      ? resolve(root, "." + pathname)
      : resolve(dirname(file), pathname);
    try {
      const info = await stat(target);
      if (!info.isFile()) failures.push(relative + ": local asset is not a file: " + value);
    } catch {
      failures.push(relative + ": missing local " + (isScript ? "script" : "link") + " target " + value);
    }
  }
}

for (const warning of warnings) console.warn("WARN " + warning);
if (failures.length) {
  console.error("Site integrity checks failed:");
  for (const failure of failures) console.error("- " + failure);
  process.exitCode = 1;
} else {
  console.log("Site integrity checks passed (" + htmlFiles.length + " HTML pages checked).");
}
