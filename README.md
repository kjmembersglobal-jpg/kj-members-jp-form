# KJ MEMBERS｜日本人女性 無料相談予約フォーム Web App

한국인 남성 × 일본인 여성 전문 결혼정보회사 **KJ MEMBERS** 일본판 무료 상담 신청 웹앱입니다.  
빌드 도구 없이 정적 프론트엔드(`HTML / CSS / JS`) + Vercel Serverless Function(`api/submit.js`) + Google Sheets(Google Apps Script) 구조로 동작합니다.

---

## 파일 구성

- `index.html` — 5단계 일본어 상담 신청 폼 및 완료 화면
- `styles.css` — 모바일 우선 반응형 디자인 (노토 세리프/산스 JP 적용)
- `app.js` — 단계별 유효성 검사, 진행률 표시, 임시저장(`localStorage`), API 전송
- `api/submit.js` — Vercel Serverless Function (입력값 서버 검증 후 Google Sheets로 전달)
- `google-apps-script/Code.gs` — Google Sheets 헤더 자동 생성 및 데이터 저장용 Apps Script
- `vercel.json`, `package.json`, `.env.example`, `.gitignore`

---

## 1단계: Google Sheets 백엔드 구축 (약 3분)

1. [Google Sheets](https://sheets.google.com)에서 새 스프레드시트를 만듭니다.
2. 상단 메뉴 **확장 프로그램 → Apps Script**를 클릭합니다.
3. 기본 코드를 지우고 이 저장소의 [`google-apps-script/Code.gs`](google-apps-script/Code.gs) 내용을 전체 복사해 붙여넣고 저장(`Ctrl+S`)합니다.
   - *(선택)* 신청 알림 이메일을 받고 싶다면 상단의 `ADMIN_NOTIFY_EMAIL`에 수신할 이메일을 입력하세요.
4. 상단 함수 선택에서 **`setupSpreadsheet`**를 선택하고 **실행**을 누릅니다. (권한 승인 팝업이 나오면 허용)
   - 스프레드시트 이름이 `KJ MEMBERS｜日本人女性 無料相談予約管理`로 바뀌고 `相談予約一覧` 시트에 33개 헤더가 자동 생성됩니다.
5. 우측 상단 **배포 → 새 배포**를 클릭합니다.
   - 유형: **웹 앱**
   - 다음 사용자 권한으로 실행: **나(본인)**
   - 액세스 권한이 있는 사용자: **모든 사용자**
6. 배포 후 생성된 **웹 앱 URL**(`https://script.google.com/macros/s/.../exec`)을 복사해 둡니다.

---

## 2단계: GitHub에 저장

현재 PC에 Git이 설치되어 있지 않다면 GitHub 웹사이트에서 바로 업로드하거나 Git 설치 후 푸시할 수 있습니다.

### 방법 A: GitHub 웹에서 업로드 (가장 간단)
1. [GitHub](https://github.com/new)에서 새 리포지토리(예: `kj-members-jp-form`)를 생성합니다.
2. **uploading an existing file**을 클릭해 이 폴더의 모든 파일(`api/`, `google-apps-script/`, `index.html`, `styles.css`, `app.js`, `package.json`, `vercel.json`, `README.md`)을 드래그 앤 드롭하고 **Commit changes**를 누릅니다.

### 방법 B: Git CLI 사용 시
```bash
git init
git add .
git commit -m "Initial commit: KJ MEMBERS JP consultation web app"
git branch -M main
git remote add origin https://github.com/<your-username>/kj-members-jp-form.git
git push -u origin main
```

---

## 3단계: Vercel로 배포

1. [Vercel](https://vercel.com/new)에 로그인 후 **Import Git Repository**에서 방금 만든 GitHub 리포지토리를 선택합니다.
2. **Environment Variables** 섹션을 열고 아래 환경변수를 추가합니다.
   - **Name**: `GAS_WEBHOOK_URL`
   - **Value**: 1단계에서 복사한 Google Apps Script 웹 앱 URL
3. **Deploy**를 클릭합니다.
4. 배포 완료 후 발급된 도메인(`https://xxx.vercel.app`)으로 접속해 테스트 신청을 진행하고, Google Sheets `相談予約一覧` 시트에 행이 정상 추가되는지 확인합니다.
