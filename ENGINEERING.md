# Engineering baseline

The maintained version pins live in .node-version, package.json and cloudflare/package.json. Use pnpm exec wrangler --version and pnpm --dir cloudflare exec cf --version to check the project tools. Node/pnpm run local tools; Cloudflare Workers execute the deployed application. Bun is not part of this tested command contract. Use `pnpm install --frozen-lockfile`; the existing reviewed esbuild/workerd native-build policy stays in `pnpm-workspace.yaml`.

The `cloudflare` package runs cf 1.1.0 with Wrangler 4.164.0 as its bundler. Keeping it separate avoids auto-detecting Hugo from the starter configuration. The root Wrangler 4.158.0 remains pinned for Get Ready. Both paths read the same strict JSON target inventory. Run `pnpm generate-types` to check the cf bindings against the Worker.

| Command | Verifies or does |
| --- | --- |
| `pnpm dev` | Strictly checks/emits local source, then starts `cf dev` with an explicit development build identity. |
| `pnpm source:write` | Strictly checks Worker/browser source and emits committed readable distributions in memory. |
| `pnpm check:types` | Checks configuration-derived bindings and both strict compiler environments including unused locals and parameters, then rejects stale generated files. |
| `pnpm lint` | TypeScript semantic unused-local/parameter checks over maintained Worker/browser source. This initial scoped lint is not an ESLint claim. |
| `pnpm format:check` / `pnpm format` | Checks/formats the maintained sources/configuration/build gates listed in `scripts/format-source.mjs`. |
| `pnpm test` | Runs existing Node behavior and release-boundary tests. |
| `pnpm check` | One compiler pass per source environment covers types, generated parity and semantic lint. Formatting and tests follow. |
| `pnpm build` | Type/parity gate plus a local `cf build` followed by a prebuilt deployment dry run. |
| `pnpm deploy` | Existing exact clean pushed-main guard, quality/build gates, upload and live identity/sharing checks. |

`src/worker.ts` uses actual Fetcher/ExecutionContext types and its export must satisfy Cloudflare's `ExportedHandler<WorkerEnv>` contract. Both strict compiler environments check optional-property assignments and indexed access. `worker-configuration.d.ts` is generated with project-local `wrangler types --include-runtime=false --strict-vars=false`; rerun after binding changes. Worker compilation uses Workers globals; browser compilation uses DOM globals in `tsconfig.browser.json`, without combining incompatible global environments.

`tests/type-coverage.test.mjs` runs the real project checker in one owned temporary copy with the project's already-installed tools. Deliberately invalid asset binding calls, context promises, Worker return values, browser element assignments, unchecked array access and optional-property assignments must fail; restored source must pass, and the copy is removed on success or failure. `tests/worker.test.mjs` executes transpiled maintained Worker code with fictional local bindings/configuration and checks health methods, exact build identity, asset forwarding, escaped page values and optional transport failure. Transpilation in that runtime fixture is not a type check; the separate compiler gate supplies that proof. These tests run through the existing `test`/`check`/guarded `deploy` path without provider access or installation.

Maintained browser source: `src/browser/navigation.ts` → `public/brand/navigation.js`. `src/publisher.mts` produces its `.mjs` and `.d.mts` together; declarations no longer independently assert an unchecked implementation. Build/check never write a temporary project or require a compiler in the deployed browser. Edit the TS/MTS source, run `pnpm source:write`, and commit the reviewed source and output together.

Scope exceptions remain explicit: small Node distribution/test tools are JavaScript; shared launcher/sharing/performance files and vendor bundles retain their existing independent copied-source/provenance boundaries and notices. The launcher is checked and copied from Composer; no runtime Composer dependency is added. Legacy tooling outside the formatter's listed scope is not claimed to be newly formatted. Wider #175 coverage and Composer's verified Get Ready snapshot integration remain separate gates.

## Greeting preview

With Playwright available, run `node tests/hello-preview.browser.mjs http://localhost:4497` using the actual local URL printed by the dev server. Set PLAYWRIGHT_MODULE to an installed Playwright module path if it lives outside the checkout. For a release, repeat against the verified origin. The check uses an isolated browser and reads the downloaded file. It never deploys the draft.
