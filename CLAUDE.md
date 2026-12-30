# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 현재 상태

로드맵 2단계(DB와 분류 카탈로그)까지 진행됐다. 아이디어 데이터, API, 화면, 인증은 아직 없다. 설계 문서는 `아이디어뱅크_바이브코딩_문서세트_v1.0/`(README + 00~10)에 있다.

- 문서 세트는 "개발 착수 준비 / 최종 설계 승인 전" 상태다. **문서의 존재가 코드 구현 승인을 뜻하지 않는다.**
- 구현은 `10_IMPLEMENTATION_ROADMAP_PROMPTS.md`의 0~10단계를 한 단계씩 진행한다. 0단계는 문서 분석만 하고 파일을 만들지 않는다. 각 단계는 사용자 승인과 테스트를 거친 뒤에만 다음 단계로 넘어간다.
- 진행 중·완료된 실행 계획은 `docs/exec-plans/`에 있다.

## 명령

pnpm 12(`packageManager` 필드로 고정)와 Node 22.13 이상이 필요하다. 모두 저장소 루트에서 실행한다.

```bash
pnpm install          # 의존성 설치
pnpm dev:web          # Next.js 개발 서버
pnpm dev:mobile       # Expo 개발 서버
pnpm lint             # ESLint (루트 flat config 하나, turbo를 거치지 않음)
pnpm typecheck        # 워크스페이스별 tsc --noEmit
pnpm test             # Vitest 단위 테스트
pnpm test:e2e         # Playwright (apps/web/e2e, 3000 포트의 dev 서버를 재사용하거나 새로 띄움)
pnpm build            # next build
pnpm format           # Prettier

pnpm --filter @idea-bank/core exec vitest run src/index.test.ts          # 단위 테스트 파일 하나
pnpm --filter @idea-bank/server exec vitest run src/catalog/create-sheet.test.ts  # 통합 테스트 파일 하나

pnpm --filter @idea-bank/server generate            # Prisma 클라이언트 생성 (typecheck·test·build 전에 turbo가 자동 실행)
pnpm --filter @idea-bank/server db:status           # migration 적용 상태
pnpm --filter @idea-bank/server db:migrate:deploy   # .env.local이 가리키는 DB에 migration 적용
pnpm --filter @idea-bank/web exec playwright test e2e/home.spec.ts       # E2E 파일 하나
```

Playwright를 처음 쓰는 기기에서는 `pnpm --filter @idea-bank/web exec playwright install chromium`이 먼저 필요하다. CI(`.github/workflows/ci.yml`)는 lint, typecheck, test만 돌리고 E2E는 돌리지 않는다.

## 툴체인에서 알아 둘 점

- **TypeScript가 두 버전이다.** 워크스페이스의 `tsc`는 7.x다. 루트의 `typescript`는 6.0.x이고 ESLint 파서 전용이다. typescript-eslint가 7을 지원하지 않고 TS 7 패키지에는 기존 컴파일러 JS API가 없기 때문이다. typescript-eslint가 7을 지원하면 루트를 7로 올려 하나로 합친다.
- **React 버전은 Expo SDK를 따른다.** 웹과 앱이 같은 React를 정확히 고정한다. Next.js 쪽에서 React만 따로 올리지 않는다.
- **공통 패키지는 빌드 단계가 없다.** `exports`가 `src/index.ts`를 직접 가리키고 Next.js와 Metro가 소스를 변환한다.
- **ESLint는 기본 규칙과 typescript-eslint 권장 규칙만 쓴다.** eslint-config-next, eslint-config-expo는 ESLint 10을 공식 지원하지 않아 넣지 않았다.
- **Prisma는 7.x다.** 8.x는 패키지 구조가 완전히 달라 쓰지 않기로 했다(2026-12-29 사용자 결정). 연결 주소는 schema가 아니라 `packages/server/prisma.config.ts`에 있고, 클라이언트는 `packages/server/src/generated/prisma`에 생성되며 git에 올리지 않는다. 런타임 연결은 `@prisma/adapter-pg`를 쓴다.
- **pnpm은 의존성의 설치 스크립트를 기본 차단한다.** 허용 목록은 `pnpm-workspace.yaml`의 `allowBuilds`다. 새 패키지가 `ERR_PNPM_IGNORED_BUILDS`로 실패하면 사용자에게 확인하고 추가한다.

