---
title: "1단계: 모노레포 기반 구성"
slug: 20261229-monorepo-foundation
size: M
status: completed       # active | blocked | completed | cancelled
created: 2026-12-29
updated: 2026-12-29
branch: harness/20261229-monorepo-foundation
pr: "https://github.com/ParkYongGyu/warren-idean-bank/pull/1"
---

## 목표 (Goal)
로드맵 1단계에 따라 pnpm workspace + Turborepo 모노레포의 뼈대를 만든다. Next.js 웹과 Expo 앱이 각각 실행되고, 양쪽에서 공통 패키지를 import할 수 있으며, lint·typecheck·test·CI 기본 검사가 통과하는 상태가 목표다.

## 배경 (Background)
`아이디어뱅크_바이브코딩_문서세트_v1.0/10_IMPLEMENTATION_ROADMAP_PROMPTS.md` 1단계. 기준 문서는 01, 03, 08이다. 사용자가 2026-12-29에 1단계 진행을 선택했다.

## 접근법 (Approach)
1. 생성할 파일 구조와 패키지 의존성을 먼저 제시하고 사용자 승인을 받는다 (로드맵 1단계 프롬프트의 요구).
2. 승인 후 루트 설정, `apps/web`, `apps/mobile`, `packages/*` 뼈대를 만든다.
3. 공통 패키지 하나를 웹과 앱에서 import해 연결을 검증한다.
4. lint, typecheck, test, build를 실행하고 CI 워크플로를 추가한다.

## 범위 (Scope)
**포함:**
- pnpm workspace, Turborepo
- Next.js web, Expo mobile 최소 실행 화면
- 공통 packages 뼈대 (core, validation, api-client, i18n, config, server)
- TypeScript strict
- lint/format/test 기본 환경
- 환경변수 예시 파일
- CI 기본 검사

**제외 (명시적 out-of-scope):**
- 기능 구현 (랜덤 추출, 자료실, 로그인 등)
- DB 연결, Prisma schema
- 배포 설정, 외부 서비스 연결

## 체크포인트 (Checkpoints)
- [x] Phase 1 Clarify — 모호한 점 해소
- [x] Phase 2 Context — 관련 파일 및 패턴 파악
- [x] Phase 3 Plan — run_phases 스크립트 생성 (Python 우선, Node.js 폴백), 사용자 승인
- [x] Phase 4 Generate — 코드 생성 완료
- [x] Phase 5 Evaluate — 검증 통과
- [x] Phase 6 PR — PR 생성 및 링크 기록

## 설계 결정 로그 (Decision Log)
| 날짜 | 결정 | 이유 | 대안 |
|------|------|------|------|
| 2026-12-29 | 설계 문서와 CLAUDE.md를 main 첫 커밋으로 푸시 | PR의 기준 브랜치가 필요 | 푸시 보류 |
| 2026-12-29 | pnpm 12.31.0 전역 설치 | 사용자 결정. Turborepo가 PATH의 pnpm을 찾는지 불확실 | npx로 매번 실행 |
| 2026-12-29 | 워크스페이스 TypeScript 7.1.2, 루트는 ESLint 파서용 6.0.3 | 사용자가 7을 선택. typescript-eslint peer가 <6.1.0이고 TS 7에 기존 컴파일러 JS API가 없음 | 전체 6.0.3 |
| 2026-12-29 | ESLint는 기본 규칙 + typescript-eslint 권장 규칙만 | 사용자 확인. eslint-config-next/expo가 ESLint 10 미지원 | ESLint 9로 내리고 추가 |
| 2026-12-29 | zod(validation), @playwright/test(web) 설치 | 사용자 요청. 스모크 E2E 하나 추가 | 후속 단계로 미룸 |
| 2026-12-29 | 앱을 생성기 없이 공식 템플릿을 따라 직접 작성 | 생성기는 불필요한 파일을 덧붙이고 재실행이 어려움 | create-next-app, create-expo-app |
| 2026-12-29 | Neon 프로젝트 연결 시 neon.ts와 @neon 패키지 생략 | 당시 package.json이 없었고 문서 범위는 Postgres뿐 | neon config init |

## 위험 요소 (Risks)
| 위험 | 가능성 | 영향 | 완화 전략 |
|------|--------|------|-----------|
| pnpm과 corepack이 로컬에 없음 | 확정 | 설치 전에는 진행 불가 | 설치 방법을 계획에 넣어 승인받는다 |
| Expo와 pnpm 모노레포의 호환 설정 | 중 | 앱 실행 실패 | 현재 Expo 공식 문서의 모노레포 안내를 확인한다 |
| 로컬 Node가 v26이라 Next.js/Expo 지원 범위 밖일 수 있음 | 중 | 설치·빌드 실패 | 각 패키지의 engines 요구사항을 확인한다 |

## 블록 로그 (Block Log)
| 날짜 | 블록 사유 | 필요한 것 | 해소 날짜 |
|------|-----------|-----------|-----------|

## 기술 부채 (Tech Debt Discovered)
- TypeScript 두 버전 공존 (TD-001)
- packages/server import 경계를 강제하는 lint 규칙 없음 (TD-002)
- CI에 E2E와 format 검사 없음 (TD-003)
- 화면 문자열 APP_NAME이 i18n 리소스가 아니라 core 상수 (TD-004)

## 완료 노트 (Completion Notes)
- 완료일: 2026-12-29
- PR: https://github.com/ParkYongGyu/warren-idean-bank/pull/1 (CI 통과)
- 예상과 달랐던 점: pnpm 12의 빌드 스크립트 차단에 걸리지 않고 설치됐다. TypeScript 7에서도 next build가 통과했다. typescript-eslint만 7을 지원하지 않아 루트에 6.0.3을 따로 뒀다.
- 다음 작업에 반영할 교훈: 버전은 레지스트리에서 확인한 뒤 고정한다. next dev가 apps/web/AGENTS.md를 자동 생성하므로 커밋해 둔다.
- 미확인: 실제 기기나 에뮬레이터에서 Expo 앱 실행.
