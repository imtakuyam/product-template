import config from "../cloudflare.config.ts";

// cf と同じように設定を評価して、実際に使われる D1 の ID を取り出す
export async function readDatabaseId({ isPreview }) {
  const { worker } = await config({ isPreview, mode: "production" });
  const id = worker.env.DB?.id;
  if (!id) {
    throw new Error("cloudflare.config.ts の DB に id が必要です");
  }
  return id;
}
