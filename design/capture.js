const { chromium } = require("playwright");
const EXEC = "/workspace/.tools/chrome/chrome-headless-shell-linux64/chrome-headless-shell";
const URL = process.env.APP_URL || "http://127.0.0.1:4321/";
const OUT = process.env.OUT_DIR || "/workspace/downloads/uyouni-consulting";

async function settle(page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(700);
}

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
  await page.waitForTimeout(800);
}

(async () => {
  const browser = await chromium.launch({
    executablePath: EXEC,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none", "--force-color-profile=srgb"],
  });
  const errors = [];

  // ---------- desktop ----------
  const desk = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: "ko-KR", timezoneId: "Asia/Seoul" });
  const p = await desk.newPage();
  p.on("pageerror", (e) => errors.push("desktop:" + String(e)));
  await p.goto(URL, { waitUntil: "networkidle" });
  await settle(p);
  await p.screenshot({ path: `${OUT}/01-desktop-hero.png` });

  for (const [sel, file] of [["#areas", "02-desktop-areas.png"], ["#process", "03-desktop-process.png"], ["#contact", "04-desktop-contact.png"]]) {
    await p.locator(sel).scrollIntoViewIfNeeded();
    await p.waitForTimeout(750);
    await p.screenshot({ path: `${OUT}/${file}` });
  }

  // filled form + validation state
  await p.evaluate(() => window.scrollTo(0, document.querySelector("#contact").offsetTop - 40));
  await p.waitForTimeout(400);
  await p.fill("#name", "김서연");
  await p.selectOption("#role", "원장");
  await p.check('input[name="현재상태"][value="운영 중"]');
  await p.fill("#region", "서울 강남");
  await p.fill("#phone", "010-2345-6789");
  await p.fill("#email", "seoyeon@example.com");
  await p.fill("#message", "2월 오픈 예정인 피부과입니다. 시술 가격대와 상담실 동선을 어떻게 잡을지, 상담 시 가격 안내 문장도 함께 정리하고 싶습니다.");
  await p.waitForTimeout(300);
  await p.locator(".form-panel").scrollIntoViewIfNeeded();
  await p.waitForTimeout(400);
  await p.screenshot({ path: `${OUT}/09-desktop-form-filled.png` });

  // submit with mocked backend → success panel
  await p.route("**/formsubmit.co/**", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: "true", message: "OK" }) })
  );
  await p.check("#agree");
  await p.click("#submit-btn");
  await p.waitForTimeout(1200);
  await p.screenshot({ path: `${OUT}/10-desktop-form-success.png` });
  await p.unroute("**/formsubmit.co/**");

  // error state (fresh page, submit empty)
  const p2 = await desk.newPage();
  await p2.goto(URL + "#contact", { waitUntil: "networkidle" });
  await settle(p2);
  await p2.click("#submit-btn");
  await p2.waitForTimeout(700);
  await p2.locator(".form-panel").scrollIntoViewIfNeeded();
  await p2.waitForTimeout(400);
  await p2.screenshot({ path: `${OUT}/11-desktop-form-error.png` });

  // full page
  await p.evaluate(() => window.scrollTo(0, 0));
  await revealAll(p);
  await p.screenshot({ path: `${OUT}/05-desktop-full.png`, fullPage: true, timeout: 90000 });
  console.log("desktop height", await p.evaluate(() => document.documentElement.scrollHeight));

  // ---------- mobile ----------
  const mob = await browser.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
    locale: "ko-KR", timezoneId: "Asia/Seoul",
  });
  const m = await mob.newPage();
  m.on("pageerror", (e) => errors.push("mobile:" + String(e)));
  await m.goto(URL, { waitUntil: "networkidle" });
  await settle(m);
  await m.screenshot({ path: `${OUT}/06-mobile-hero.png` });
  await m.locator("#areas").scrollIntoViewIfNeeded();
  await m.waitForTimeout(600);
  await m.screenshot({ path: `${OUT}/07-mobile-areas.png` });
  await m.locator("#contact").scrollIntoViewIfNeeded();
  await m.waitForTimeout(600);
  await m.screenshot({ path: `${OUT}/08-mobile-form.png` });

  console.log("errors", JSON.stringify(errors));
  await browser.close();
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
