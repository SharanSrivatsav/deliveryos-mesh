// Copies shared/ into each site's shared/ folder, with a header naming the source and its hash.
// Usage: node tools/sync-shared.mjs [--check] [site-folder-name ...]
// Default sites: every folder under sites/ that has an agent-manifest.json.
// --check changes nothing. It exits 1 when any copy is missing, stale or edited (decision D-13).
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SHARED = join(ROOT, "shared");
const SITES = join(ROOT, "sites");
const check = process.argv.includes("--check");
const named = process.argv.slice(2).filter((a) => !a.startsWith("--"));

/** All files under a folder, as paths relative to it. @param {string} dir @returns {string[]} */
function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full).map((p) => join(name, p)));
    else out.push(name);
  }
  return out;
}

/** @param {Buffer} bytes */
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");

/** The header line for one file. @param {string} rel @param {string} hash @param {string} ext */
function header(rel, hash, ext) {
  const text = `copied from shared/${rel.replaceAll("\\", "/")} sha256:${hash} by tools/sync-shared.mjs. Do not edit; edit the source.`;
  return ext === ".css" ? `/* ${text} */` : `// ${text}`;
}

const sites = (named.length ? named : readdirSync(SITES)).filter((s) => existsSync(join(SITES, s, "agent-manifest.json")));
const files = walk(SHARED).filter((f) => /\.(js|css|mjs)$/.test(f));
let problems = 0;
for (const site of sites) {
  for (const rel of files) {
    const source = readFileSync(join(SHARED, rel));
    const hash = sha(source);
    const ext = rel.slice(rel.lastIndexOf("."));
    const target = join(SITES, site, "shared", rel);
    const wanted = Buffer.concat([Buffer.from(header(rel, hash, ext) + "\n"), source]);
    if (check) {
      const have = existsSync(target) ? readFileSync(target) : null;
      if (!have || !have.equals(wanted)) {
        console.log(`DRIFT ${relative(ROOT, target)}`);
        problems += 1;
      }
    } else {
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, wanted);
    }
  }
}
if (check) {
  if (problems) {
    console.log(`${problems} shared file(s) differ from shared/. Run: node tools/sync-shared.mjs`);
    process.exit(1);
  }
  console.log(`shared/ copies match for ${sites.length} site(s), ${files.length} file(s) each.`);
} else {
  console.log(`copied ${files.length} file(s) into ${sites.length} site(s): ${sites.join(", ")}`);
}
