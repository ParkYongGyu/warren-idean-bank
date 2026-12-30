import { existsSync } from "node:fs";
import { resolve } from "node:path";

import { defineConfig } from "prisma/config";

// 값은 저장소 루트의 .env.local에 있고 Git에 올리지 않는다.
// CI처럼 파일이 없는 환경에서는 건너뛴다 (prisma generate는 DB 연결이 필요 없다).
const envFile = resolve(import.meta.dirname, "../../.env.local");
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // migration은 풀링을 거치지 않는 직접 연결을 쓴다.
    url: process.env.DATABASE_URL_UNPOOLED ?? "",
  },
});
