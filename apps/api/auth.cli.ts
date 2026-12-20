import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { drizzle } from "drizzle-orm/d1";

// テーブル定義の生成専用。実行時には使わない
export const auth = betterAuth({
  database: drizzleAdapter(drizzle({} as D1Database), { provider: "sqlite" }),
  socialProviders: { google: { clientId: "", clientSecret: "" } },
});
