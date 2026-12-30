---
title: "2단계: DB와 분류 카탈로그"
slug: 20261229-db-catalog
size: M
status: active
created: 2026-12-29
updated: 2026-12-30
branch: harness/20261229-db-catalog
pr: ""
---

## 목표 (Goal)
로드맵 2단계. Prisma와 Neon을 연결하고 그룹·시트·세부 분류와 번역 테이블을 만든다. 시트를 만들 때 기본 분류가 같은 트랜잭션에서 자동 생성되게 한다.

## 범위 (Scope)
**포함:** Prisma 7 설정, 분류 6개 테이블 migration, 시트 생성 트랜잭션과 통합 테스트, 서버 전용 import lint 규칙.

**제외:** ideas·태그·국가별 공개(3단계), API(4단계), 운영 DB 적용.

**남은 것:** 관리자용 초기 seed. 샘플 내용에 대한 사용자 승인이 필요하다.

## 체크포인트 (Checkpoints)
- [x] 사용자 결정: 개발용 Neon 브랜치, UUID PK, 원본 텍스트 위치, 언어·국가 전달 방식, Prisma 7.10.1
- [x] schema 초안 제시와 승인
- [x] migration 생성, `development` 브랜치에 적용
- [x] 시트 + 기본 분류 트랜잭션과 통합 테스트 6개 통과
- [x] lint, typecheck, test, build, E2E 통과
- [ ] seed (승인 대기)
- [ ] PR 머지

## 설계 결정 로그 (Decision Log)
| 날짜 | 결정 | 이유 | 대안 |
|------|------|------|------|
| 2026-12-29 | Neon `development` 브랜치에서 작업 | 사용자 결정. 문서의 환경 분리 원칙 | production 직접 사용 |
| 2026-12-29 | PK는 DB 생성 UUID | 사용자 결정 | cuid, 자동 증가 정수 |
| 2026-12-29 | Prisma 7.10.1 | 사용자 결정. 8.0.1은 출시 일주일째이고 구조가 완전히 다름 | 8.0.1 |
| 2026-12-30 | `prisma migrate dev` 대신 `migrate diff`로 SQL 생성 후 `migrate deploy` | 부분 UNIQUE 인덱스를 직접 넣어야 하고 shadow DB가 필요 없음 | migrate dev --create-only |
| 2026-12-30 | 기본 분류 "최대 하나"는 부분 UNIQUE 인덱스, "최소 하나"는 트랜잭션과 서비스 규칙 | DB 트리거 없이 단순하게 | deferrable constraint trigger |
| 2026-12-30 | 기본 분류 번역은 시트 번역이 있는 언어에만, 상태는 시트 번역을 따름 | 미검수 언어가 공개되지 않게 | 항상 APPROVED로 생성 |
| 2026-12-30 | locale은 enum이 아닌 varchar(10) | 언어 추가 시 migration 불필요 | Postgres enum |
| 2026-12-30 | Playwright가 3000 포트의 dev 서버를 재사용 | Next.js 16은 같은 폴더에서 dev 서버를 하나만 허용 | 별도 포트 3100 |

## 위험 요소 (Risks)
| 위험 | 가능성 | 영향 | 완화 전략 |
|------|--------|------|-----------|
| CI에서 통합 테스트가 건너뛰어짐 | 확정 | DB 회귀를 CI가 못 잡음 | 로컬에서 실행. TD-005 |
| 통합 테스트가 개발 DB에 씀 | 확정 | 테스트 실패 시 잔여 행 | 무작위 접미사 code, afterAll 정리 |

## 완료 노트 (Completion Notes)
- 미작성 (seed와 머지 후 작성)
