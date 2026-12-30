# AGENTS.md — Repository Map

> Entry point for all coding agents. Keep it under 100 lines. Details live in the linked docs.

## Status
- 로드맵 2단계(DB와 분류 카탈로그)까지 진행됐다. 아이디어 데이터, API, 화면, 인증은 아직 없다.
- 구현은 `아이디어뱅크_바이브코딩_문서세트_v1.0/10_IMPLEMENTATION_ROADMAP_PROMPTS.md`의 단계를 하나씩, 사용자 승인 후 진행한다.

## Quick Start
- Tech stack: pnpm workspace + Turborepo, Next.js + TypeScript (web), React Native + Expo (mobile), Neon PostgreSQL + Prisma 7, Vitest, Playwright.
- Install: `pnpm install`
- Lint: `pnpm lint`
- Type check: `pnpm typecheck`
- Unit tests: `pnpm test`
- E2E: `pnpm test:e2e`
- Build: `pnpm build`
- Dev: `pnpm dev:web`, `pnpm dev:mobile`
- DB: `pnpm --filter @idea-bank/server db:status`, `db:migrate:deploy` (규칙은 `CLAUDE.md`의 "DB 작업 규칙")
- 단일 테스트 실행과 툴체인 주의점은 `CLAUDE.md`의 "명령", "툴체인에서 알아 둘 점" 참고

## Key Docs
- `CLAUDE.md` — 작업 규칙, 핵심 도메인 규칙 요약, 미결정 사항
- `아이디어뱅크_바이브코딩_문서세트_v1.0/00_읽는순서와_문서관리.md` — 문서 읽는 순서와 우선순위
- `아이디어뱅크_바이브코딩_문서세트_v1.0/03_ARCHITECTURE.md` — 기술 스택, 모노레포 구조, 서버 모듈
- `아이디어뱅크_바이브코딩_문서세트_v1.0/08_AI_CODING_RULES.md` — 반드시 지킬 구현 규칙
- `docs/exec-plans/active/` — 진행 중인 실행 계획
- `docs/exec-plans/completed/` — 끝난 실행 계획

## Repository Structure
```text
apps/web        Next.js (API는 /api/v1 Route Handlers)
apps/mobile     Expo
packages/core        공통 도메인 규칙
packages/validation  요청·응답 스키마
packages/api-client  공통 API 클라이언트
packages/i18n        언어 리소스
packages/config      공통 설정
packages/server      서버 전용 모듈 (DB 접근은 여기서만)
```

## Architecture Invariants
- 비즈니스 규칙은 `packages/core`에만 둔다. UI 컴포넌트에 중복 구현하지 않는다.
- DB 접근은 `packages/server`에서만 한다. 클라이언트와 모바일 번들에 서버 전용 코드가 들어가면 안 된다. (ESLint `no-restricted-imports`로 강제)
- 시트는 `createSheetWithDefaultSubcategory`로만 만든다. 시트당 기본 분류는 정확히 하나다.
- API 입력은 `packages/validation` 스키마로 검증한다.
- TypeScript strict. 정당한 이유 없는 `any` 금지.
- UI 문자열은 i18n 리소스로 관리한다.

## Agent Operating Principles
1. 문서에 없는 기능이나 외부 서비스를 추가하지 않는다.
2. 문서 충돌이나 미확정 사항은 구현 전에 보고한다.
3. 운영 DB migration, 운영 배포, 데이터 삭제는 명시적 승인 없이 실행하지 않는다.
4. 코드 변경 후 관련 테스트를 실행하고 결과를 보고한다.
5. 동작이 바뀌면 문서를 함께 갱신한다.
