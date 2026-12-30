import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { readDatabaseId } from "./databaseId.mjs";

const { scripts } = JSON.parse(readFileSync("package.json", "utf8"));
const production = await readDatabaseId({ isPreview: false });
const preview = await readDatabaseId({ isPreview: true });
const onMain = { WORKERS_CI: "1", WORKERS_CI_BRANCH: "main" };
const onBranch = { WORKERS_CI: "1", WORKERS_CI_BRANCH: "feature" };
const onComputer = { WORKERS_CI: "", WORKERS_CI_BRANCH: "main" };

// 書き方ではなく実際の宛先を見るため、引数を記録するだけの偽の cf で scripts を動かす
function recordCalls(script, environment) {
  const directory = mkdtempSync(join(tmpdir(), "fake-cf-"));
  const log = join(directory, "calls");
  writeFileSync(log, "");
  writeFileSync(
    join(directory, "cf"),
    // マイグレーションだけ失敗させて、後ろのデプロイに進まないことも見る
    `#!/bin/sh\necho "$*" >> "${log}"\n[ "$2" != migrations ]\n`,
    { mode: 0o755 },
  );
  spawnSync("sh", ["-c", scripts[script]], {
    env: {
      ...process.env,
      ...environment,
      PATH: directory + delimiter + process.env.PATH,
      // 万一本物の cf が呼ばれても、手元のログインで本番に届かないようにする
      CLOUDFLARE_API_TOKEN: "invalid",
    },
    stdio: "ignore",
  });
  const calls = readFileSync(log, "utf8").split("\n").filter(Boolean);
  rmSync(directory, { recursive: true });
  return calls;
}

const migration = (id, flags = "") =>
  `d1 migrations apply ${id} --dir ../../packages/api/drizzle${flags}`;

const expectations = [
  ["db:migrate:local", onComputer, [migration(production, " --local")]],
  ["db:migrate:preview", onComputer, [migration(preview)]],
  ["db:migrate:production", onComputer, []],
  ["db:migrate:production", onBranch, []],
  ["db:migrate:production", onMain, [migration(production)]],
  ["deploy:production", onMain, ["build", migration(production)]],
  ["deploy:preview", onBranch, [migration(preview)]],
];

for (const [script, environment, expected] of expectations) {
  const actual = recordCalls(script, environment);
  if (actual.join("\n") !== expected.join("\n")) {
    console.error(
      `${script}（${JSON.stringify(environment)}）が想定と違う cf を呼びます`,
      { expected, actual },
    );
    process.exitCode = 1;
  }
}
