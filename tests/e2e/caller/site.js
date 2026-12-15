// Test-only: boots the runtime on the caller page.
const status = document.querySelector("#assistant-status");
try {
  const siteBase = new URL("./", import.meta.url).href;
  const { boot } = await import("./runtime/index.js");
  await boot("#agent-app", { originUrl: siteBase, sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href });
  status.textContent = "Caller connected.";
} catch (error) {
  status.textContent = "The caller could not load.";
  console.error("Caller startup failed", error);
}
