import { describe, expect, it } from "vitest";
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
