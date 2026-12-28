import { health, publish, pageEvent, type PublisherEnv } from "./publisher.mjs";
import config from "../config.json";
export interface WorkerEnv extends Env, PublisherEnv {}
declare const BUILD_SHA: string;
const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
// Workers static assets return a full 200 for Range requests. Keep this
// bounded workaround specific to the published film, with no remote fetch.
async function filmResponse(req: Request, assets: Fetcher): Promise<Response> {
  const range = req.headers.get("range");
  const match = range?.match(/^bytes=(\d*)-(\d*)$/);
  if (req.method !== "GET" || !match || (!match[1] && !match[2]))
    return assets.fetch(req);
  const headers = new Headers(req.headers);
  headers.delete("range");
  headers.delete("if-range");
  const full = await assets.fetch(new Request(req, { headers }));
  if (full.status !== 200) return full;
  const length = full.headers.get("content-length");
  const declared = length === null ? null : Number(length);
  const limit = 2 * 1024 * 1024;
  // A declared oversized or invalid asset stays on its ordinary full path.
  if (
    declared !== null &&
    (!Number.isSafeInteger(declared) || declared <= 0 || declared > limit)
  )
    return full;
  const ifRange = req.headers.get("if-range");
  if (ifRange) {
    const etag = full.headers.get("etag");
    const modified = full.headers.get("last-modified");
    const date = Date.parse(ifRange),
      last = modified ? Date.parse(modified) : NaN;
    if (
      !(etag && !etag.startsWith("W/") && ifRange === etag) &&
      !(Number.isFinite(date) && Number.isFinite(last) && last === date)
    )
      return full;
  }
  const startNumber = match[1] ? Number(match[1]) : null;
  const endNumber = match[2] ? Number(match[2]) : null;
  if (
    (startNumber !== null && !Number.isSafeInteger(startNumber)) ||
    (endNumber !== null && !Number.isSafeInteger(endNumber))
  )
    return full;
  if (!full.body) return new Response("Asset unavailable.", { status: 502 });
  const reader = full.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > limit || (declared !== null && total > declared)) {
      await reader.cancel();
      return new Response("Asset length changed.", { status: 502 });
    }
    chunks.push(value);
  }
  if (total === 0 || (declared !== null && total !== declared))
    return new Response("Asset length changed.", { status: 502 });
  const size = total;
  const start =
    startNumber === null ? Math.max(0, size - (endNumber ?? 0)) : startNumber;
  const end =
    startNumber === null ? size - 1 : Math.min(endNumber ?? size - 1, size - 1);
  const responseHeaders = new Headers(full.headers);
  responseHeaders.set("accept-ranges", "bytes");
  if (
    start >= size ||
    start > end ||
    (startNumber === null && endNumber === 0)
  ) {
    responseHeaders.set("content-range", `bytes */${size}`);
    responseHeaders.delete("content-length");
    return new Response(null, { status: 416, headers: responseHeaders });
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  responseHeaders.set("content-range", `bytes ${start}-${end}/${size}`);
  responseHeaders.set("content-length", String(end - start + 1));
  return new Response(bytes.slice(start, end + 1), {
    status: 206,
    headers: responseHeaders,
  });
}
const renderFirstSignal = (commit: string, title: string) => `
  <section class="first-signal" id="first-signal" aria-labelledby="first-signal-heading">
    <div class="first-signal-heading">
      <h2 id="first-signal-heading">Try the First signal starter.</h2>
      <button type="button" class="secondary" data-first-signal-solid aria-pressed="false" hidden>Solid</button>
    </div>
    <section class="try-hello" aria-label="Preview your greeting" hidden>
      <div class="hello-controls">
        <small id="hello-devices">Try a greeting on desktop or phone. To switch devices, download <code>config.json</code> and open the file there.</small>
        <label>Greeting<span aria-hidden="true" class="letter-count" data-greeting-count></span><input maxlength="80" aria-describedby="hello-devices" id="hello-greeting" data-greeting value="${esc(title)}" autocomplete="off" /></label>
        <label>Introduction<span aria-hidden="true" class="letter-count" data-intro-count></span><textarea rows="3" maxlength="240" data-intro autocomplete="off">${esc(config.intro)}</textarea></label>
        <label>Starting theme<select data-appearance>
          <option value="daylight">Daylight</option>
          <option value="midnight"${config.theme === "midnight" ? " selected" : ""}>Midnight</option>
        </select></label>
        <div class="hello-examples" role="group" aria-label="Try an example">
          <button type="button" data-example="daylight"><img src="/brand/small-beginning-poster.webp" alt="" width="54" height="60"><span>Field notes<small>Daylight</small></span></button>
          <button type="button" data-example="midnight"><img src="/brand/hello-art-v4-480.webp" alt="" width="54" height="60"><span>Night radio<small>Midnight</small></span></button>
        </div>
        <label>Open a saved config.json<input type="file" data-open-hello accept=".json,application/json"></label>
      </div>
      <div>
        <div class="hello-preview">
          <img src="/brand/hello-art-v4-480.webp" alt="" width="76" height="76">
          <small>Local preview</small>
          <h3></h3><p></p>
        </div>
        <p>Replace <code>config.json</code> in your own copy of Hello. Run <code>pnpm dev</code> and check the greeting at the local address. Save a draft to reopen it in this browser. Anyone using this browser can read it.</p>
        <div class="hello-save"><button type="button" class="button" data-save-hello>Download config.json</button>
        <button type="button" class="secondary" data-keep-hello>Save draft here</button>
        <button type="button" class="secondary" data-clear-hello hidden>Clear saved draft</button>
        <button type="button" class="secondary" data-reset-hello>Reset</button>
        <button type="button" class="secondary" data-undo-hello hidden>Restore draft</button></div>
        <p role="status" data-draft-note></p>
        <p role="status" data-hello-note></p>
      </div>
    </section>
    <div class="first-signal-pair">
      <div class="first-signal-card">
        <h3>Editable draft</h3>
        <p>Start from the original First signal example in Init. Its spec is separate from your local preview.</p>
        <div class="first-signal-actions">
          <a class="button" href="https://composer.loftwah.com/init?start=first-signal#starting-point">Edit First signal in Init</a>
          <a href="/examples/first-signal-v1.json" download>Download First signal spec</a>
        </div>
      </div>
      <div class="first-signal-card" id="build-proof" tabindex="-1">
        <h3>${commit === "development" ? "Development build" : "Live build"}</h3>
        <dl class="first-signal-build">
          <dt data-address-label hidden>Address</dt><dd data-build-address hidden></dd>
          <dt>Greeting</dt><dd>${esc(title)}</dd>
          <dt>Theme</dt><dd>${esc(config.theme)}</dd>
          <dt>Commit</dt><dd><code data-page-commit>${esc(commit)}</code></dd>
        </dl>
        <p>Check this page against its build file. For your own release, open this check at your app’s address.</p>
        <div class="build-actions">
          ${
            commit === "development"
              ? ""
              : `<div data-release-compare hidden>
            <label for="expected-commit">Expected commit (optional)</label>
            <input id="expected-commit" autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="commit-help" />
            <small id="commit-help">Run <code>git rev-parse HEAD</code> in the copy you shipped. Paste all 40 characters to compare here in your browser.</small>
          </div>`
          }
          <button type="button" class="button" data-check-build hidden>Check this build</button>
        </div>
        <p role="status" data-build-result></p>
        <a href="/build.json">Read this deployment’s build</a>
      </div>
    </div>
  </section>`;
