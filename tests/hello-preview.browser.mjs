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
    const context = await browser.newContext({
      viewport: { width, height: 844 },
      isMobile: width < 500,
      hasTouch: width < 500,
    });
    const page = await context.newPage();
    await context.setExtraHTTPHeaders({ "X-Composer-Verification": "1" });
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
    await page.locator("[data-undo-hello]").click();
    assert.equal(await greeting.inputValue(), draft.title);
    assert.equal(await page.locator("[data-intro]").inputValue(), draft.intro);
    assert.equal(
      await page.locator("select[data-appearance]").inputValue(),
      draft.theme,
    );
    assert(await greeting.evaluate((el) => document.activeElement === el));
    for (const [theme, title] of [
      ["daylight", "Field notes"],
      ["midnight", "Night radio"],
    ]) {
      const example = page.locator(`[data-example="${theme}"]`);
      if (width < 500) await example.tap();
      else await example.click();
      assert.equal(await greeting.inputValue(), title);
      assert.equal(
        await page.locator(".hello-preview").getAttribute("data-appearance"),
        theme,
      );
    }
    if (process.env.CAPTURE) {
      await page
        .locator(".try-hello")
        .screenshot({ path: process.env.CAPTURE + width + "examples.jpg" });
      if (width === 1440)
        await file.saveAs(process.env.CAPTURE + "config.json");
    }
    const picker = page.locator("[data-open-hello]");
    for (const bad of [
      "oops",
      JSON.stringify({ ...draft, title: "x".repeat(81) }),
      JSON.stringify({ ...draft, theme: "system" }),
      JSON.stringify({ ...draft, extra: 1 }),
    ]) {
      await picker.setInputFiles({
        name: "config.json",
        mimeType: "application/json",
        buffer: Buffer.from(bad),
      });
      await page
        .getByText("Your draft is unchanged.", { exact: false })
        .waitFor({ timeout: 3000 });
      assert.equal(await greeting.inputValue(), "Night radio");
    }
    await picker.setInputFiles(await file.path());
    await page
      .getByText("Opened in this tab.", { exact: false })
      .waitFor({ timeout: 3000 });
    assert.equal(await greeting.inputValue(), draft.title);
    assert.equal(await page.locator("[data-intro]").inputValue(), draft.intro);
    assert.equal(await page.locator("h1").textContent(), live);
    await page.locator("[data-undo-hello]").click();
    assert.equal(await greeting.inputValue(), "Night radio");
    assert(await page.locator("[data-undo-hello]").isHidden());
    const key = "hello:draft:1:/";
    const saved = () => page.evaluate((k) => localStorage.getItem(k), key);
    const keep = page.locator("[data-keep-hello]");
    const clear = page.locator("[data-clear-hello]");
    const note = page.locator("[data-draft-note]");
    assert.equal(await saved(), null);
    await picker.setInputFiles(await file.path());
    await page.getByText("Opened in this tab.", { exact: false }).waitFor();
    const title = "A revised greeting";
    const intro = "A new beginning.\n" + "W".repeat(100);
    await greeting.fill(title);
    await page.fill("[data-intro]", intro);
    if (width === 1440) await page.click("#reader-theme");
    await keep.focus();
    await page.keyboard.press("Enter");
    assert.deepEqual(JSON.parse(await saved()), { ...draft, title, intro });
    await page.reload();
    assert.equal(await greeting.inputValue(), title);
    assert.equal(await page.inputValue("[data-intro]"), intro);
    assert.equal(await page.inputValue("[data-appearance]"), draft.theme);
    assert.equal(await page.textContent("h1"), live);
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
      0,
    );
    if (process.env.CAPTURE)
      await page
        .locator(".try-hello")
        .screenshot({ path: process.env.CAPTURE + width + "saved.jpg" });
    await page.locator('[data-example="midnight"]').click();
    assert.match(await note.textContent(), /unsaved/);
    await page.reload();
    assert.equal(await greeting.inputValue(), title);
    const other = await page.context().newPage();
    await other.goto(origin);
    await other.fill("[data-greeting]", "Second version");
    await other.click("[data-keep-hello]");
    await page.waitForFunction(() =>
      document.querySelector("[data-draft-note]").textContent.includes("Another tab"),
    );
    assert(await keep.isDisabled());
    assert(await clear.isDisabled());
    assert(await save.isEnabled());
    assert.equal(await greeting.inputValue(), title);
    await other.fill("[data-greeting]", title);
    await other.click("[data-keep-hello]");
    await page.waitForFunction(() =>
      !document.querySelector("[data-keep-hello]").disabled,
    );
    assert.equal(await greeting.inputValue(), title);
    assert(await clear.isEnabled());
    await other.close();
    await page.reload();
    await clear.click();
    assert.equal(await saved(), null);
    assert.equal(await greeting.inputValue(), title);
    await page.reload();
    assert.equal(await greeting.inputValue(), live);
    await page.evaluate((k) => localStorage.setItem(k, "{}"), key);
    await page.reload();
    assert.equal(await greeting.inputValue(), live);
    assert.ok(await keep.isDisabled());
    await clear.click();
    assert.equal(await saved(), null);
    await page.evaluate((k) => localStorage.setItem(k, "{}"), key);
    await keep.click();
    assert.match(await note.textContent(), /Another tab/);
    assert.equal(await saved(), "{}");
    await page.reload();
    await clear.click();
    await page.evaluate(() => {
      Storage.prototype.setItem = () => {
        throw new Error("denied");
      };
    });
    await keep.click();
    assert.match(await note.textContent(), /Couldn’t save/);
    assert.ok(await save.isEnabled());
    // A cached page missing one editor control must still let readers check the build.
    await page.route(origin, async (route) => {
      const response = await route.fetch();
      const body = (await response.text()).replace(
        "data-undo-hello",
        "data-old-undo",
      );
      await route.fulfill({ response, body });
    });
    await page.goto(origin);
    assert(await page.locator(".try-hello").isHidden());
    assert(await page.locator(".try-link").isHidden());
    await page.locator("[data-check-build]").click({ timeout: 5000 });
    await page
      .getByRole("button", { name: "Check again" })
      .waitFor({ timeout: 5000 });
    assert.deepEqual(errors, []);
    console.log(width, "preview, validation, JSON round trip and reset passed");
  } finally {
    await browser.close();
  }
}
