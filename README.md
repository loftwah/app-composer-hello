# Before the idea
[Development commands and checked source map](ENGINEERING.md).


MIT, independently deployable Hello World reference for App Composer. Configurable `config.json`; no database. Drafts stay on the device. Use `pnpm install` and `pnpm dev` locally. Deployment proves `/build.json` exact source identity, not mere HTTP 200. Disposable reference is noindex. Retaining or publishing it requires a reviewed indexing policy.

## Try a greeting

[<img src="public/brand/hello-icon-20261018-96.png" alt="Hello" width="36" height="36"> Open Hello in App Composer’s Get Ready journey](https://composer.loftwah.com/ready)

[Try the editor](https://ready.loftwah.com/#hello-greeting). Choose Field notes or Night radio, edit the text and download `config.json`. **Open a saved config.json** loads a previous download in the browser. **Save draft here** stores a copy in this browser and restores it on reload. Save again after editing. Anyone using this browser can read it. **Clear saved draft** removes the stored copy and keeps the current edits in the tab. **Restore draft** undoes the last example, file import or reset.

![Night radio in the Hello editor with its Midnight preview](docs/images/night-radio-preview.jpg)

This screenshot shows the local editor. To run the greeting, replace `config.json` in your own copy and run `pnpm dev`. Open the local address again and compare the heading with the title in `/build.json`. A development build stays on your machine. After release, check the greeting and commit at your public address.

## Select the release target

A copied configuration is not permission to deploy to its original account or domain. Your agent must select the intended GitHub repository, Cloudflare account, Worker and exact HTTPS origin before release, then configure `wrangler.jsonc` to match. Source must be reviewed, committed and pushed to main in that selected repository.

Use strict JSON in `wrangler.jsonc`. Get Ready and the Cloudflare CLI workspace both read this inventory. In a fork, replace `account_id`, `name` and `vars.PUBLIC_ORIGIN` with your own account, Worker name and HTTPS origin. For a custom domain set the sole route pattern to your hostname and keep `custom_domain` true. For workers.dev remove `routes` and set the origin to `https://YOUR_WORKER.YOUR_SUBDOMAIN.workers.dev`. Keep the asset binding, compatibility date and Worker entry point intact. A fork cannot release to the original account or hostname.

Run `pnpm install --frozen-lockfile`, then `pnpm dev` for a local preview. Check that `/build.json` reports `development`. For a local dry run use `pnpm build`. You can skip this separate command when releasing because `pnpm deploy` always runs a dry run on the exact build it uploads. After reviewing and pushing main, pass the same identifiers explicitly.

```sh
HELLO_REPOSITORY=YOUR_GITHUB_OWNER/YOUR_REPOSITORY \
HELLO_ACCOUNT_ID=YOUR_ACCOUNT_ID \
HELLO_WORKER=YOUR_WORKER_NAME \
HELLO_ORIGIN=https://YOUR_HOST pnpm deploy
```

These are non-secret target identifiers. Authentication stays in your authorised GitHub and Cloudflare environment. Get Ready supplies them from its already verified scope; it still executes only the maintained reference. This standalone command does not provision a customer fork, domain or account.

The release refuses absent intent, credential-bearing origins/remotes, another process account, mismatched repository/configuration and extra custom-domain routes before deployment. A custom-domain target requires exactly that hostname. A workers.dev target requires its selected Worker, `workers_dev: true` and no custom routes; your agent must separately verify the account subdomain and authorise any provisioning. Official [Wrangler configuration](https://developers.cloudflare.com/workers/wrangler/configuration/) and [workers.dev routing](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/) reviewed 14 October 2026.

The guard verifies actual GitHub main, reruns `pnpm check` (strict Worker/browser types, generated parity, scoped lint/format and tests), builds with the pinned Cloudflare CLI and checks the generated account, hostname, Worker identity, bindings and asset bytes before uploading that same build, then checks the selected origin's exact app/source/title/contract with bounded retries. Redirects and another hostname cannot satisfy verification. It no longer probes the launch operator's hostname when configured for another target. Local `pnpm test` has no network/deployment side effects. Physical devices and a real customer-owned deployment remain separate acceptance gates.

![Current Hello from Loftwah. · App Composer public screen](docs/images/public-reference-20261018.png)

Actual production public UI, captured 18 October 2026 at source `13628d0e69470a81abf3cbfffeda509605cafc7d`. [Phone capture](docs/images/public-reference-20261018-phone.png) · [Capture provenance](docs/images/capture-20261018.json).

Canonical releases record a private release-timing/v1 receipt under ignored `.release/timing/`. Set `HELLO_FIRST_EDIT_AT` to the first edit in UTC for end-to-end timing. Carry the original timestamp through retries and include checking the changed live task. Runs at or above 120 seconds report through the existing repo-scoped GitHub session. Use `node scripts/release-watchdog.mjs --repo loftwah/app-composer-hello --check-stuck --retry-pending` to check stalled runs and retry pending alerts. Independent forks use the same guarded release without central reporting.

## Public project standard

Reviewed 13 October 2026; artwork and first-deployment clarity reviewed 17 October 2026. The app supplies saved reader dark/light themes, native app navigation with Ctrl/Cmd+K and ordinary links, visible keyboard focus, phone layouts, favicon/touch icon and page-specific social metadata. These features do not widen signup, owner access or disclosure permissions.

Artwork: the hero, the default social card, the favicon and the apple-touch icon are this app's own reviewed ink-line cel animation set — a tiny newly built relay sending its first bright orange signal up to a distant satellite. `public/brand/hello-art-v4-master.png` is the editable master; the 480/960 WebP hero and the 1200 × 630 JPEG share card are its reviewed derivatives. The superseded `hello-share-v2.jpg` baked the words "Hello, world. Your first app with App Composer" into the image and made the reference app wear App Composer's own mark and icon; both are replaced. The display font is preloaded from `/brand/space-latin-20261018.woff2`, the file the stylesheet declares as the one bundled face. `tests/page-content.test.mjs` keeps the reviewed artwork, the ordered first-deployment steps and the switcher names tied to the source.

First-deployment clarity: the page states what a successful first deployment proves, then gives the three ordered steps — check this deployment's `/build.json` against the source you deployed, configure your own app in Init, and let your agent deploy and verify the result. The proof link is named for what it shows rather than left as a bare "inspect" link.

Contributions: [Contributing](CONTRIBUTING.md), [Code of Conduct](CODE_OF_CONDUCT.md), [Security](SECURITY.md), [Accessibility](ACCESSIBILITY.md). Physical-device, screen-reader and full platform sharing acceptance remain distinct from browser checks.

## Health and optional usage

Reviewed 14 October 2026. `GET /healthz` (or the declared mount plus `/healthz`) returns public liveness and exact source revision. It does not query storage, inspect credentials or prove a full user journey. `HEAD` is supported; other methods return 405.

Optional server-only daily counts use `USAGE_ENDPOINT` (an explicit HTTPS app-scoped endpoint) and `USAGE_TOKEN` (a write-only runtime secret). Both are absent by default, so forks remain independent. The copied MIT publisher derives from App Composer `lib/usage/publisher.mjs`; it is owned and deployable here, without a Composer package or Woodhouse runtime dependency. Failure or a 1.5-second timeout drops a count without blocking the app; there are no retries. Only successful public home-page opens are published. No visitor, URL, referrer, entered text, identity, profile, filename or passphrase is sent. `X-Composer-Verification: 1` excludes synthetic release probes.

The launch operator enables its own instances through Wrangler secrets; do not copy those secrets into a fork. The public [app activity](https://composer.loftwah.com/activity) explains retention, limits and missing-count/bot caveats.

Add `?vitals=1` to the public page, then open “Page performance” for local LCP/INP/CLS measurements. Values apply to this load only; unsupported metrics say unavailable. The self-hosted standard `web-vitals` 6.2.3 bundle and Apache licence/provenance are retained. No values, element attribution or page data are uploaded or persisted. Developer console links stay public and do not print app contents.

## Public sharing and link presentation

MP direction, 16 October 2026: links use no underlines and retain visible keyboard focus. Page, Open Graph and X titles/descriptions agree; the app serves an explicit large-image card with dimensions, type and alt text. The normal release checks live public HTML and JPEG dimensions with a marked Twitterbot user-agent probe. Actual X rendering is a separate observation; a probe alone does not establish it.

The shared header keeps theme switching as a quiet current-mode sun/moon icon. Preserve the stable Dark theme accessible toggle name, pressed state, keyboard focus, 44px target and existing saved-preference key. Keep the secondary control class so light-theme primary-button rules cannot override its foreground.

## Shared Apps launcher

The committed `public/brand/launcher.js` and `launcher.css` follow Composer's maintained launcher contract. The controller is generated from Composer's strictly checked `src/browser/launcher.ts`; app destinations, theme keys and gallery filters stay local. Review and copy updates with Composer's explicit `pnpm ui:assets --check|--write /absolute/this-checkout`, then run this app's checks and release independently. No runtime Composer asset dependency or automatic update is added.

Family typography and launcher refinement, reviewed 18 October 2026: headings use the selected self-hosted Latin Space Grotesk variable font; CSS and preload name the same versioned local asset. The Linkarooie launcher thumbnail uses the reviewed curator crop. Superseded assets remain available. Source and byte provenance: [`public/brand/family-assets-20261018.md`](public/brand/family-assets-20261018.md).

Identity/sharing refinement, 18 October 2026: the app now serves dated optical PNG icons and purpose-first share cards derived from its existing illustration. All five launcher thumbnails are dated local copies. Prior immutable assets and owner configuration are retained; provenance and exact hashes are in `public/brand/identity-sharing-20261018.json`.
