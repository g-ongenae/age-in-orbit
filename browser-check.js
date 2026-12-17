import { chromium, firefox } from "playwright";
import assert from "node:assert/strict";
for (const engine of [chromium, firefox]) {
  const browser = await engine.launch(
    engine === chromium
      ? { executablePath: process.env.CHROMIUM || "/usr/bin/chromium" }
      : {},
  );
  try {
    const p = await browser.newPage({ timezoneId: "Europe/Paris" });
    const errors = [];
    p.on("pageerror", (err) => errors.push(err.message));
    await p.goto(process.env.URL || "http://127.0.0.1:4325/");
    await p.locator("#edit").click();
    await p.locator("#date").fill("2000-02-29");
    await p.locator("#time").fill("14:37");
    await p.locator("#birthForm .primary").click();
    await p.locator("#editor").waitFor({ state: "hidden" });
    await p.reload();
    assert.match(await p.locator("#dateLabel").innerText(), /February 29/);
    const seconds = () => p.locator("#n0").innerText();
    const first = await seconds();
    await p.waitForTimeout(1200);
    assert.notEqual(await seconds(), first);
    await p.locator("#live").click();
    const frozen = await seconds();
    await p.waitForTimeout(1200);
    assert.equal(await seconds(), frozen);
    await p.locator("#live").click();
    await p.locator("#info").click();
    await p.locator("#about button").click();
    for (const width of [1280, 768, 390, 320]) {
      await p.setViewportSize({ width, height: 820 });
      for (const [view, count] of [
        ["space", 8],
        ["prime", 5],
        ["time", 9],
      ]) {
        await p
          .locator('[data-view="' + view + '"]')
          .first()
          .click();
        assert.equal(await p.locator("article").count(), count);
        assert.equal(
          await p.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          ),
          false,
        );
      }
    }
    assert.deepEqual(errors, []);
    console.log(engine.name(), browser.version(), "passed");
  } finally {
    await browser.close();
  }
}
