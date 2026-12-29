# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 현재 상태

이 저장소에는 아직 코드가 없다. `아이디어뱅크_바이브코딩_문서세트_v1.0/` 안의 설계 문서 12개(README + 00~10)가 전부이며, git 저장소도 초기화되지 않았다.

- 문서 세트는 "개발 착수 준비 / 최종 설계 승인 전" 상태다. **문서의 존재가 코드 구현 승인을 뜻하지 않는다.**
- 구현은 `10_IMPLEMENTATION_ROADMAP_PROMPTS.md`의 0~10단계를 한 단계씩 진행한다. 0단계는 문서 분석만 하고 파일을 만들지 않는다. 각 단계는 사용자 승인과 테스트를 거친 뒤에만 다음 단계로 넘어간다.
- 빌드·린트·테스트 명령은 아직 없다. 1단계(모노레포 기반 구성)에서 정해지면 이 파일에 추가한다. 예정 도구는 pnpm workspace + Turborepo, Vitest(단위·통합), Playwright(E2E)다.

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

## 계획된 아키텍처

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

**분류는 4단계다.** 그룹 > 시트 > 세부 분류 > 아이디어. 모든 아이디어는 세부 분류에 연결된다. 시트를 만들면 기본 분류(`is_default`)가 같은 트랜잭션에서 자동 생성되고, 시트당 기본 분류는 정확히 하나다. 세부 분류가 없는 기존 Excel 자료는 기본 분류로 들어간다.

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

- 랜덤 추출 요청 예시에 locale과 market을 전달하는 방법이 없다. catalog API도 "선택 언어"를 어떻게 받는지 정해져 있지 않다.
- `ideas` 테이블에 제목·설명 필드가 없다. 원본 텍스트가 `source_locale`의 `idea_translations` 행에 저장되는 것인지 명시되어 있지 않다.
- `04_DATABASE.md`는 개념 모델이다. 필드 타입, 인덱스, 삭제 정책, enum 이름, PK 정책(UUID 여부)은 확정되지 않았다.
- 모바일 웹 하단 메뉴에 "AI 생성"이 있지만 AI 기능은 후속 단계다. 초기 버전에서 이 탭을 어떻게 처리할지 정해져 있지 않다.
- 관리자 CRUD의 실제 경로와 PATCH/PUT 구분은 구현 시 확정하기로 되어 있다.
