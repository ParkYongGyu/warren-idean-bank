# 데이터베이스 설계서 (개념 모델)

이 문서는 Prisma schema 작성 전의 개념 모델이다. 실제 필드 타입, 인덱스, 삭제 정책, enum 이름은 구현 전에 전체 관계를 검증해 확정한다.

## 1. 분류·아이디어

### groups
- id
- code
- status
- sort_order
- created_at
- updated_at

### group_translations
- id
- group_id
- locale
- name
- description
- translation_status
- UNIQUE(group_id, locale)

### sheets
- id
- group_id
- code
- status
- sort_order
- created_at
- updated_at

### sheet_translations
- id
- sheet_id
- locale
- name
- description
- translation_status
- UNIQUE(sheet_id, locale)

### subcategories
- id
- sheet_id
- code
- is_default
- status
- sort_order
- created_at
- updated_at

제약:
- 한 시트에는 기본 분류가 정확히 하나 존재해야 한다.
- 기본 분류 생성과 시트 생성은 하나의 트랜잭션으로 처리한다.

### subcategory_translations
- id
- subcategory_id
- locale
- name
- description
- translation_status
- UNIQUE(subcategory_id, locale)

### ideas
- id
- subcategory_id
- source_locale
- source_version
- status
- is_random_enabled
- is_library_visible
- created_at
- updated_at

### idea_translations
- id
- idea_id
- locale
- title
- description
- translation_status
- source_version
- created_at
- updated_at
- UNIQUE(idea_id, locale)

## 2. 국가별 공개

### markets
- code (KR, JP 등)
- name
- status

### idea_market_visibility
- idea_id
- market_code
- is_visible
- published_at
- ended_at
- UNIQUE(idea_id, market_code)

국가 공개 설정과 번역 상태는 독립적이다. 추출 후보가 되려면 둘 다 충족해야 한다.

## 3. 태그

### tags
- id
- code
- status

### tag_translations
- id
- tag_id
- locale
- name
- UNIQUE(tag_id, locale)

### idea_tags
- idea_id
- tag_id
- UNIQUE(idea_id, tag_id)

## 4. 자료실

### library_collections
- id
- status
- sort_order
- created_at
- updated_at

### library_collection_translations
- id
- collection_id
- locale
- title
- description
- translation_status
- UNIQUE(collection_id, locale)

### library_collection_items
- collection_id
- idea_id
- sort_order
- UNIQUE(collection_id, idea_id)

### guides
- id
- status
- published_at
- created_at
- updated_at

### guide_translations
- id
- guide_id
- locale
- title
- body
- translation_status
- UNIQUE(guide_id, locale)

## 5. 회원 및 즐겨찾기

### users
- id
- google_subject (UNIQUE)
- email
- created_at
- updated_at
- status

### user_favorites
- id
- user_id
- idea_id
- created_at
- UNIQUE(user_id, idea_id)

회원 프로필은 최소 수집 원칙을 따른다. Google 고유 계정 식별자를 회원 식별자로 사용한다.

## 6. 관리자 및 이력

- admin_roles
- admin_user_roles
- content_change_logs
- import_jobs
- import_job_rows

관리자 권한은 서버에서 검증한다. 변경 이력에는 작업자, 대상, 작업 종류, 전후 값, 시각 및 결과를 기록한다.

## 7. 후속 AI 테이블

AI 기능 구현 시 다음 도메인을 별도 migration으로 추가한다.
- ai_projects
- ai_generation_jobs
- ai_generation_results
- ai_result_versions
- ai_usage_logs
- ai_usage_daily
- ai_usage_monthly
- ai_user_favorites
- ai_notifications

AI 기능이 초기 랜덤 추출 DB 구조를 불필요하게 복잡하게 만들지 않도록 별도 모듈로 유지한다.

## 8. 공통 DB 원칙

- PK는 UUID 또는 일관된 식별자 정책을 사용한다.
- created_at, updated_at은 시간대가 명확한 timestamp로 관리한다.
- 삭제는 soft delete가 필요한 데이터와 hard delete가 필요한 데이터를 구분한다.
- 번역 레코드 수로 랜덤 후보가 중복 생성되지 않도록 idea ID 기준으로 조회한다.
- FK, UNIQUE, CHECK 및 적절한 인덱스를 적용한다.
- 관리자 대량 작업은 부분 성공·실패를 명확히 기록한다.
