import { describe, expect, it } from "vitest";

import { APP_NAME } from "./index";

describe("@idea-bank/core", () => {
  it("exports the app name", () => {
    expect(APP_NAME).toBe("아이디어뱅크");
  });
});
