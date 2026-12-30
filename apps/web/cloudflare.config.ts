import { bindings, defineConfig, defineWorker } from "cf/config";

// 仮の ID も UUID の形にする。違う形だと、ローカルのマイグレーションが失敗する
const PRODUCTION_DATABASE_ID = "00000000-0000-4000-8000-000000000001";
const PREVIEW_DATABASE_ID = "00000000-0000-4000-8000-000000000002";

export default defineConfig(({ isPreview }) => ({
  worker: defineWorker({
    name: "replace-with-product",
    entrypoint: "./worker/index.ts",
    compatibilityDate: "2026-12-01",
    compatibilityFlags: ["nodejs_compat"],
    observability: { enabled: true },
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({
        id: isPreview ? PREVIEW_DATABASE_ID : PRODUCTION_DATABASE_ID,
      }),
      // ここで宣言しない秘密情報は、手元の .dev.vars に書いても渡らない
      BETTER_AUTH_SECRET: bindings.secret(),
      GOOGLE_CLIENT_ID: bindings.secret(),
      GOOGLE_CLIENT_SECRET: bindings.secret(),
      // プレビューの URL はブランチごとに変わるので、決め打ちしない
      ...(isPreview ? {} : { BETTER_AUTH_URL: bindings.secret() }),
    },
  }),
}));
