# Check the page you have open

[Hello #47](https://github.com/loftwah/app-composer-hello/issues/47) · [Portfolio inventory #1125](https://github.com/loftwah/app-composer/issues/1125) · [Mini apps #2030](https://github.com/loftwah/app-composer/issues/2030)

Hello has one visitor role. The same page runs in development and on a public Worker. A release operator chooses the target outside the page using the [release procedure](../../README.md#select-the-release-target). The Composer catalogue points to [the standalone page](https://ready.loftwah.com/). The manifest route alone does not establish a live mount.

| Surface | What to try | Treatment |
| --- | --- | --- |
| Home, skip link, icon and relay | Follow the steps to the editor or proof. Toggle the reader theme. | Keep the title in text and preserve the square illustration. Group Apps and theme on one surface. |
| Apps dialog | Search, clear, change category, try a missing app and press Escape. | Solid results, independent scrolling and focus return. |
| First signal and greeting editor | Try both examples, blank the greeting, change theme and introduction, download, reject an invalid file, reopen a good one, reset and restore. | Opaque fields and local preview. Group file actions together. Solid keeps the same layout. |
| Starter and Init | Download the original spec or follow its Init link. | Group these separately from the edited configuration. |
| Build proof | Check the host, heading and full commit, then open the raw build. Retry a failed request. Save edits before reloading a stale page. | Solid identity and status text. An in-progress check ignores additional clicks. The check sends no draft. Development has no release SHA. |
| Film and footer | Expand the film, play and pause. Try a cancelled share and clipboard failure. | Native media controls. The fallback shows the published URL. The draft never enters that URL. |
| Optional performance dialog | Open the page with `?vitals=1`, inspect available measurements, close and check focus. | Solid local readout. Health and build JSON are machine responses. |

The action surfaces start opaque. Blur requires browser support and normal transparency, contrast and colour preferences. With Solid selected there is no backdrop filter. Editing and downloading work in a loaded tab. A fresh visit and a build check require a connection.

## Replay

The captures show Night radio at the pier, with the save group centred. Before is live ee71547 and after is the development Worker on this change. The [short WebKit replay](local-proof.webm) uses the downloaded fictional Sunbury configuration in a separate local Worker. The test intercepts a failed request and two mismatches, then reads the real local build.

| Browser | Before | After |
| --- | --- | --- |
| Chrome 1440 × 844 | [Before](before-1440.jpg) | [After](after-1440.jpg) |
| WebKit touch 390 × 844 | [Before](before-390.jpg) | [After](after-390.jpg) |

Run both checks with Playwright available. Supply PLAYWRIGHT_MODULE for an external installation. Set CAPTURE to a private output directory for build replay recordings. For local checks substitute the URL from `pnpm dev`.

```sh
node tests/hello-preview.browser.mjs https://ready.loftwah.com
node tests/hello-build.browser.mjs https://ready.loftwah.com
```

Browser emulation covers layout and input paths. It cannot establish physical device behaviour, assistive technology speech or a new customer deployment.

See [comparison with the expected release](expected/README.md) for the follow-up checks and measurements.
