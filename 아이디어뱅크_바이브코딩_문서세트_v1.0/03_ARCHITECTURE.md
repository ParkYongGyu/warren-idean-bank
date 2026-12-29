# 기술 아키텍처 설계서

## 1. 권장 기술 스택

| 영역 | 기술 |
|---|---|
| 웹 | Next.js + TypeScript |
| 모바일 앱 | React Native + Expo |
| API | Next.js Route Handlers, `/api/v1` |
| DB | Neon PostgreSQL |
| ORM | Prisma |
| 파일 | Vercel Blob |
| 배포 | Vercel |
| 소스 관리 | GitHub |
| 모노레포 | pnpm workspace + Turborepo |
| 테스트 | Vitest, Playwright, 모바일 기기 테스트 |

주의: Vercel Hobby 플랜은 상업적 사용 제한이 있을 수 있다. 광고 수익 서비스 공개 전 약관과 적합한 플랜을 반드시 확인한다.

## 2. 구조 원칙

- 모듈형 모놀리스로 시작한다.
- 초기부터 마이크로서비스로 분리하지 않는다.
- 웹과 앱은 같은 API와 데이터 규칙을 사용한다.
- UI는 각 플랫폼에 맞게 별도로 구성한다.
- 서버 전용 코드와 클라이언트 코드를 분리한다.
- 핵심 비즈니스 규칙을 화면 컴포넌트에 중복 구현하지 않는다.

## 3. 모노레포 구조

```text
apps/
  web/                 # Next.js 웹
  mobile/              # Expo 앱
packages/
  core/                # 공통 도메인 규칙
  validation/           # Zod 등 요청·응답 스키마
  api-client/           # 공통 API 클라이언트
  i18n/                 # 언어 리소스 및 locale 처리
  config/               # 공통 설정
  server/               # 서버 전용 모듈
```

실제 초기 디렉터리와 패키지 의존성은 프로젝트 생성 시 lockfile 및 배포 환경과 함께 검증한다.

## 4. 서버 모듈 권장 구분

- catalog: 그룹·시트·세부 분류
- ideas: 아이디어 원본·번역
- random: 랜덤 추출
- content-import: Excel/CSV 가져오기
- library: 자료실·컬렉션·가이드
- auth: Google OAuth 및 세션
- favorites: 즐겨찾기
- admin: 관리자 권한과 작업
- ai: 후속 기능
- files: Blob 추상화

## 5. 데이터 흐름

### 랜덤 추출
클라이언트 → `/api/v1/ideas/random` → 요청 검증 → 국가·언어·분류·공개 조건 확인 → idea ID 후보 조회 → 무작위 선택 → 번역 데이터 결합 → 응답

### 콘텐츠 등록
관리자 → 임시 파일 처리 → 형식 검사 → 행 분석 → 중복 검사 → 미리보기 → 트랜잭션 단위 등록 → 작업 결과

### 번역 등록
번역 CSV → idea_id 검증 → target locale 검증 → 미리보기 → 번역 레코드 등록/수정 → 검수 상태 기록

## 6. 환경 분리

- local development
- preview/staging
- production

각 환경은 별도 DB 연결 문자열과 인증 callback URL을 사용한다. 운영 데이터가 개발 환경으로 복제되지 않도록 한다.

## 7. 파일 저장

- Vercel Blob에는 콘텐츠 이미지 및 PDF를 저장한다.
- Excel/CSV 작업 파일은 임시 처리 파일이며 영구 콘텐츠 Blob에 저장하지 않는다.
- 파일 메타데이터는 Neon에 저장한다.
- Blob 접근 로직은 `FileStorage` 인터페이스 등으로 추상화한다.

## 8. 데이터베이스 마이그레이션

- Prisma migration을 버전 관리한다.
- 운영 DB migration을 서버 시작 시 자동 실행하지 않는다.
- 운영 반영 전 백업, migration 검토, 별도 실행 및 검증을 수행한다.

## 9. 아키텍처 결정 보류

- Google OAuth 구현 라이브러리
- 관리자 최초 계정 생성 방식
- 비동기 AI 작업 큐 제공자
- 이미지 최적화·변환 파이프라인
- 이메일 발송 공급자
- 초기 서비스 운영에 필요한 Vercel 플랜

위 항목은 코드 작성 전에 현재 공식 문서와 플랜 제약을 확인한다.
