# 유와이(uy.) 병원 컨설팅 랜딩페이지

브랜드 디렉터 유와이(uy.)의 병원 브랜딩·상담·동선 컨설팅 **문의 랜딩페이지**입니다.
순수 정적 사이트(HTML/CSS/JS)라 빌드 없이 Vercel에 바로 올릴 수 있습니다.
UI는 미스트 캔버스 위에 반투명 유리 패널을 얹은 **리퀴드 글래스(Liquid Glass)** 톤입니다(2026-12-17 전면 리디자인).

```
uyouni-consulting/
├── index.html              랜딩페이지 (전체 한 페이지)
├── columns/                칼럼 아카이브(/columns)와 개별 칼럼 (clean URL)
│   ├── index.html          → /columns
│   ├── seo-aeo-checklist.html      → /columns/seo-aeo-checklist (1편)
│   ├── ai-search-structure.html    → /columns/ai-search-structure (2편)
│   └── hospital-b2a-marketing.html → /columns/hospital-b2a-marketing (3편)
├── sitemap.xml · robots.txt · llms.txt
├── vercel.json             Vercel 정적 배포 설정 (cleanUrls)
├── assets/
│   ├── css/style.css       랜딩 스타일
│   ├── css/columns.css     칼럼 아카이브·본문 스타일
│   ├── js/main.js          폼 검증 · FormSubmit 전송 · 성공/실패 화면
│   └── img/                hero/desk 사진(jpg·webp), favicon(uy.), columns/ 칼럼 표지·도식
└── design/                 (배포와 무관) 스크린샷 캡처 스크립트
```

## 칼럼

- 네이버 블로그 `uyouniverse`의 AI 검색 연재 3편을 옮긴 정적 페이지입니다. 각 글은 `Article` + `BreadcrumbList` JSON-LD, 자체 canonical, OpenGraph/Twitter 메타를 갖습니다.
- 원문: 1편 `/224521573129` (2026-12-19), 2편 `/224529393134` (2026-12-24), 3편 `/224531417142` (2026-12-26).
- 새 칼럼을 추가할 때는 `columns/<slug>.html`을 만들고 `sitemap.xml`·`llms.txt`, `/columns` 카드 목록에 더합니다.

## 문의 폼

- 전송: **FormSubmit AJAX** → `https://formsubmit.co/ajax/ellykimmain@gmail.com`
- 수신: `ellykimmain@gmail.com` (활성화 완료, 2026-12-02 테스트 전송 확인)
- 항목: 성함 / 직책 / 현재 상태(개설 예정·운영 중) / 지역 / 연락처 / 이메일 / 문의 내용 / 개인정보 동의
  - 병원명 필드는 받지 않습니다(초기 문의 부담 완화, 2026-12-02 지시 반영).
- 전송 실패 시: 화면에 실패 안내와 함께 같은 내용이 채워진 `mailto:` 링크 + 주소 복사 버튼을 제공합니다.
- FormSubmit은 **도메인 단위로 활성화**됩니다. 지금은 `https://uyouni-consulting.vercel.app/` 기준으로 활성화되어 있어,
  다른 도메인에 배포하면 첫 전송 때 `submissions@formsubmit.co`에서 활성화 메일이 한 번 더 올 수 있습니다(링크 한 번 누르면 끝).

## 배포 (Vercel · 무료)

### 1) GitHub에 올리기
```bash
cd uyouni-consulting
git init -b main
git add -A && git commit -m "병원 컨설팅 랜딩페이지"
git remote add origin https://github.com/ellykimmain/uyouni-consulting.git
git push -u origin main
```

### 2) Vercel에 연결
1. vercel.com → **Add New → Project** → 위 저장소 Import
2. Framework Preset **Other**, Build Command 없음, Output Directory `.` (그대로 두면 됨)
3. Deploy → `https://uyouni-consulting.vercel.app` 형태의 주소 발급

CLI로 하려면:
```bash
npx vercel --prod        # 프로젝트 루트(uyouni-consulting)에서 실행
```

## 블로그 배너

`downloads/blog/uyouni-consulting-banner.png` (1200×600, 2x 원본은 `...@2x.png`)
네이버 블로그 본문 하단에 넣고, 이미지에 **랜딩페이지 주소 링크**를 걸면 됩니다.

## 수정할 때

- 색·타이포·유리 질감: `assets/css/style.css` 상단 `:root` 변수(`--glass-*`, `--brass`, `--canvas`)
- 문구: `index.html` (섹션별 주석으로 구분)
- 브랜드 마크: 헤더 `.brand-mark`·히어로 `.hero-monogram`(uy.) / 파비콘 `assets/img/favicon.svg`
- 개인정보 수집 문구는 초안입니다. 실제 운영 정책에 맞게 `#consent-detail` 안의 내용을 확인해 주세요.

## 로컬 확인

```bash
cd uyouni-consulting
python3 -m http.server 4321
# http://127.0.0.1:4321/
```
