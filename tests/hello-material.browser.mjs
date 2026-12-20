import assert from "node:assert/strict";
const { chromium, webkit } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const base = process.argv[2] || "http://localhost:8787";
for (const [engine, width, choice] of [
  [chromium, 1440, "default"],
  [webkit, 390, "default"],
  [chromium, 320, "forced"],
  [chromium, 390, "contrast"],
  [chromium, 390, "opaque"],
]) {
  const browser = await engine.launch();
  try {
    const context = await browser.newContext({
      viewport: { width, height: 844 },
      hasTouch: width < 500,
      isMobile: width < 500,
      reducedMotion: "reduce",
      forcedColors: choice === "forced" ? "active" : "none",
      contrast: choice === "contrast" ? "more" : "no-preference",
    });
    const page = await context.newPage();
    page.setDefaultTimeout(7000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    if (choice === "opaque") {
      const client = await context.newCDPSession(page);
      await client.send("Emulation.setEmulatedMedia", {
        features: [{ name: "prefers-reduced-transparency", value: "reduce" }],
      });
    }
    await page.setExtraHTTPHeaders({ "X-Composer-Verification": "1" });
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        value: {
          writeText: async () => {
            throw Error("unavailable");
          },
        },
      });
      Object.defineProperty(navigator, "share", {
        value: async () => {
          throw new DOMException("Cancelled", "AbortError");
        },
      });
    });
    await page.goto(base + "/?vitals=1");
    const at = (s) => page.locator(s);
    const fit = async () =>
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      );
    await at("[data-page-copy]").waitFor();
    if (choice === "opaque")
      assert(
        await page.evaluate(
          () => matchMedia("(prefers-reduced-transparency: reduce)").matches,
        ),
      );
    const material = () =>
      at(
        ".app-tools,.first-signal-actions,.hello-save,.build-actions,.public-page-share",
      ).evaluateAll((nodes) =>
        nodes.map((n) => getComputedStyle(n).backdropFilter || "none"),
      );
    if (choice !== "default")
      assert.deepEqual(await material(), Array(5).fill("none"));
    else if (engine === chromium)
      assert((await material()).every((v) => v.includes("blur")));
    await page.getByRole("button", { name: "Solid", exact: true }).click();
    assert.deepEqual(await material(), Array(5).fill("none"));
    await page.getByRole("button", { name: "Page performance" }).click();
    await page.getByRole("dialog", { name: "This page load." }).waitFor();
    await page.keyboard.press("Escape");
    await at(".performance-open:focus").waitFor();
    for (const sel of [
      "select[data-appearance]",
      "[data-save-hello]",
      "[data-check-build]",
      "button[data-first-signal-solid]",
    ]) {
      assert((await at(sel).boundingBox()).height >= 44, sel);
    }
    await at(".motion-study summary").click();
    await at("video[aria-label]").waitFor();
    await at("[data-page-native]").click();
    await at("[data-page-copy]").click();
    const field = page.getByRole("textbox", { name: "Published page URL" });
    await field.waitFor();
    assert.equal(new URL(await field.inputValue()).pathname, "/");
    await fit();
    await at("[data-greeting]").fill("W".repeat(80));
    await at("[data-intro]").fill("W".repeat(100) + "\n" + "i".repeat(139));
    await fit();
    if (engine === chromium && choice === "default") {
      await page.evaluate(() => {
        document.body.style.zoom = "2";
      });
      await fit();
      await at("[data-open-apps]").click();
      await fit();
      await page.keyboard.press("Escape");
      await at("[data-open-apps]:focus").waitFor();
    }
    assert.deepEqual(errors, []);
    console.log(width, choice, "passed");
  } finally {
    await browser.close();
  }
}
