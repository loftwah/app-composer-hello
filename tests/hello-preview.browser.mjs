import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const { chromium, webkit } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const origin = process.argv[2] || "http://localhost:4497";
for (const [engine, width] of [
  [chromium, 1440],
  [webkit, 390],
  [chromium, 320],
]) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({
      viewport: { width, height: 844 },
      isMobile: width < 500,
      hasTouch: width < 500,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(origin);
    await page.locator(".try-link").focus({ timeout: 5000 });
    await page.keyboard.press("Enter");
    await page.locator("[data-greeting]:focus").waitFor({ timeout: 3000 });
    const greeting = page.locator("[data-greeting]");
    const save = page.locator("[data-save-hello]");
    const live = await page.locator("h1").textContent();
    await greeting.fill("  ");
    assert(await save.isDisabled());
    const draft = {
      title: "Hello <b>Sunbury</b>",
      intro: "Open studio this Friday.",
      theme: "daylight",
    };
    await greeting.fill(draft.title);
    await page.locator("[data-intro]").fill(draft.intro);
    await page.locator("select[data-appearance]").selectOption(draft.theme);
    assert.equal(
      await page.locator(".hello-preview h3").textContent(),
      draft.title,
    );
    assert.equal(await page.locator("h1").textContent(), live);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (process.env.CAPTURE)
      await page.screenshot({ path: process.env.CAPTURE + width + ".jpg" });
    const [file] = await Promise.all([
      page.waitForEvent("download", { timeout: 6000 }),
      save.click(),
    ]);
    assert.equal(file.suggestedFilename(), "config.json");
    assert.deepEqual(
      JSON.parse(await readFile(await file.path(), "utf8")),
      draft,
    );
    await page.locator("[data-reset-hello]").click();
    assert.equal(await greeting.inputValue(), live);
    assert.deepEqual(errors, []);
    console.log(width, "preview, validation, JSON round trip and reset passed");
  } finally {
    await browser.close();
  }
}
