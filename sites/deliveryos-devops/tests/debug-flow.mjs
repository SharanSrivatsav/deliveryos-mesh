// Throwaway debug script (not a test): replays the e2e sequence in Node and prints each refusal.
import { writeFileSync } from "node:fs";
import { makePage, testingAnswer } from "./helpers.mjs";
const out = [];
const { page } = makePage();
await page.refreshPeers();
out.push("registry: " + page.state.registry.map((e) => `${e.siteId}=${e.status}[${e.capabilities.join(",")}]`).join(" ; "));
out.push("local inv 0008: " + JSON.stringify(page.runLocalInvestigation("INC-0008")));
out.push("local inv 0007: " + JSON.stringify(page.runLocalInvestigation("INC-0007")));
const req = await page.requestApproval("INC-0007", "deliveryos-devops/rec_d01");
out.push("request approval: " + req.ok);
page.decideApproval(req.approval.id, "approved", { trusted: true });
out.push("rollback: " + JSON.stringify(await page.approveAndRollback(req.approval.id, { trusted: true })));
const caps = page.listPeerCapabilities();
out.push("caps: " + JSON.stringify(caps.peers.map((p) => [p.siteId, p.status, p.capabilities.length])));
const plan = page.recordInvestigationPlan({ incidentId: "INC-0007", entries: [
  { peerSiteId: "deliveryos-testing", decision: "consult", capability: "testing.analyze_failures", reason: "post-deploy tests may explain the failure" },
  { peerSiteId: "deliveryos-repo", decision: "skip", reason: "this site did not answer" },
  { peerSiteId: "deliveryos-tasks", decision: "skip", reason: "this site did not answer" }] });
out.push("plan: " + JSON.stringify(plan).slice(0, 300));
const c = page.composePeerRequest({ incidentId: "INC-0007", peerSiteId: "deliveryos-testing", capability: "testing.analyze_failures" });
out.push("compose: " + JSON.stringify(c).slice(0, 400));
writeFileSync("C:/Users/VICTUS/AppData/Local/Temp/debug-flow-out.txt", out.join("\n") + "\n");
