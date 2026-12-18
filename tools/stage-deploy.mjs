// Builds the folder that is uploaded to Cloudflare Pages (Direct Upload, decision H-2a).
// It takes the COMMITTED files of one site (git archive), so nothing untracked or local
// (.wrangler, scratch files) can be uploaded, then removes the files that are not part of
// the public site (tests, placeholders). It prints the commit, the dirty state and the
// exact file list, so the upload can be traced to one commit.
// Usage: node tools/stage-deploy.mjs --site deliveryos-devops --out <empty or new folder>
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const EXCLUDE = ["tests", ".gitkeep", ".wrangler", "node_modules"];

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

function git(args) {
  const r = spawnSync("git", args, { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`git ${args.join(" ")} failed: ${r.stderr}`);
  return r.stdout.trim();
}

function walk(dir, base = dir, out = []) {
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, base, out);
    else out.push(relative(base, p).split("\\").join("/"));
  }
  return out;
}

const site = arg("site");
const out = arg("out") ? resolve(arg("out")) : null;
if (!site || !/^deliveryos-[a-z]+$/.test(site) || !out) {
  console.error("usage: node tools/stage-deploy.mjs --site deliveryos-<role> --out <folder>");
  process.exit(2);
}
if (existsSync(out) && readdirSync(out).length > 0) {
  console.error(`refusing: ${out} is not empty`);
  process.exit(2);
}

const commit = git(["rev-parse", "HEAD"]);
const siteDirty = git(["status", "--porcelain", "--", `sites/${site}`]) !== "";
mkdirSync(out, { recursive: true });
const tar = join(out, "..", `${site}-stage.tar`);
git(["archive", "--format=tar", "-o", tar, `HEAD:sites/${site}`]);
const x = spawnSync("tar", ["-xf", tar, "-C", out], { encoding: "utf8" });
rmSync(tar, { force: true });
if (x.status !== 0) {
  console.error(`tar failed: ${x.stderr}`);
  process.exit(1);
}
for (const name of EXCLUDE) rmSync(join(out, name), { recursive: true, force: true });

const files = walk(out);
console.log(`site: ${site}`);
console.log(`commit: ${commit}`);
console.log(`site folder has uncommitted changes: ${siteDirty}`);
console.log(`stage folder: ${out}`);
console.log(`excluded from the upload: ${EXCLUDE.join(", ")}`);
console.log(`files staged: ${files.length}`);
for (const f of files) console.log(`  ${f}`);
process.exit(0);
