import { APP_NAME } from "@idea-bank/core";
import { expect, test } from "@playwright/test";

test("홈 화면이 공통 패키지의 앱 이름을 보여 준다", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(APP_NAME);
});
