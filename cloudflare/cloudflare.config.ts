import { URL } from "node:url";
import { bindings, defineConfig } from "cf/config";
import { readFileSync } from "node:fs";

// Get Ready writes this exact inventory on each owner's branch.
const target = JSON.parse(
  readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8"),
);
export default defineConfig({
  accountId: target.account_id,
  worker: {
    name: target.name,
    compatibilityDate: target.compatibility_date,
    entrypoint: "../src/worker.ts",
    workersDev: target.workers_dev,
    previewUrls: target.preview_urls,
    domains: (target.routes ?? []).map(
      (route: { pattern: string }) => route.pattern,
    ),
    ...(target.limits ? { limits: { cpuMs: target.limits.cpu_ms } } : {}),
    assets: { runWorkerFirst: true },
    env: {
      ASSETS: bindings.assets(),
      PUBLIC_ORIGIN: bindings.text(String(target.vars.PUBLIC_ORIGIN)),
    },
  },
});
