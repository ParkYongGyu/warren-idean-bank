# API 명세서

## 1. 공통 규칙

- Base path: `/api/v1`
- JSON 요청·응답
- 시간은 ISO 8601 형식(UTC 저장 권장)
- 입력값은 서버에서 스키마 검증
- 인증이 필요한 API는 세션과 권한을 서버에서 확인
- 오류 응답 형식을 통일한다.

### 공통 오류 응답 예시

```json
{
  "success": false,
  "error": {
    "code": "INVALID_SELECTION",
    "message": "선택 항목을 확인해 주세요."
  }
}
```

## 2. 공개 API

### GET /api/v1/catalog/groups
활성 그룹과 선택 언어 번역을 반환한다.

### GET /api/v1/catalog/groups/{groupId}/sheets
그룹에 속한 활성 시트 목록을 반환한다.

### GET /api/v1/catalog/sheets/{sheetId}/subcategories
시트의 활성 세부 분류 목록을 반환한다.

### POST /api/v1/ideas/random

요청 예시:

```json
{
  "groupId": "group-id",
  "sheetSelections": [
    {
      "sheetId": "sheet-id-1",
      "subcategoryIds": []
    },
    {
      "sheetId": "sheet-id-2",
      "subcategoryIds": ["subcategory-id-1"]
    }
  ],
  "count": 5,
  "excludeIdeaIds": ["idea-id-1"]
}
```

규칙:
- count: 1~10
- sheetSelections: 최소 1개
- excludeIdeaIds: 최대 50개
- 빈 subcategoryIds는 해당 시트 전체 분류
- 서버가 그룹·시트·분류 관계 및 공개·번역 상태를 검증

응답 예시:

```json
{
  "success": true,
  "requestedCount": 5,
  "returnedCount": 5,
  "hasWarning": false,
  "message": null,
  "items": [
    {
      "id": "idea-id",
      "title": "예시 소재",
      "description": "소재 설명",
      "groupName": "무협",
      "sheetName": "인물",
      "subcategoryName": "기본 분류",
      "tags": []
    }
  ]
}
```

## 3. 즐겨찾기 API (회원)

- GET `/api/v1/me/favorites`
- POST `/api/v1/me/favorites`
- DELETE `/api/v1/me/favorites/{ideaId}`
- POST `/api/v1/me/favorites/sync`

비회원은 서버 즐겨찾기 API를 사용할 수 없다.
sync 요청은 중복 제거 후 처리하며 초기 최대 입력 ID 수는 1,000개를 기본안으로 한다.

## 4. 자료실 API

- GET `/api/v1/library`
- GET `/api/v1/library/collections`
- GET `/api/v1/library/collections/{collectionId}`
- GET `/api/v1/library/ideas/{ideaId}`
- GET `/api/v1/library/guides`
- GET `/api/v1/library/guides/{guideId}`

목록 API는 페이지네이션을 지원한다.

## 5. 관리자 API (인증 및 권한 필수)

- POST `/api/v1/admin/imports/preview`
- POST `/api/v1/admin/imports`
- GET `/api/v1/admin/imports/{jobId}`
- POST `/api/v1/admin/translations/preview`
- POST `/api/v1/admin/translations/import`
- CRUD `/api/v1/admin/groups`
- CRUD `/api/v1/admin/sheets`
- CRUD `/api/v1/admin/subcategories`
- CRUD `/api/v1/admin/ideas`

실제 CRUD 경로와 PATCH/PUT 구분은 구현 시 REST 규칙에 따라 일관되게 확정한다.

## 6. AI API (후속 단계)

- POST `/api/v1/ai/projects`
- POST `/api/v1/ai/generations`
- GET `/api/v1/ai/generations/{jobId}`
- POST `/api/v1/ai/generations/{jobId}/cancel`
- GET `/api/v1/ai/projects`
- GET `/api/v1/ai/projects/{projectId}`

AI API는 회원 인증, 사용량 확인, 비용 제한, 요청 ID 중복 방지를 적용한다.

## 7. 오류 코드

- INVALID_SELECTION
- EMPTY_SELECTION
- NO_IDEAS
- INSUFFICIENT_IDEAS
- RATE_LIMITED
- UNAUTHENTICATED
- FORBIDDEN
- NOT_FOUND
- VALIDATION_ERROR
- DUPLICATE_DATA
- IMPORT_FAILED
- INTERNAL_ERROR

## 8. API 계약 테스트

각 API는 성공, 유효성 실패, 권한 실패, 데이터 없음, 비활성 데이터, 언어 번역 없음, 국가 비공개, rate limit을 테스트한다.
