# 행동관찰기록장 도우미

2019 개정 누리과정 기반으로, 유치원 원아의 특성 키워드를 입력하면 신체운동·건강 / 의사소통 / 사회관계 / 자연탐구 / 예술경험 5개 영역과 총평을 전문적인 문장으로 생성해주는 도구입니다.

## 로컬 개발

```bash
npm install
npm run dev
```

`http://localhost:3000` 접속.

## 환경변수

`.env.example`을 참고해 `.env.local`을 만드세요.

| 변수 | 설명 |
| --- | --- |
| `GEMINI_API_KEY` | [aistudio.google.com/apikey](https://aistudio.google.com/apikey)에서 무료로 발급하는 Gemini API 키. 없으면 생성 기능이 동작하지 않습니다. |
| `DATABASE_URL` | Neon 등 Postgres 연결 문자열. 저장 모드(원아 기록 저장/조회)에 필요합니다. |
| `SESSION_SECRET` | 로그인 세션 서명용 랜덤 문자열. `openssl rand -base64 32` 등으로 생성. |

저장 모드는 교사별 개인 계정(아이디+비밀번호)으로 보호됩니다. `/login`에서 "계정 만들기"로 각자 아이디와 비밀번호를 직접 정해서 계정을 만들고, 그 계정으로 로그인한 사람만 자신이 저장한 원아 기록을 볼 수 있습니다 (다른 사람 계정의 기록은 절대 보이지 않습니다). 비밀번호는 DB에 bcrypt 해시로 저장되며, `/records`에서 "비밀번호 변경"으로 바꿀 수 있습니다.

## DB 마이그레이션

Neon 등에서 Postgres 데이터베이스를 만들고 `DATABASE_URL`을 설정한 뒤:

```bash
npx prisma migrate dev --name init
```

배포 환경에서는:

```bash
npx prisma migrate deploy
```

## Vercel 배포

1. 이 프로젝트를 GitHub 저장소로 푸시합니다.
2. [vercel.com](https://vercel.com)에서 저장소를 Import 합니다.
3. 프로젝트 설정의 Environment Variables에 위 3개 값을 등록합니다 (Production/Preview 모두).
4. 배포가 끝나면 Neon 데이터베이스에 대해 `npx prisma migrate deploy`를 한 번 실행해 테이블을 생성합니다 (로컬에서 `DATABASE_URL`을 배포용으로 바꿔서 실행하거나, Vercel의 배포 후 커맨드로 연결).
5. 배포된 URL로 접속해 1회성 모드와 저장 모드(비밀번호 입력) 모두 정상 동작하는지 확인합니다.

## 두 가지 사용 모드

- **1회성 모드** (`/generate`): 비밀번호 없이 바로 입력·생성·복사/Word 내보내기. 저장되지 않습니다.
- **저장 모드** (`/login` → `/records`): 개인 계정으로 보호되며, 원아별 기록을 저장하고 다시 불러와 수정할 수 있습니다. 계정마다 기록이 완전히 분리되어 다른 사람의 기록은 볼 수 없습니다.
