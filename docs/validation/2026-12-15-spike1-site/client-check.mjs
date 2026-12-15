// SPIKE-1 client check: fetches public files with Node's built-in fetch, the same client
// that check_partner.mjs uses (check_partner.mjs line 908 passes the global fetch).
// Usage: node client-check.mjs <base URL>
const base = process.argv[2];
if (!base) { console.log("usage: node client-check.mjs <base URL>"); process.exit(2); }
const paths = ["/", "/agent-manifest.json", "/.well-known/nsdeploy.json", "/bridge/action-bridge.html"];
let bad = 0;
for (const p of paths) {
  try {
    const r = await fetch(base + p, { headers: { Origin: "https://caller.example" }, redirect: "manual" });
    const body = await r.text();
    console.log(`node-fetch ${p} -> ${r.status} content-type=${r.headers.get("content-type")} acao=${r.headers.get("access-control-allow-origin")} location=${r.headers.get("location")} bodyStart=${JSON.stringify(body.slice(0, 40))}`);
    if (r.status >= 400) bad++;
  } catch (e) {
    console.log(`node-fetch ${p} -> ERROR ${e.message}`);
    bad++;
  }
}
console.log(`node-fetch summary: ${bad} request(s) with status >= 400 or an error`);
process.exit(bad ? 1 : 0);
