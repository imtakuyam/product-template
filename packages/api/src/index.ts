import { Hono } from "hono";
import type { ApiEnv } from "./env";
import { createAuth } from "./infrastructure/auth/auth";
import { notesRoute } from "./presentation/routes/notes";

const app = new Hono<{ Bindings: ApiEnv }>();

app.get("/api/health", (c) => c.json({ ok: true }));

// 認証の入口。ログイン、ログアウト、セッション確認などは全部ここを通る
app.on(["GET", "POST"], "/api/auth/*", (c) =>
  createAuth(c.env).handler(c.req.raw),
);

app.route("/api/notes", notesRoute);

export default app;
