const { chromium } = require("playwright");
const EXEC = "/workspace/.tools/chrome/chrome-headless-shell-linux64/chrome-headless-shell";
const URL = process.env.APP_URL || "http://127.0.0.1:4321/";
const OUT = process.env.OUT_DIR || "/workspace/downloads/uyouni-consulting";

async function revealAll(page) {
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = "auto";
    document.documentElement.classList.remove("js");
    const h = document.documentElement.scrollHeight;
    for (let y = 0; y < h; y += 400) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(900);
}

(async () => {
  const browser = await chromium.launch({
    executablePath: EXEC,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none", "--force-color-profile=srgb"],
  });

  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: "ko-KR", timezoneId: "Asia/Seoul" });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e)));
  await p.goto(URL, { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(700);
  await p.screenshot({ path: `${OUT}/01-desktop-hero.png` });
  await revealAll(p);
  await p.screenshot({ path: `${OUT}/05-desktop-full.png`, fullPage: true, timeout: 90000 });

  const mctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true,
    locale: "ko-KR", timezoneId: "Asia/Seoul",
  });
  const m = await mctx.newPage();
  m.on("pageerror", (e) => errors.push("m:" + String(e)));
  await m.goto(URL, { waitUntil: "networkidle" });
  await m.evaluate(() => document.fonts.ready);
  await revealAll(m);
  await m.addStyleTag({ content: ".mobile-cta{display:none !important}" });
  await m.waitForTimeout(300);
  await m.screenshot({ path: `${OUT}/08-mobile-full.png`, fullPage: true, timeout: 90000 });
  console.log("mobile height", await m.evaluate(() => document.documentElement.scrollHeight), "errors", JSON.stringify(errors));
  await browser.close();
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
