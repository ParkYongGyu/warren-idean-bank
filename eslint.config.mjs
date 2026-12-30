import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import prettier from "eslint-config-prettier";
import tseslint from "typescript-eslint";

export default defineConfig([
  globalIgnores([
    "**/node_modules/**",
    "**/.next/**",
    "**/.expo/**",
    "**/.turbo/**",
    "**/dist/**",
    "**/coverage/**",
    "**/next-env.d.ts",
    "**/expo-env.d.ts",
    "**/src/generated/**",
  ]),
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    // 서버 전용 코드와 DB 클라이언트가 모바일 번들이나 공통 패키지로 새지 않게 한다.
    // apps/web은 Route Handler 등 서버 코드에서 써야 하므로 여기서 막지 않는다.
    files: [
      "apps/mobile/**",
      "packages/core/**",
      "packages/validation/**",
      "packages/api-client/**",
      "packages/i18n/**",
      "packages/config/**",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@idea-bank/server", "@idea-bank/server/*", "@prisma/*"],
              message:
                "서버 전용 모듈이다. apps/web의 서버 코드나 packages/server에서만 쓴다.",
            },
          ],
        },
      ],
    },
  },
  prettier,
]);
