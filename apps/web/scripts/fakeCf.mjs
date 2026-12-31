import { appendFileSync } from "node:fs";

// checkMigrations.mjs が、本物の cf の代わりに呼ぶ
const args = process.argv.slice(2);
appendFileSync(process.env.FAKE_CF_LOG, `${args.join(" ")}\n`);

// マイグレーションだけ失敗させて、後ろのデプロイに進まないことも見る
process.exitCode = args[1] === "migrations" ? 1 : 0;
