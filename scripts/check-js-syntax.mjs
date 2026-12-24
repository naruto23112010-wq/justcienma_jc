import { readdir, readFile } from "node:fs/promises";
import { join, extname, relative } from "node:path";
import vm from "node:vm";

const root = process.cwd();
const ignored = new Set([".git", "node_modules", ".vercel"]);
const htmlFiles = [];
const jsFiles = [];

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!ignored.has(entry.name)) await walk(join(dir, entry.name));
      continue;
    }
    const path = join(dir, entry.name);
    if (extname(entry.name) === ".html") htmlFiles.push(path);
    else if (extname(entry.name) === ".js") jsFiles.push(path);
  }
}

await walk(root);
let checked = 0;
const failures = [];

for (const path of jsFiles) {
  const source = await readFile(path, "utf8");
  try {
    new vm.Script(source, { filename: relative(root, path) });
    checked++;
  } catch (error) {
    failures.push(relative(root, path) + ": " + error.message);
  }
}

for (const path of htmlFiles) {
  const html = await readFile(path, "utf8");
  const tags = html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi);
  let index = 0;
  for (const match of tags) {
    const attrs = match[1] || "";
    if (/\bsrc\s*=/.test(attrs) || /\btype\s*=\s*["'](?:application\/(?:json|ld\+json)|importmap)["']/i.test(attrs)) continue;
    const source = match[2].trim();
    if (!source) continue;
    index++;
    try {
      new vm.Script(source, { filename: relative(root, path) + "#inline-script-" + index });
      checked++;
    } catch (error) {
      failures.push(relative(root, path) + "#inline-script-" + index + ": " + error.message);
    }
  }
}

if (failures.length) {
  console.error("JavaScript syntax checks failed:");
  for (const failure of failures) console.error("- " + failure);
  process.exitCode = 1;
} else {
  console.log("JavaScript syntax checks passed (" + checked + " scripts across " + jsFiles.length + " .js files and " + htmlFiles.length + " HTML files).");
}
