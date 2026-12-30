# Tech Debt Tracker

## 미해결 (Open)

| ID | 발견일 | 출처 Plan | 내용 | 우선순위 | 담당 |
|----|--------|-----------|------|----------|------|
| TD-001 | 2026-12-29 | 20261229-monorepo-foundation | TypeScript 두 버전 공존: 워크스페이스 7.x, 루트는 ESLint 파서용 6.0.x. typescript-eslint가 7을 지원하면 합친다 | Medium | - |
| TD-003 | 2026-12-29 | 20261229-monorepo-foundation | CI가 lint, typecheck, test만 돌린다. E2E와 format 검사는 없다 | Low | - |
| TD-004 | 2026-12-29 | 20261229-monorepo-foundation | 화면 문자열 `APP_NAME`이 i18n 리소스가 아니라 core 상수다. i18n 패키지를 채울 때 옮긴다 | Low | - |
| TD-005 | 2026-12-30 | 20261229-db-catalog | CI에 DB가 없어 통합 테스트를 건너뛴다. CI용 DB(Neon 브랜치 등)를 붙일지 결정 필요 | Medium | - |
| TD-006 | 2026-12-30 | 20261229-db-catalog | `apps/web`의 클라이언트 컴포넌트가 `@idea-bank/server`를 import하는 것은 lint로 막지 못한다. 서버 코드가 생기는 4단계에서 `server-only` 등으로 보강 | Medium | - |
| TD-007 | 2026-12-30 | 20261229-db-catalog | 기본 분류의 일본어 이름 `基本分類`은 사람이 검수하지 않았다 | Low | - |
| TD-008 | 2026-12-30 | 20261229-db-catalog | pg가 연결 문자열의 sslmode에 대해 다음 주 버전 동작 변경 경고를 출력한다 | Low | - |

## 해결됨 (Resolved)

| ID | 해결일 | PR | 내용 |
|----|--------|----|------|
| TD-002 | 2026-12-30 | 2단계 PR | `packages/server`와 `@prisma/*`를 모바일·공통 패키지에서 import하지 못하게 ESLint 규칙 추가 |
