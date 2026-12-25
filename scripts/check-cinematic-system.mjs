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
const cssPath = join(root, "cinematic-system.css");
const experienceCssPath = join(root, "cinematic-experience.css");
const searchCssPath = join(root, "cinematic-search.css");
let searchCss = "";
let experienceCss = "";
let css = "";
try {
  await stat(cssPath);
  css = await readFile(cssPath, "utf8");
} catch {
  failures.push("cinematic-system.css: shared stylesheet is missing");
}

try {
  experienceCss = await readFile(experienceCssPath, "utf8");
} catch {
  failures.push("cinematic-experience.css: phase 2 stylesheet is missing");
}

try {\n  searchCss = await readFile(searchCssPath, "utf8");\n} catch {\n  failures.push("cinematic-search.css: search stylesheet is missing");\n}\n\nfor (const file of htmlFiles) {
  const html = await readFile(file, "utf8");
  const relative = file.slice(root.length + 1).replaceAll("\\", "/");
  if (!/href=["'](?:\.\/)?cinematic-system\.css(?:\?[^"']*)?["']/i.test(html)) {
    failures.push(relative + ": shared cinematic stylesheet is not linked");
  }
  if (!/<meta\s+name=["']description["']\s+content=["'][^"']+["']/i.test(html)) {
    failures.push(relative + ": page description metadata is missing");
  }
}

for (const token of ["--jc-cinema-bg", "--jc-cinema-violet", "--jc-cinema-cyan", "prefers-reduced-motion", ":focus-visible"]) {
  if (!css.includes(token)) failures.push("cinematic-system.css: required design-system rule missing: " + token);
}

for (const token of [".hero", ".player-box", ".profiles-grid", "@media (max-width: 700px)"]) {
  if (!experienceCss.includes(token)) failures.push("cinematic-experience.css: required refinement missing: " + token);
}

for (const token of ["#search-panel", "#search-input", "#search-tabs", ".filters-row", "@media (max-width: 700px)"]) {\n  if (!searchCss.includes(token)) failures.push("cinematic-search.css: required search refinement missing: " + token);\n}\n\nif (failures.length) {
  console.error("Cinematic system checks failed:");
  for (const failure of failures) console.error("- " + failure);
  process.exitCode = 1;
} else {
  console.log("Cinematic system checks passed (" + htmlFiles.length + " HTML pages use shared styles and metadata).");
}