## DB 작업 규칙

- **Neon 브랜치**: `.neon`과 `.env.local`은 git에 올리지 않는다. 로컬은 Neon `development` 브랜치에 연결되어 있다(`neon checkout development`). `production` 브랜치에는 승인 없이 migration을 적용하지 않는다. migration 전에 `.env.local`의 `NEON_BRANCH` 값을 확인한다.
- **migration 작성**: `prisma migrate dev`를 쓰지 않는다. `prisma migrate diff --script`로 SQL을 만들어 `prisma/migrations/<시각>_<이름>/migration.sql`에 두고, Prisma schema로 표현할 수 없는 제약(부분 UNIQUE 인덱스 등)을 같은 파일에 직접 추가한 뒤 `db:migrate:deploy`로 적용한다.
- **migration은 `DATABASE_URL_UNPOOLED`(직접 연결)**, 앱과 테스트는 `DATABASE_URL`(풀링)을 쓴다.
- **통합 테스트는 개발 DB에 실제로 쓴다.** 테스트가 만든 행은 테스트가 지운다. `.env.local`이 없으면(CI) DB 테스트는 건너뛴다. 그래서 CI 통과가 DB 테스트 통과를 뜻하지 않는다.
- 함께 내려온 Neon Auth·Functions·Object Storage·Realtime 환경변수는 설계 문서 범위 밖이라 쓰지 않는다.

## 문서 사용법

읽는 순서는 `00_읽는순서와_문서관리.md`에 있다. 문서끼리 충돌할 때의 우선순위:

- 제품 범위와 핵심 원칙 → `01_PROJECT_MASTER.md`
- 기능 동작 → `02_REQUIREMENTS.md` (요구사항 ID `FR-RND-*`, `FR-CAT-*`, `FR-I18N-*`)
- 데이터/API/UI 계약 → `04_DATABASE.md`, `05_API_SPEC.md`, `06_UI_UX_SPEC.md`
- 구현 규칙 → `08_AI_CODING_RULES.md`

충돌이나 미확정 사항을 발견하면 임의로 결정하지 말고 구현 전에 보고한다. 문서의 상태 표기는 `[확정]`(사용자 결정), `[기본안]`(추천 기본값, 미승인), `[미확정]`(확인 필요), `[후속]`(초기 버전 제외)이다.

## 작업 규칙 (08_AI_CODING_RULES.md 요약)

- 문서에 없는 기능이나 외부 서비스를 추가하지 않는다.
- 승인된 단계만 구현한다. 전체 시스템을 한 번에 생성하지 않는다.
- 운영 DB migration, 운영 배포, 데이터 삭제는 명시적 승인 없이 실행하지 않는다. 운영 migration은 서버 시작 시 자동 실행되게 만들지 않는다.
- 무료 플랜 한도를 확인하지 않고 운영 가능하다고 단정하지 않는다 (Vercel Hobby의 상업적 사용 제한, Neon 무료 플랜 복구 범위 포함).
- TypeScript strict, 정당한 이유 없는 `any` 금지.
- UI 문자열은 하드코딩하지 않고 i18n 리소스로 관리한다.
- 각 작업 종료 시 아래 형식으로 보고한다.

```text
[단계 완료 보고]
- 완료한 요구사항:
- 생성/수정한 파일:
- 실행한 명령:
- 테스트 결과:
- 남은 오류:
- 미확정 사항:
- 다음 단계 제안:
- 운영 환경에 영향을 준 변경 여부:
```

## 제품 개요

아이디어뱅크는 창작·기획용 소재를 분야별로 축적하고 무작위로 추출해 주는 서비스다. 초기 시장은 한국(KR)·일본(JP), 초기 언어는 ko·ja다.

