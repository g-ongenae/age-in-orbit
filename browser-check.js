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
    await p.clock.install({ time: new Date("2026-12-17T12:00:00Z") });
    const errors = [];
    p.on("pageerror", (err) => errors.push(err.message));
    await p.goto(process.env.URL || "http://127.0.0.1:4325/");
    const tip = p.locator("#milestoneTip");
    await p.clock.fastForward(50000);
    assert.equal(await tip.isVisible(), false);
    await p.clock.fastForward(10000);
    assert.ok(await tip.isVisible());
    await p.locator("article").first().hover();
    assert.equal(await tip.isVisible(), false);
    await p.locator("#edit").click();
    await p.locator("#date").fill("2000-02-29");
    await p.locator("#time").fill("14:37");
    await p.locator("#birthForm .primary").click();
    await p.locator("#editor").waitFor({ state: "hidden" });
    await p.reload();
    await p.clock.fastForward(61000);
    assert.equal(await tip.isVisible(), false);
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
    const days = p.locator("article").nth(3);
    await p.mouse.move(0, 0);
    assert.equal(await days.locator(".target").isVisible(), false);
    assert.equal(await days.locator(".hint").isVisible(), false);
    await days.hover();
    assert.ok(await days.locator(".target").isVisible());
    assert.match(await days.locator(".target").innerText(), /10,000 days/);
    assert.match(await days.locator(".hint").innerText(), /^in /);
    await days.click();
    assert.ok(await days.locator(".hint").isVisible());
    await p.keyboard.press("Escape");
    assert.equal(await days.locator(".target").isVisible(), false);
    assert.equal(await days.locator(".hint").isVisible(), false);
    await p.mouse.move(0, 0);
    await p.locator("#live").focus();
    await p.keyboard.press("Tab");
    assert.ok(await p.locator(".hint").first().isVisible());
    await p.locator("#info").click();
    await p.locator("#about button").click();
    for (const width of [1280, 768, 390, 320]) {
      await p.setViewportSize({ width, height: 820 });
      for (const [view, count] of [
        ["space", 8],
        ["math", 5],
        ["time", 9],
      ]) {
        await p
          .locator('[data-view="' + view + '"]')
          .first()
          .click();
        assert.equal(await p.locator("article").count(), count);
        const tile = p.locator("article").last();
        const height = (await tile.boundingBox()).height;
        await tile.hover();
        assert.ok(await tile.locator(".target").isVisible());
        assert.ok(await tile.locator(".hint").isVisible());
        assert.ok(Math.abs((await tile.boundingBox()).height - height) < 0.1);
        if (view === "space")
          assert.equal(
            await tile.locator(".target").innerText(),
            "1 Neptune year",
          );
        assert.equal(
          await p.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          ),
          false,
        );
      }
    }
    await p.getByRole("button", { name: "Math years" }).click();
    for (const [date, count] of [
      ["1990-01-01", 8],
      ["2025-12-31", 1],
      ["2026-01-01", 0],
    ]) {
      await p.locator("#edit").click();
      await p.locator("#date").fill(date);
      await p.locator("#birthForm .primary").click();
      await p.locator("#editor").waitFor({ state: "hidden" });
      assert.equal(await p.locator("article").count(), count);
      assert.equal(await p.locator("#live").isVisible(), false);
      if (count === 8) {
        assert.match(await p.locator("#mathIntro").innerText(), /1990–2026/);
        assert.deepEqual(
          await p
            .locator("article strong")
            .evaluateAll((nodes) => nodes.map((n) => n.firstChild.textContent)),
          ["12", "11", "7", "6", "3", "3", "2", "2"],
        );
      }
      if (count === 1)
        assert.deepEqual(await p.locator(".years li").allTextContents(), [
          "2025",
          "2026",
        ]);
      if (!count)
        assert.match(
          await p.locator("#mathIntro").innerText(),
          /No repeats yet/,
        );
    }
    const mobile = await browser.newPage({
      hasTouch: true,
      viewport: { width: 390, height: 844 },
    });
    await mobile.clock.install();
    await mobile.goto(p.url());
    const touchTile = mobile.locator("article").nth(3);
    assert.equal(await touchTile.locator(".target").isVisible(), false);
    await touchTile.tap();
    assert.ok(await touchTile.locator(".target").isVisible());
    assert.ok(await touchTile.locator(".hint").isVisible());
    await touchTile.tap();
    assert.equal(await touchTile.locator(".target").isVisible(), false);
    assert.equal(await touchTile.locator(".hint").isVisible(), false);
    await mobile.clock.fastForward(61000);
    assert.equal(await mobile.locator("#milestoneTip").isVisible(), false);
    await mobile.close();
    assert.deepEqual(errors, []);
    console.log(engine.name(), browser.version(), "passed");
  } finally {
    await browser.close();
  }
}
