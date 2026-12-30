import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "./generated/prisma/client";

export type Db = PrismaClient;

/** DB 클라이언트를 만든다. 연결 문자열은 호출하는 쪽이 환경변수에서 읽어 넘긴다. */
export function createDb(connectionString: string): Db {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}
