import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
export function verifyUpload(target, sha, inventory) {
  const root = "cloudflare/.cloudflare/output/v1";
  const dir = root + "/workers/default";
  const json = (path) => JSON.parse(readFileSync(path, "utf8"));
  assert.deepEqual(readdirSync(root + "/workers"), ["default"]);
  assert.deepEqual(json(root + "/config.json"), {
    producer: { name: "wrangler", version: "4.164.0" },
    settings: { accountId: target.account },
    buildContext: { isPreview: false, mode: "production" },
  });
  const host = new URL(target.origin).hostname;
  const worker = json(dir + "/worker.config.json");
  assert.deepEqual(worker, {
    name: target.worker,
    compatibilityDate: inventory.compatibility_date,
    assets: { runWorkerFirst: true },
    domains: host.endsWith(".workers.dev") ? [] : [host],
    workersDev: true,
    previewUrls: false,
    ...(inventory.limits ? { limits: { cpuMs: inventory.limits.cpu_ms } } : {}),
    env: {
      ASSETS: { type: "assets" },
      PUBLIC_ORIGIN: { type: "text", value: target.origin },
    },
    manifest: {
      type: "complete",
      mainModule: "worker.js",
      modules: {
        "worker.js": { type: "esm" },
        "worker.js.map": { type: "sourcemap" },
      },
    },
  });
  assert.ok(
    readFileSync(dir + "/bundle/worker.js", "utf8").includes(
      'commit: "' + sha + '"',
    ),
    "Wrong Worker revision",
  );
  function compare(a, b) {
    const entries = readdirSync(a, { withFileTypes: true });
    assert.deepEqual(entries.map((x) => x.name).sort(), readdirSync(b).sort());
    for (const e of entries) {
      const left = a + "/" + e.name,
        right = b + "/" + e.name;
      if (e.isDirectory()) compare(left, right);
      else
        assert.ok(
          e.isFile() && readFileSync(left).equals(readFileSync(right)),
          left,
        );
    }
  }
  compare("public", dir + "/assets");
}
