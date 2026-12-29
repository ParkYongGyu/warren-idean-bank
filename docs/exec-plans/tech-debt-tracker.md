# Tech Debt Tracker

## 미해결 (Open)

| ID | 발견일 | 출처 Plan | 내용 | 우선순위 | 담당 |
|----|--------|-----------|------|----------|------|
| TD-001 | 2026-12-29 | 20261229-monorepo-foundation | TypeScript 두 버전 공존: 워크스페이스 7.x, 루트는 ESLint 파서용 6.0.x. typescript-eslint가 7을 지원하면 합친다 | Medium | - |
| TD-002 | 2026-12-29 | 20261229-monorepo-foundation | `packages/server`를 클라이언트·모바일에서 import하지 못하게 막는 lint 규칙이 없다. 2단계에서 추가 검토 | High | - |
| TD-003 | 2026-12-29 | 20261229-monorepo-foundation | CI가 lint, typecheck, test만 돌린다. E2E와 format 검사는 없다 | Low | - |
| TD-004 | 2026-12-29 | 20261229-monorepo-foundation | 화면 문자열 `APP_NAME`이 i18n 리소스가 아니라 core 상수다. i18n 패키지를 채울 때 옮긴다 | Low | - |

## 해결됨 (Resolved)

| ID | 해결일 | PR | 내용 |
|----|--------|----|------|
