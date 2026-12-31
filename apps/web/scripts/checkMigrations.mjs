import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readDatabaseId } from "./databaseId.mjs";

const fakeCf = fileURLToPath(new URL("fakeCf.mjs", import.meta.url));
const { scripts } = JSON.parse(readFileSync("package.json", "utf8"));
const production = await readDatabaseId({ isPreview: false });
const preview = await readDatabaseId({ isPreview: true });
const onMain = { WORKERS_CI: "1", WORKERS_CI_BRANCH: "main" };
const onBranch = { WORKERS_CI: "1", WORKERS_CI_BRANCH: "feature" };
const onComputer = { WORKERS_CI: "", WORKERS_CI_BRANCH: "main" };

// Windows は cf.cmd を、それ以外は cf を見つける
function writeFakeCf(directory) {
  writeFileSync(
    join(directory, "cf"),
    `#!/bin/sh\nexec node "${fakeCf}" "$@"\n`,
    { mode: 0o755 },
  );
  writeFileSync(join(directory, "cf.cmd"), `@node "${fakeCf}" %*\r\n`);
}

// 書き方ではなく実際の宛先を見るため、引数を記録するだけの偽の cf で scripts を動かす
function recordCalls(script, environment) {
  const directory = mkdtempSync(join(tmpdir(), "fake-cf-"));
  const log = join(directory, "calls");
  writeFileSync(log, "");
  writeFakeCf(directory);
  // scripts は && を含む1本の文字列なので、pnpm と同じく OS の標準のシェルで動かす
  const { error } = spawnSync(scripts[script], {
    shell: true,
    env: {
      ...process.env,
      ...environment,
      FAKE_CF_LOG: log,
      PATH: directory + delimiter + process.env.PATH,
      // 万一本物の cf が呼ばれても、手元のログインで本番に届かないようにする
      CLOUDFLARE_API_TOKEN: "invalid",
    },
    stdio: "ignore",
  });
  const calls = readFileSync(log, "utf8").split("\n").filter(Boolean);
  rmSync(directory, { recursive: true });
  if (error) {
    throw error;
  }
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
