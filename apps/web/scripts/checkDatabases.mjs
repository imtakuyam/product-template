import { readDatabaseId } from "./databaseId.mjs";

const production = await readDatabaseId({ isPreview: false });
const preview = await readDatabaseId({ isPreview: true });

if (production === preview) {
  console.error(
    "cloudflare.config.ts のプレビューの DB が、本番と同じ ID を指しています",
  );
  process.exitCode = 1;
}
