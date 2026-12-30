import { existsSync } from "node:fs";
import { resolve } from "node:path";

import { defineConfig } from "vitest/config";

// 통합 테스트는 저장소 루트 .env.local의 DATABASE_URL(개발용 DB)을 쓴다.
// 파일이 없으면(CI 등) DB가 필요한 테스트는 건너뛴다.
const envFile = resolve(import.meta.dirname, "../../.env.local");
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    fileParallelism: false,
  },
});
