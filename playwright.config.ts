import { defineConfig } from "@playwright/test";
const local = "http://127.0.0.1:3181";
export default defineConfig({
  testDir: "tests",
  timeout: 60000,
  workers: 2,
  reporter: "list",
  use: {
    baseURL: process.env.TEST_URL || local,
    channel: process.env.PW_CHANNEL || undefined,
    trace: "retain-on-failure",
  },
  webServer: process.env.TEST_URL
    ? undefined
    : {
        command: "node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3181",
        url: local,
        reuseExistingServer: true,
      },
});
