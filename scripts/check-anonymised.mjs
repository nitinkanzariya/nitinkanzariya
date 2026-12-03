// Fails if confidential names from NDA work leak into the site's source.
// Run: npm run check:anon
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const ROOTS = ["src", "public", "README.md"];
const EXTS = new Set([".ts", ".tsx", ".js", ".mjs", ".json", ".md", ".css", ".txt", ".svg", ".html"]);
const FORBIDDEN = [
  /myunify/i,
  /prime\s?apps/i,
  /primeapps/i,
  /\blas[-_ ]?ce\b/i,
  /\blac[_ ]crm\b/i,
  /crimshield/i,
  /quesee/i,
  /aircall/i,
  /documenso/i,
  /vristo/i,
  /\bspawn (portal|platform)\b/i,
  /bigbluebutton|\bBBB\b/,
];

const files = [];
const walk = (p) => {
  const s = statSync(p);
  if (s.isDirectory()) readdirSync(p).forEach((f) => walk(join(p, f)));
  else if (EXTS.has(extname(p)) || p.endsWith(".md")) files.push(p);
};
ROOTS.forEach((r) => {
  try {
    walk(r);
  } catch {
    /* missing root */
  }
});

let hits = 0;
for (const f of files) {
  const lines = readFileSync(f, "utf8").split("\n");
  lines.forEach((line, i) => {
    for (const re of FORBIDDEN) {
      if (re.test(line)) {
        hits++;
        console.error(`${f}:${i + 1}  matches ${re}  →  ${line.trim().slice(0, 120)}`);
      }
    }
  });
}
if (hits) {
  console.error(`\n✗ ${hits} confidential term(s) found.`);
  process.exit(1);
}
console.log(`✓ anonymisation check passed (${files.length} files scanned)`);
