import {
  DEFAULT_SUBCATEGORY_CODE,
  DEFAULT_SUBCATEGORY_NAMES,
} from "@idea-bank/core";

import type { Db } from "../db";
import type { TranslationStatus } from "../generated/prisma/enums";

export interface SheetTranslationInput {
  locale: string;
  name: string;
  description?: string;
  translationStatus?: TranslationStatus;
}

export interface CreateSheetInput {
  groupId: string;
  code: string;
  sortOrder?: number;
  translations: SheetTranslationInput[];
}

export interface CreatedSheet {
  sheetId: string;
  defaultSubcategoryId: string;
}

/**
 * 시트와 기본 분류를 하나의 트랜잭션으로 만든다 (FR-CAT-002).
 * 어느 한쪽이라도 실패하면 둘 다 만들어지지 않는다.
 *
 * 기본 분류의 번역은 시트 번역이 있는 언어 중 DEFAULT_SUBCATEGORY_NAMES에 이름이 있는 언어에만 만들고,
 * 검수 상태는 그 언어의 시트 번역 상태를 따른다.
 */
export async function createSheetWithDefaultSubcategory(
  db: Db,
  input: CreateSheetInput,
): Promise<CreatedSheet> {
  return db.$transaction(async (tx) => {
    const sheet = await tx.sheet.create({
      data: {
        groupId: input.groupId,
        code: input.code,
        sortOrder: input.sortOrder ?? 0,
        translations: {
          create: input.translations.map((t) => ({
            locale: t.locale,
            name: t.name,
            description: t.description,
            translationStatus: t.translationStatus,
          })),
        },
      },
      select: { id: true },
    });

    const defaultTranslations = input.translations.flatMap((t) => {
      const name = DEFAULT_SUBCATEGORY_NAMES[t.locale];
      return name === undefined
        ? []
        : [{ locale: t.locale, name, translationStatus: t.translationStatus }];
    });

    const subcategory = await tx.subcategory.create({
      data: {
        sheetId: sheet.id,
        code: DEFAULT_SUBCATEGORY_CODE,
        isDefault: true,
        translations: { create: defaultTranslations },
      },
      select: { id: true },
    });

    return { sheetId: sheet.id, defaultSubcategoryId: subcategory.id };
  });
}
