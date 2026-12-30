export type ApiEnv = {
  DB: D1Database;
  BETTER_AUTH_SECRET: string;
  // プレビューでは URL がブランチごとに変わるので渡さない
  BETTER_AUTH_URL?: string;
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
};
