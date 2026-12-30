import { createMiddleware } from "hono/factory";
import type { ApiEnv } from "../../env";
import { createAuth } from "../../infrastructure/auth/auth";

export type AuthenticatedEnv = {
  Bindings: ApiEnv;
  Variables: { userId: string };
};

export const requireSession = createMiddleware<AuthenticatedEnv>(
  async (c, next) => {
    const session = await createAuth(c.env).api.getSession({
      headers: c.req.raw.headers,
    });
    if (!session) {
      return c.json({ error: "unauthorized" }, 401);
    }
    c.set("userId", session.user.id);
    await next();
  },
);
