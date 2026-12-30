// 공통 도메인 규칙. 비즈니스 규칙은 여기에만 둔다.
// 1단계에서는 웹과 앱 양쪽의 import 연결을 확인하는 최소 export만 둔다.
export const APP_NAME = "아이디어뱅크";

/** 시트를 만들 때 자동으로 함께 만드는 기본 분류의 code. */
export const DEFAULT_SUBCATEGORY_CODE = "default";

/** 기본 분류의 언어별 표시 이름. 여기에 없는 언어는 번역 행을 만들지 않는다. */
export const DEFAULT_SUBCATEGORY_NAMES: Readonly<Record<string, string>> = {
  ko: "기본 분류",
  ja: "基本分類",
};
