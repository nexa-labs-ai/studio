const { chromium } = require("@playwright/test");
(async () => {
  const b = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 960 } });
    p.on("pageerror", (err) => console.log("page error", String(err)));
    p.on("console", (msg) => {
      if (msg.type() === "error") console.log(msg.text().slice(0, 400));
    });
    await p.goto("http://127.0.0.1:3000", { timeout: 65000 });
    await p.locator("h1").first().waitFor();
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(500);
    console.log((await p.locator("body").innerText()).slice(0, 350));
    for (const w of [1440, 1280, 390]) {
      await p.setViewportSize({ width: w, height: w === 390 ? 844 : 960 });
      await p.waitForTimeout(300);
      await p.screenshot({ path: ".qa/home" + w + ".png" });
    }
  } finally {
    await b.close();
  }
})();