우선순위는 소재의 양과 품질, 빠른 랜덤 추출, 다국어, 반응형 웹, 자료실·즐겨찾기 순이고 AI 소재 발전은 보조 기능이다. AI 소설 자동 집필, 원고 편집기, 커뮤니티, 결제, 공유 링크, 개인화 추천은 범위 밖이다.

## 아키텍처

모듈형 모놀리스 모노레포다. 웹(Next.js)과 앱(Expo)은 같은 `/api/v1` API와 데이터 규칙을 쓰고 UI만 따로 만든다.

```text
apps/web        Next.js + TypeScript, Route Handlers가 API 서버 역할
apps/mobile     React Native + Expo
packages/core        공통 도메인 규칙 (비즈니스 규칙은 여기에만 둔다)
packages/validation  요청·응답 스키마 (모든 API 입력 검증)
packages/api-client  공통 API 클라이언트
packages/i18n        언어 리소스, locale 처리
packages/config      공통 설정
packages/server      서버 전용 모듈 (DB 접근은 여기서만)
```

DB는 Neon PostgreSQL + Prisma, 파일은 Vercel Blob(`FileStorage` 인터페이스로 추상화), 배포는 Vercel이다. 서버 모듈은 catalog, ideas, random, content-import, library, auth, favorites, admin, ai, files로 나눈다. 서버 전용 코드와 비밀값이 모바일 번들에 들어가면 안 된다.

## 여러 문서에 걸친 핵심 도메인 규칙

**분류는 4단계다.** 그룹 > 시트 > 세부 분류 > 아이디어. 모든 아이디어는 세부 분류에 연결된다. 시트를 만들면 기본 분류(`is_default`)가 같은 트랜잭션에서 자동 생성되고, 시트당 기본 분류는 정확히 하나다. 시트는 반드시 `createSheetWithDefaultSubcategory`(packages/server)로 만든다. "최대 하나"는 DB의 부분 UNIQUE 인덱스가, "최소 하나"는 이 함수와 기본 분류 삭제·해제 거부 규칙이 보장한다. 기본 분류의 번역은 시트 번역이 있는 언어에만 만들고 검수 상태는 그 시트 번역을 따른다. 분류는 삭제하지 않고 `status`로 비활성화한다. 세부 분류가 없는 기존 Excel 자료는 기본 분류로 들어간다.

**locale과 market은 별개 개념이다.** 번역은 `idea_translations`에 `UNIQUE(idea_id, locale)`로, 국가별 공개는 `idea_market_visibility`에 `UNIQUE(idea_id, market_code)`로 따로 관리한다. 아이디어가 추출 후보가 되려면 해당 시장에서 공개 상태이고 해당 언어 번역이 `APPROVED`여야 한다. 둘 중 하나만 충족하면 제외된다.

**랜덤 후보는 원본 idea ID 기준이다.** 번역 행을 조인해서 후보 수나 추출 확률이 늘어나면 안 된다. 흐름은 요청 검증 → 조건 확인 → idea ID 후보 조회 → 무작위 선택 → 번역 결합 순서다. 후보 구성과 무작위 선택 로직은 UI 코드와 분리한다.

**랜덤 추출 계약 (`POST /api/v1/ideas/random`).**
- 로그인 없이 동작해야 하고, AI 기능 장애와 독립적이어야 한다.
- `count` 1~10(기본 2), `sheetSelections` 최소 1개, `excludeIdeaIds` 최대 50개.
- 빈 `subcategoryIds`는 그 시트의 모든 활성 세부 분류를 뜻한다.
- 다른 그룹의 시트나 다른 시트의 세부 분류 ID가 오면 서버가 거부한다.
- 한 응답 안에 같은 idea ID가 중복되지 않는다.
- 후보가 부족하면 가능한 개수만 반환하고 `hasWarning`/`message`로 알린다. 다시 추출할 때는 직전 결과를 우선 제외하되, 부족하면 이전 결과에서 보충한다.
- 결과는 서버에 영구 저장하지 않는다.

