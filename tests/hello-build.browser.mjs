import assert from "node:assert/strict";
const { chromium, webkit } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const origin = new URL(process.argv[2] || "http://localhost:4497").origin;

for (const [engine, width] of [
  [chromium, 1440],
  [webkit, 390],
  [chromium, 320],
]) {
  const browser = await engine.launch();
  const page = await browser.newPage({
    viewport: { width, height: 844 },
    reducedMotion: "reduce",
    isMobile: width < 500,
    hasTouch: width < 500,
    ...(process.env.CAPTURE
      ? {
          recordVideo: {
            dir: process.env.CAPTURE,
            size: { width, height: 844 },
          },
        }
      : {}),
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const tap = (selector) =>
    width < 500 ? page.locator(selector).tap() : page.locator(selector).click();
  try {
    await page.goto(origin);
    const build = await (await page.request.get(origin + "/build.json")).json();
    assert.equal(
      await page.locator("[data-page-commit]").textContent(),
      build.commit,
    );
    assert.equal(await page.locator("h1").textContent(), build.title);
    await tap(".try-link");
    await tap('[data-example="midnight"]');
    const greeting = page.getByRole("textbox", { name: "Greeting" });
    const text = "Night radio at the pier";
    await greeting.fill(text);
    const check = page.locator("[data-check-build]");
    const result = page.locator("[data-build-result]");
    await tap(".steps a");
    await page.locator("#build-proof:focus").waitFor();
    if (width >= 500) {
      await page.keyboard.press("Tab");
      assert(await check.evaluate((n) => n === document.activeElement));
    }
    const url = origin + "/build.json";
    const intercept = page.waitForRequest(url);
    await page.route(url, (route) => route.abort("internetdisconnected"), {
      times: 1,
    });
    await tap("[data-check-build]");
    assert.equal((await intercept).method(), "GET");
    await page.getByRole("button", { name: "Retry build check" }).waitFor();
    assert.match(await result.innerText(), /unchanged/);
    for (const patch of [
      { title: "A changed greeting" },
      { commit: "b".repeat(40) },
    ]) {
      await page.route(
        url,
        (route) => route.fulfill({ json: { ...build, ...patch } }),
        { times: 1 },
      );
      await tap("[data-check-build]");
      await result.getByText(/differs/).waitFor();
    }
    await tap("[data-check-build]");
    await result
      .getByText(
        build.commit === "development"
          ? /development build/
          : /full commit match/,
      )
      .waitFor();
    assert((await result.innerText()).includes(new URL(origin).host));
    assert.equal(await greeting.inputValue(), text);
    const solid = page.getByRole("button", { name: "Solid", exact: true });
    const top = () =>
      greeting.evaluate((n) => n.getBoundingClientRect().top + scrollY);
    const before = await top();
    await solid.click();
    assert(Math.abs(before - (await top())) < 2);
    await tap("#reader-theme");
    await page.reload();
    assert.equal(await solid.getAttribute("aria-pressed"), "true");
    for (const selector of [
      ".app-tools",
      ".first-signal-actions",
      ".hello-save",
    ]) {
      assert.equal(
        await page
          .locator(selector)
          .evaluate((n) => getComputedStyle(n).backdropFilter || "none"),
        "none",
      );
    }
    await tap("[data-open-apps]");
    await page.getByRole("searchbox").fill("missing-example-234");
    await page.keyboard.press("Escape");
    await page.locator("[data-open-apps]:focus").waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await tap("#build-proof a");
    await page.waitForURL(url);
    assert.deepEqual(
      JSON.parse(await page.locator("body").textContent()),
      build,
    );
    await page.goBack();
    await check.waitFor();
    assert.deepEqual(errors, []);
    console.log(
      width,
      build.commit,
      "recovery, same-page proof, Solid, launcher and raw identity passed",
    );
  } finally {
    await page.close();
    if (page.video())
      await page.video().saveAs(process.env.CAPTURE + "/" + width + ".webm");
    await browser.close();
  }
}
