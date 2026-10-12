import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { findViolations, isExempt } from "./lib/design-rules.mjs";

// Each entry: { "file": "src/...", "rule": "arbitrary-radius", "reason": "why" }
const allow = JSON.parse(
  await readFile(new URL("./check-design.allow.json", import.meta.url), "utf8"),
);

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (/\.(ts|tsx)$/.test(entry.name)) yield full;
  }
}

const found = [];
for await (const file of walk("src")) {
  const rel = file.replaceAll("\\", "/");
  if (isExempt(rel)) continue;
  const source = await readFile(file, "utf8");
  for (const v of findViolations(source, rel)) {
    const allowed = allow.some((a) => a.file === rel && a.rule === v.rule);
    if (!allowed) found.push(v);
  }
}

if (found.length) {
  for (const v of found) console.error(`${v.file}:${v.line}  ${v.rule}  ${v.text}`);
  console.error(`\n${found.length} design violation(s). See DESIGN.md.`);
  process.exit(1);
}
console.log("check:design ok");
