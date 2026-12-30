-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "content_status" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateEnum
CREATE TYPE "translation_status" AS ENUM ('DRAFT', 'REVIEW', 'APPROVED', 'NEEDS_UPDATE');

-- CreateTable
CREATE TABLE "groups" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "code" VARCHAR(64) NOT NULL,
    "status" "content_status" NOT NULL DEFAULT 'ACTIVE',
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "groups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "group_translations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "group_id" UUID NOT NULL,
    "locale" VARCHAR(10) NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "translation_status" "translation_status" NOT NULL DEFAULT 'DRAFT',

    CONSTRAINT "group_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sheets" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "group_id" UUID NOT NULL,
    "code" VARCHAR(64) NOT NULL,
    "status" "content_status" NOT NULL DEFAULT 'ACTIVE',
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "sheets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sheet_translations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "sheet_id" UUID NOT NULL,
    "locale" VARCHAR(10) NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "translation_status" "translation_status" NOT NULL DEFAULT 'DRAFT',

    CONSTRAINT "sheet_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subcategories" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "sheet_id" UUID NOT NULL,
    "code" VARCHAR(64) NOT NULL,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "status" "content_status" NOT NULL DEFAULT 'ACTIVE',
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "subcategories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subcategory_translations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "subcategory_id" UUID NOT NULL,
    "locale" VARCHAR(10) NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "translation_status" "translation_status" NOT NULL DEFAULT 'DRAFT',

    CONSTRAINT "subcategory_translations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "groups_code_key" ON "groups"("code");

-- CreateIndex
CREATE INDEX "groups_status_sort_order_idx" ON "groups"("status", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "group_translations_group_id_locale_key" ON "group_translations"("group_id", "locale");

-- CreateIndex
CREATE INDEX "sheets_group_id_status_sort_order_idx" ON "sheets"("group_id", "status", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "sheets_group_id_code_key" ON "sheets"("group_id", "code");

-- CreateIndex
CREATE UNIQUE INDEX "sheet_translations_sheet_id_locale_key" ON "sheet_translations"("sheet_id", "locale");

-- CreateIndex
CREATE INDEX "subcategories_sheet_id_status_sort_order_idx" ON "subcategories"("sheet_id", "status", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "subcategories_sheet_id_code_key" ON "subcategories"("sheet_id", "code");

-- CreateIndex
CREATE UNIQUE INDEX "subcategory_translations_subcategory_id_locale_key" ON "subcategory_translations"("subcategory_id", "locale");

-- AddForeignKey
ALTER TABLE "group_translations" ADD CONSTRAINT "group_translations_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sheets" ADD CONSTRAINT "sheets_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "groups"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sheet_translations" ADD CONSTRAINT "sheet_translations_sheet_id_fkey" FOREIGN KEY ("sheet_id") REFERENCES "sheets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subcategories" ADD CONSTRAINT "subcategories_sheet_id_fkey" FOREIGN KEY ("sheet_id") REFERENCES "sheets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subcategory_translations" ADD CONSTRAINT "subcategory_translations_subcategory_id_fkey" FOREIGN KEY ("subcategory_id") REFERENCES "subcategories"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- 시트당 기본 분류는 최대 하나다. Prisma schema로는 표현할 수 없어 직접 추가한다.
-- "최소 하나"는 시트 생성 트랜잭션과 서비스 규칙이 보장한다.
CREATE UNIQUE INDEX "subcategories_sheet_id_default_key" ON "subcategories"("sheet_id") WHERE "is_default";
