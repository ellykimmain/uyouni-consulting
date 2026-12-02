const { chromium } = require("playwright");
const EXEC = "/workspace/.tools/chrome/chrome-headless-shell-linux64/chrome-headless-shell";
const OUT = "/workspace/downloads/uyouni-consulting";
(async () => {
  const b = await chromium.launch({ executablePath: EXEC, args: ["--no-sandbox", "--font-render-hinting=none", "--force-color-profile=srgb"] });
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 }, locale: "ko-KR" });
  await p.goto("http://127.0.0.1:4321/", { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; const y = document.querySelector("#contact").offsetTop - 70; window.scrollTo(0, y); });
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${OUT}/04-desktop-contact.png` });

  await p.fill("#name", "김서연");
  await p.selectOption("#role", "원장");
  await p.check('input[name="현재상태"][value="운영 중"]');
  await p.fill("#region", "서울 강남");
  await p.fill("#phone", "010-2345-6789");
  await p.fill("#email", "seoyeon@example.com");
  await p.fill("#message", "2월 오픈 예정인 피부과입니다. 시술 가격대와 상담실 동선을 어떻게 잡을지, 상담 시 가격 안내 문장도 함께 정리하고 싶습니다.");
  await p.check("#agree");
  await p.waitForTimeout(500);
  await p.screenshot({ path: `${OUT}/09-desktop-form-filled.png` });
  await b.close();
})();
