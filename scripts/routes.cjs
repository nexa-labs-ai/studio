const { chromium } = require("@playwright/test");
(async () => {
  const b = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await b.newPage({ viewport: { width: 1330, height: 890 } });
    p.on("pageerror", console.log);
    for (let [i, path] of [
      "Projects/pulse/Overview",
      "Asset library",
      "Onboarding",
      "Home",
      "Intel Lab",
      "Projects/pulse/Chat",
    ].entries()) {
      await p.goto("http://127.0.0.1:3000/#" + path);
      await p.locator("main").waitFor();
      if (i === 3) await p.getByRole("button", { name: "New project" }).click();
      await p.waitForTimeout(1250);
      await p.screenshot({ path: ".qa/path" + i + ".png" });
    }
  } finally {
    await b.close();
  }
})();
