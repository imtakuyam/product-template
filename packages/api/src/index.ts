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

// 動作確認用のログインページ。手元でだけ動く。Web ができたら消す
app.get("/api/dev/login", (c) => {
  if (!c.env.BETTER_AUTH_URL?.startsWith("http://localhost")) {
    return c.notFound();
  }
  return c.html(`<!doctype html>
<button id="login">Google でログイン</button>
<script>
  document.getElementById("login").onclick = async () => {
    const res = await fetch("/api/auth/sign-in/social", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider: "google", callbackURL: "/api/auth/get-session" }),
    });
    const data = await res.json();
    location.href = data.url;
  };
</script>`);
});

export default app;