**자료실 노출과 랜덤 추출 가능 여부는 별도 속성이다** (`is_library_visible`, `is_random_enabled`).

**번역 업로드는 아이디어를 만들지 않는다.** 번역 CSV는 `idea_id`가 필수이고 기존 아이디어에만 연결된다. 원본 제목·설명을 바꾸지 않으며, 승인된 번역을 미리보기 없이 덮어쓰지 않는다. 원본이 수정되면 번역을 지우지 않고 `NEEDS_UPDATE`로 바꾼다. 아이디어 생성 CSV와 번역 CSV는 서로 다른 작업 유형이다.

**콘텐츠 가져오기는 미리보기가 필수다.** 기존 Excel 형식(파일명=그룹, 시트명=시트, 셀 값=아이디어)과 확장 형식(`group, sheet, subcategory, title, description, tags, locale`)을 모두 지원한다. 같은 시트 안의 완전 중복은 차단하고 시트 간 중복은 허용한다. 오류 행은 CSV로 내려받을 수 있어야 하고 실패 행만 재처리할 수 있어야 한다. 업로드한 Excel/CSV는 임시 파일이며 Blob에 영구 저장하지 않는다.

**즐겨찾기.** 비회원은 기기 저장소, 회원은 서버 DB에 저장한다. 로그인 시 로컬과 서버를 병합해 중복을 없애고, 로그아웃 시 서버 목록을 로컬로 복사하지 않는다. 로그인은 Google OAuth만 쓴다.

**API 공통.** 오류 응답은 `{ success: false, error: { code, message } }` 형식이고 코드 목록은 `05_API_SPEC.md` 7절에 있다. 관리자 권한은 UI 숨김이 아니라 서버에서 검증한다.

**AI 기능은 후속 단계(10단계)다.** 별도 모듈과 별도 migration으로 추가하며, 초기 랜덤 추출 DB 구조를 복잡하게 만들지 않는다.

## 테스트 기준

`09_TEST_DEPLOY_OPERATIONS.md` 2절의 핵심 수용 테스트 12개가 랜덤 추출과 관리자 권한의 완료 기준이다. 각 API는 성공, 유효성 실패, 권한 실패, 데이터 없음, 비활성 데이터, 번역 없음, 국가 비공개, rate limit 경우를 테스트한다. 반응형 검증 폭은 360, 390, 430, 768, 1024, 1440, 1920px다.

## 아직 결정되지 않은 사항

`03_ARCHITECTURE.md` 9절에 보류로 명시된 항목: Google OAuth 구현 라이브러리, 관리자 최초 계정 생성 방식, 비동기 AI 작업 큐, 이미지 최적화 파이프라인, 이메일 발송 공급자, Vercel 플랜.

문서를 읽으며 확인된 공백 (구현 전에 사용자에게 확인할 것):

- 모바일 웹 하단 메뉴의 "AI 생성" 탭 처리 (아래 항목 참고)

## 문서에 없어 사용자가 정한 사항 (2026-12-29)

- **PK**: 모든 테이블이 DB가 생성하는 UUID.
- **원본 텍스트**: `ideas`에는 원본 언어 코드만 두고, 원본 제목·설명도 `idea_translations`의 원본 언어 행으로 저장한다.
- **언어·국가 전달**: API가 요청 값으로 명시해서 받는다. 조회 API는 주소의 `locale`, `market` 값, 랜덤 추출은 요청 본문의 `locale`, `market` 필드.
- **enum**: `content_status`(ACTIVE, INACTIVE), `translation_status`(DRAFT, REVIEW, APPROVED, NEEDS_UPDATE).
- **locale 컬럼**은 enum이 아니라 문자열이다. 값 검증은 validation 패키지에서 한다.

아직 남은 공백:

- 모바일 웹 하단 메뉴에 "AI 생성"이 있지만 AI 기능은 후속 단계다. 초기 버전에서 이 탭을 어떻게 처리할지 정해져 있지 않다.
- 관리자 CRUD의 실제 경로와 PATCH/PUT 구분은 구현 시 확정하기로 되어 있다.