const app = {
  async fetch(req: Request, env: WorkerEnv) {
    const u = new URL(req.url);
    if (u.pathname === "/build.json")
      return Response.json(
        {
          app: "hello",
          commit: BUILD_SHA,
          title: config.title,
          contract: 1,
          dataVersion: 1,
        },
        { headers: { "Cache-Control": "no-store" } },
      );
    if (u.pathname === "/brand/small-beginning-motion.mp4")
      return filmResponse(req, env.ASSETS);
    if (u.pathname !== "/") return env.ASSETS.fetch(req);
    const origin = env.PUBLIC_ORIGIN || u.origin;
    const nonce = btoa(
      String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))),
    );
    return new Response(
      `<!doctype html><html lang="en" data-app="hello" data-theme="${config.theme === "midnight" ? "dark" : "light"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><title>${esc(config.title)} · App Composer</title><meta name="description" content="${esc(config.intro)}"><link rel="canonical" href="${esc(origin)}/"><link rel="icon" type="image/png" sizes="32x32" href="/brand/hello-icon-20261018-32.png"><link rel="icon" type="image/png" sizes="48x48" href="/brand/hello-icon-20261018-48.png"><link rel="apple-touch-icon" sizes="180x180" href="/brand/hello-icon-20261018-180.png"><link rel="preload" href="/brand/space-latin-20261018.woff2" as="font" type="font/woff2" crossorigin><meta name="theme-color" content="#17181b"><meta property="og:type" content="website"><meta property="og:title" content="${esc(config.title)} · App Composer"><meta property="og:description" content="${esc(config.intro)}"><meta property="og:url" content="${esc(origin)}/"><meta property="og:image" content="${esc(origin)}/brand/hello-share-20261018.jpg"><meta property="og:image:alt" content="Hello World: build and deploy a first app and keep the source. A tiny relay sends an orange signal toward a distant satellite."><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(config.title)} · App Composer"><meta name="twitter:description" content="${esc(config.intro)}"><meta name="twitter:image:alt" content="Hello World: build and deploy a first app and keep the source. A tiny relay sends an orange signal toward a distant satellite."><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:type" content="image/jpeg"><meta name="twitter:image" content="${esc(origin)}/brand/hello-share-20261018.jpg"><link rel="stylesheet" href="/brand/navigation.css"><link rel="stylesheet" href="/brand/launcher.css"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/brand/page-share.css"><link rel="stylesheet" href="/brand/theme-control.css"></head><body><a class="skip" href="#main">Skip to content</a><header class="app-header"><a class="brand" href="/"><img src="/brand/hello-icon-20261018-96.png" width="36" height="36" alt=""><span>Hello World <small>App Composer reference</small></span></a><div class="app-tools"><button type="button" class="secondary" data-open-apps aria-haspopup="dialog"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg>Apps <kbd>⌘K / Ctrl K</kbd></button><button type="button" class="theme-control secondary" id="reader-theme" aria-label="Dark theme" aria-pressed="true" title="Switch to light theme"><svg data-theme-glyph="dark" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/></svg><svg data-theme-glyph="light" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg></button></div></header><dialog data-composer-home="https://composer.loftwah.com/" id="app-navigation" aria-labelledby="app-navigation-title"><div class="dialog-heading"><h2 id="app-navigation-title">Apps and shortcuts</h2><button type="button" data-close-apps autofocus>Close</button></div><label>Find an app or task<input type="search" placeholder="App name, Get Ready, Init…" autocomplete="off"></label><p role="status" aria-live="polite"></p><ul><li data-destination><a href="https://guestbook.loftwah.com"><img src="/brand/apps/herethere-small-20261018.webp" width="40" height="40" alt=""><span>Here / there<small>Photo guestbook</small></span></a></li><li data-destination><a href="https://showcase.loftwah.com"><img src="/brand/apps/linkarooie-small-20261018.webp" width="40" height="40" alt=""><span>Linkarooie<small>Curated collection</small></span></a></li><li data-destination><a href="https://share.loftwah.com"><img src="/brand/apps/linkcheck-small-20261018.webp" width="40" height="40" alt=""><span>Link Check<small>SEO and sharing</small></span></a></li><li data-destination><a href="https://ready.loftwah.com" aria-current="page"><img src="/brand/apps/hello-small-20261018.webp" width="40" height="40" alt=""><span>Hello World<small>Deployment reference</small></span></a></li><li data-destination><a href="https://ai.loftwah.com"><img src="/brand/apps/carryforward-small-20261018.webp" width="40" height="40" alt=""><span>Carry / forward<small>Portable assistant memory</small></span></a></li><li data-destination><a href="https://ldraw.loftwah.com/"><img src="/brand/apps/ldraw-tile-c9c2339a1296-d2e0dc4b-r2-96.webp" width="40" height="40" alt=""><span>LDraw<small>Editable diagrams</small></span></a></li><li data-destination><a href="https://composer.loftwah.com/ready">Get Ready<small>Composer task</small></a></li><li data-destination><a href="https://composer.loftwah.com/init">Init<small>Composer task</small></a></li></ul></dialog><main id="main"><section class="hello"><div><h1>${esc(config.title)}</h1><p class="lede">${esc(config.intro)}</p><a class="button" href="https://composer.loftwah.com/init">Configure your own app in Init</a><a class="try-link" href="#hello-greeting" hidden>Try a greeting here</a><p class="note">This page shows build ${esc(BUILD_SHA.slice(0, 12))}. To check your own deployment, open your app’s address.</p><ol class="steps"><li><strong>Check the proof.</strong> Open <a href="#build-proof">the build check</a> and confirm the commit matches the source you deployed.</li><li><strong>Make it yours.</strong> Configure an app in Init, then hand the saved specification to your coding agent.</li><li><strong>Verify the result.</strong> Your agent deploys and checks the live revision. This reference app is only the starting point.</li></ol></div><figure><img src="/brand/hello-art-v4-960.webp" srcset="/brand/hello-art-v4-480.webp 480w, /brand/hello-art-v4-960.webp 960w" sizes="(max-width: 820px) calc(100vw - 48px), 440px" width="960" height="960" alt="An original animated-style illustration of a tiny newly built relay sending its first bright orange signal up to a distant satellite."><figcaption>Original illustration for Hello World. Kept separate from any deployed page.</figcaption></figure></section>${renderFirstSignal(BUILD_SHA, config.title)}<section class="motion-study"><details><summary>See a small beginning in motion</summary><p>A silent AI-animated illustration of a first step. This is artwork, not deployment evidence.</p><video controls playsinline preload="none" width="768" height="960" poster="/brand/small-beginning-poster.webp" aria-label="Illustration of a small relay stepping toward an open landscape"><source src="/brand/small-beginning-motion.mp4" type="video/mp4">Your browser cannot play this film. <a href="https://media.loftwah.com/p/VQDLALCKpgZoylDr">View it in Media Studio</a>.</video><p>Made in Media Studio from <a href="https://woodhouse.loftwah.com/api/v1/assets/new-116">Woodhouse’s original illustration</a>. <a href="https://media.loftwah.com/p/VQDLALCKpgZoylDr">View the original film</a>.</p></details></section></main><footer><div class="public-page-share" data-page-share hidden><button type="button" class="secondary" data-page-native hidden>Share page</button><button type="button" class="secondary" data-page-copy hidden>Copy page link</button><p role="status" aria-live="polite" data-share-status></p><label data-share-fallback hidden>Published page URL<input readonly aria-label="Published page URL"></label></div><a href="https://github.com/loftwah/app-composer-hello">MIT source</a> · Reviewed 17 October 2026<span> · <a href="https://composer.loftwah.com/">App Composer</a></span></footer><script nonce="${nonce}" src="/brand/navigation.js"></script><script nonce="${nonce}" src="/brand/launcher.js"></script><script type="module" src="/brand/page-performance.mjs"></script><script type="module" src="/brand/page-share.mjs"></script></body></html>`,
      {
        headers: {
          "Content-Type": "text/html;charset=utf-8",
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
          "Content-Security-Policy": `default-src 'self'; script-src 'self' 'nonce-${nonce}' https://static.cloudflareinsights.com/beacon.min.js; style-src 'self'; img-src 'self'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'`,
        },
      },
    );
  },
};

export default {
  async fetch(req: Request, env: WorkerEnv, context: ExecutionContext) {
    const probe = health(req, "/healthz", "hello", BUILD_SHA);
    if (probe) return probe;
    const response = await app.fetch(req, env);
    if (pageEvent(req, response) === "app_open")
      publish(env, context, req, "app_open");
    return response;
  },
} satisfies ExportedHandler<WorkerEnv>;
