import { defineConfig, devices } from "@playwright/test";

// Next.js는 같은 폴더에서 개발 서버를 하나만 허용한다.
// 그래서 기본 포트를 쓰고, 이미 떠 있는 개발 서버가 있으면 그것을 재사용한다.
const PORT = 3000;

export default defineConfig({
  testDir: "./e2e",
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `pnpm exec next dev --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
