import { randomUUID } from "node:crypto";

import { DEFAULT_SUBCATEGORY_CODE } from "@idea-bank/core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createDb, type Db } from "../db";
import { createSheetWithDefaultSubcategory } from "./create-sheet";

const connectionString = process.env.DATABASE_URL;

// 개발용 DB에 실제로 쓰는 통합 테스트다. 테스트가 만든 행은 끝나면 지운다.
describe.skipIf(!connectionString)("createSheetWithDefaultSubcategory", () => {
  let db: Db;
  let groupId: string;
  const suffix = randomUUID().slice(0, 8);

  beforeAll(async () => {
    db = createDb(connectionString as string);
    const group = await db.group.create({
      data: { code: `test-group-${suffix}` },
    });
    groupId = group.id;
  });

  afterAll(async () => {
    await db.subcategory.deleteMany({ where: { sheet: { groupId } } });
    await db.sheet.deleteMany({ where: { groupId } });
    await db.group.delete({ where: { id: groupId } });
    await db.$disconnect();
  });

  it("시트와 함께 기본 분류를 정확히 하나 만든다", async () => {
    const created = await createSheetWithDefaultSubcategory(db, {
      groupId,
      code: `sheet-a-${suffix}`,
      translations: [
        { locale: "ko", name: "인물", translationStatus: "APPROVED" },
        { locale: "ja", name: "人物" },
      ],
    });

    const subcategories = await db.subcategory.findMany({
      where: { sheetId: created.sheetId },
      include: { translations: { orderBy: { locale: "asc" } } },
    });

    expect(subcategories).toHaveLength(1);
    const [subcategory] = subcategories;
    expect(subcategory?.id).toBe(created.defaultSubcategoryId);
    expect(subcategory?.isDefault).toBe(true);
    expect(subcategory?.code).toBe(DEFAULT_SUBCATEGORY_CODE);
    expect(
      subcategory?.translations.map((t) => [
        t.locale,
        t.name,
        t.translationStatus,
      ]),
    ).toEqual([
      ["ja", "基本分類", "DRAFT"],
      ["ko", "기본 분류", "APPROVED"],
    ]);
  });

  it("이름이 정해지지 않은 언어는 기본 분류 번역을 만들지 않는다", async () => {
    const created = await createSheetWithDefaultSubcategory(db, {
      groupId,
      code: `sheet-b-${suffix}`,
      translations: [{ locale: "en", name: "Characters" }],
    });

    const count = await db.subcategoryTranslation.count({
      where: { subcategoryId: created.defaultSubcategoryId },
    });
    expect(count).toBe(0);
  });

  it("실패하면 시트도 기본 분류도 남지 않는다", async () => {
    const code = `sheet-c-${suffix}`;

    // 같은 언어 번역을 두 번 넣어 UNIQUE(sheet_id, locale) 위반을 일으킨다.
    await expect(
      createSheetWithDefaultSubcategory(db, {
        groupId,
        code,
        translations: [
          { locale: "ko", name: "배경" },
          { locale: "ko", name: "배경 중복" },
        ],
      }),
    ).rejects.toThrow();

    expect(await db.sheet.count({ where: { groupId, code } })).toBe(0);
  });

  it("같은 그룹 안에서 시트 code가 중복되면 거부한다", async () => {
    const code = `sheet-d-${suffix}`;
    await createSheetWithDefaultSubcategory(db, {
      groupId,
      code,
      translations: [],
    });

    await expect(
      createSheetWithDefaultSubcategory(db, {
        groupId,
        code,
        translations: [],
      }),
    ).rejects.toThrow();

    expect(await db.sheet.count({ where: { groupId, code } })).toBe(1);
  });

  it("DB가 한 시트에 두 번째 기본 분류를 거부한다", async () => {
    const created = await createSheetWithDefaultSubcategory(db, {
      groupId,
      code: `sheet-e-${suffix}`,
      translations: [],
    });

    await expect(
      db.subcategory.create({
        data: {
          sheetId: created.sheetId,
          code: "another-default",
          isDefault: true,
        },
      }),
    ).rejects.toThrow();

    // 기본이 아닌 분류는 추가할 수 있다.
    await db.subcategory.create({
      data: { sheetId: created.sheetId, code: "extra" },
    });
    expect(
      await db.subcategory.count({ where: { sheetId: created.sheetId } }),
    ).toBe(2);
  });

  it("세부 분류가 있는 시트는 삭제할 수 없다", async () => {
    const created = await createSheetWithDefaultSubcategory(db, {
      groupId,
      code: `sheet-f-${suffix}`,
      translations: [],
    });

    await expect(
      db.sheet.delete({ where: { id: created.sheetId } }),
    ).rejects.toThrow();
  });
});
