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
let css = "";
try {
  await stat(cssPath);
  css = await readFile(cssPath, "utf8");
} catch {
  failures.push("cinematic-system.css: shared stylesheet is missing");
}

for (const file of htmlFiles) {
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

if (failures.length) {
  console.error("Cinematic system checks failed:");
  for (const failure of failures) console.error("- " + failure);
  process.exitCode = 1;
} else {
  console.log("Cinematic system checks passed (" + htmlFiles.length + " HTML pages use shared styles and metadata).");
}
