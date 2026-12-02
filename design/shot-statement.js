const { chromium } = require("playwright");
const EXEC = "/workspace/.tools/chrome/chrome-headless-shell-linux64/chrome-headless-shell";
(async () => {
  const browser = await chromium.launch({ executablePath: EXEC, args: ["--no-sandbox", "--font-render-hinting=none", "--force-color-profile=srgb"] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: "ko-KR" });
  const p = await ctx.newPage();
  await p.goto("http://127.0.0.1:4321/", { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(600);
  await p.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; window.scrollTo(0, 640); });
  await p.waitForTimeout(900);
  await p.screenshot({ path: "/workspace/downloads/uyouni-consulting/12-desktop-statement.png" });
  await browser.close();
})();
