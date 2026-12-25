import { readdir, readFile, stat } from "node:fs/promises";
import { extname, join } from "node:path";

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
await walk(root);
const cssFiles = [
  ["cinematic-system.css", ["--jc-cinema-bg", "--jc-cinema-violet", "--jc-cinema-cyan", "prefers-reduced-motion", ":focus-visible"]],
  ["cinematic-experience.css", [".hero", ".player-box", ".profiles-grid", "@media (max-width: 700px)"]],
  ["cinematic-search.css", ["#search-panel", "#search-input", "#search-tabs", ".filters-row", "@media (max-width: 700px)"]]
];

for (const [name, tokens] of cssFiles) {
  let content = "";
  try {
    await stat(join(root, name));
    content = await readFile(join(root, name), "utf8");
  } catch {
    failures.push(name + ": stylesheet is missing");
  }
  for (const token of tokens) {
    if (!content.includes(token)) failures.push(name + ": required rule missing: " + token);
  }
}

for (const file of htmlFiles) {
  const html = await readFile(file, "utf8");
  const relative = file.slice(root.length + 1).replaceAll("\\", "/");
  for (const name of cssFiles.map(([name]) => name)) {
    if (!html.includes(name)) failures.push(relative + ": " + name + " is not linked");
  }
  if (!/<meta\s+name=["']description["']\s+content=["'][^"']+["']/i.test(html)) {
    failures.push(relative + ": page description metadata is missing");
  }
}

if (failures.length) {
  console.error("Cinematic system checks failed:");
  for (const failure of failures) console.error("- " + failure);
  process.exitCode = 1;
} else {
  console.log("Cinematic system checks passed (" + htmlFiles.length + " HTML pages use all shared styles and metadata).");
}
