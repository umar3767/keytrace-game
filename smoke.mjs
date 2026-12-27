import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { existsSync } from "node:fs";

const url = process.argv[2] || "http://localhost:4173/keytrace-game/";
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    (existsSync("/usr/bin/chromium")
      ? "/usr/bin/chromium"
      : "/usr/bin/google-chrome"),
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const [width, height, touch] of [
    [1280, 720, false],
    [390, 844, true],
    [844, 390, true],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: touch,
      isMobile: touch,
      reducedMotion: touch ? "reduce" : "no-preference",
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(30000);
    await page.goto(url);
    const click = async (locator) => (touch ? locator.tap() : locator.click());
    const button = (name) => page.getByRole("button", { name, exact: true });
    const checkSize = async () => {
      assert.ok(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.documentElement.scrollHeight <= innerHeight + 1,
        ),
      );
      const box = await page.locator("canvas").boundingBox();
      assert.ok(box.width > 200 && box.height > 120);
    };
    await page.locator(".panel .primary:enabled").waitFor();
    await checkSize();
    await click(button("Как играть"));
    await click(button("Понятно"));
    await click(button("Выключить звук"));
    // Use a repeatable draw without adding any test endpoints to the game.
    await page.evaluate(() => {
      Math.random = () => 0.0001;
    });
    await click(button("Начать игру"));
    const input = page.getByRole("textbox");
    assert.equal(await input.count(), 0);
    assert.ok(
      !(await page.locator("body").innerText()).toLowerCase().includes("кот"),
    );
    await input.waitFor();
    await checkSize();
    if (!touch) {
      for (let i = 0; i < 5; i++) {
        await click(page.locator(".replay"));
        await input.waitFor();
      }
      assert.ok(await page.locator(".replay").isDisabled());
    }
    await click(input);
    await input.fill(height === 390 ? "ко" : "  КОТ  ");
    if (touch) await click(button("Ответить"));
    else await input.press("Enter");
    await page.locator(".actions").waitFor();
    assert.equal(await page.locator(".panel p b").innerText(), "кот");
    assert.equal(
      await page.locator(".stats b").last().innerText(),
      height === 390 ? "0" : touch ? "100" : "10",
    );
    await checkSize();
    await click(button("Новая игра"));
    await button("Начать игру").waitFor();
    assert.equal(await page.locator(".stats b").last().innerText(), "0");
    assert.deepEqual(errors, []);
    await page.close();
    console.log(width, height, "OK");
  }
} finally {
  await browser.close();
}
