import { afterEach, describe, expect, it, vi } from "vitest";
import type { ApiEnv } from "./env";
import app from "./index";

// プレビューと同じく BETTER_AUTH_URL を渡さない
const previewEnv: ApiEnv = {
  DB: {} as D1Database,
  BETTER_AUTH_SECRET: "test-secret-test-secret-test-secret",
  GOOGLE_CLIENT_ID: "test-id",
  GOOGLE_CLIENT_SECRET: "test-secret",
};

describe("BETTER_AUTH_URL がない環境", () => {
  it.each([
    ["/api/health", 200],
    ["/api/notes", 401],
    ["/api/dev/login", 404],
  ])("%s は %i を返す", async (path, status) => {
    const response = await app.request(path, {}, previewEnv);
    expect(response.status).toBe(status);
  });
});

describe.each([
  ["ない", undefined],
  ["空の", ""],
])("BETTER_AUTH_SECRET が%s環境", (_, secret) => {
  const env = { ...previewEnv, BETTER_AUTH_SECRET: secret };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each(["/api/notes", "/api/auth/get-session"])(
    "%s は 500 を返し、足りない名前はログにだけ出す",
    async (path) => {
      const log = vi.spyOn(console, "error").mockImplementation(() => {});
      const response = await app.request(path, {}, env);
      expect(response.status).toBe(500);
      expect(await response.text()).not.toContain("BETTER_AUTH_SECRET");
      expect(String(log.mock.calls[0]?.[0])).toContain("BETTER_AUTH_SECRET");
    },
  );

  it("/api/health は 200 を返す", async () => {
    const response = await app.request("/api/health", {}, env);
    expect(response.status).toBe(200);
  });
});
