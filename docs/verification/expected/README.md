# Did the right release reach this address?

[Open the build check](https://ready.loftwah.com/#build-proof) · [Read the build file](https://ready.loftwah.com/build.json) · [Watch the 14-second comparison](walk.webm) · [Whole page inventory](../README.md)

A page and its build file can agree while both serve last week’s release. In the copy you shipped, run `git rev-parse HEAD`. Paste the full commit into **Expected commit**. Hello compares it in your browser and fetches only the public build file. Leaving the field empty checks the page against its build file.

On 20 December 2026 the standalone Worker served `162f234a2a6683a520498dc1177cab9fb1195c5b`. See [a different expected commit](mismatch.png) and [the matching release](passed.png). The video starts with an edited Night radio download. The check applies to the address in the browser. The downloaded greeting has its own [local development proof](local-proof.jpg).

| Screen | Live before 020d32b | Live after 162f234 |
| --- | --- | --- |
| Chromium 1440 × 844, dark | [Earlier proof](before-1440-dark-proof.jpg) | [Release comparison](live-final-1440-dark-proof.jpg) |
| WebKit 390 × 844, light | [Earlier proof](before-390-light-proof.jpg) | [Release comparison](live-final-390-light-proof.jpg) |

[Solid on a phone layout](solid.jpg) · [Earlier readings](before.json) · [Release readings](live-final.json) · [Control and scroll samples](extra.json)

## Verification

- In a disposable local checkout, choosing Night radio, changing the greeting to “Night radio at the pier”, downloading it and running the saved file with `pnpm dev` produced the edited heading and matching development identity. The page reported localhost even though the Worker route used the production hostname. The public reference greeting stayed unchanged.
- A separate driver chose Night radio, exported “After midnight” in Chrome at 1366 and WebKit at 390, checked the Midnight setting, tried forty zeros and then supplied the release commit. The two results differed as expected. Opening the JSON and returning kept Solid selected with no viewport overflow.
- Keyboard and touch checks included a short commit, editing after success, a stalled request, an interrupted request, a different page title or commit and a fresh retry. Browser fixtures provided failures. The editor rejected invalid files and kept the current draft. Cross-tab edits and unavailable storage left the download available. The release comparison is absent in development.
- Opening the illustrated film, pressing Space to play and pausing worked with an HTTP 206 response. The launcher lists shortcuts and more results. Search, empty results and Escape restore focus to Apps. The local measurements dialog under `?vitals=1` returns focus to Page performance. Sharing checks used cancellation and a denied clipboard, which exposed the public URL for manual copying. No message was sent.
- The [First signal spec](https://ready.loftwah.com/examples/first-signal-v1.json) and [Init](https://composer.loftwah.com/init?start=first-signal#starting-point) opened the original starter. Following the link and returning worked at 1440 and 320. Composer links to the independent Worker. The manifest route /hello has no live Composer mount. Source adoption and customer deployment remain separate.

## Readability and frame timing

Header tools, editor actions, starter actions, release controls and page sharing begin opaque. Regular blur requires normal colour, contrast and transparency preferences and browser support. Solid removes the filters. Text entry, build values, media and dialogs keep opaque backgrounds. Checks included dark and light, reduced motion and transparency, higher contrast, forced colours, 200% CSS zoom, accessible names and focus restoration. These are browser tests. Physical devices, spoken screen reader output and native share delivery remain unverified.

For selected labels, the test compared the computed text colour with the middle strip of rendered pixels after hiding glyphs and icons. The lowest control reading was 5.56 to 1. The 23px bold preview heading had a conservative 4.25 to 1 sample in the narrow layout where the bounding box also includes floating artwork. The fixed diagnostics control stayed at or above 13.72 to 1 over the hero, preview, proof and footer.

Three passes per browser and release used the same machine, 844px height and 49 frame intervals scrolling 24px per frame down and back. Each array reports median and 95th percentile milliseconds and the count over 34ms. Median of the three 95th percentiles stayed at 16.7ms on Chromium desktop, moved from 16.7 to 16.8ms on narrow Chromium and from 18 to 20ms on WebKit. The slowest WebKit run rose from 21 to 27ms. These short runs show variation under local load. They cannot establish a speed improvement.

Run the two [existing checks](../README.md) and `node tests/hello-material.browser.mjs https://ready.loftwah.com` with Playwright. The public receipts cover the runtime commit above. Subsequent documentation changes have their own Git revision.
