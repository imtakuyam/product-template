import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { API } from "typescript/sync";

const WRANGLER_CONFIG = "wrangler.jsonc";
const MIGRATIONS_CONFIG = "wrangler.preview-migrations.jsonc";

function readConfig(typescript, fileName) {
  const path = fileURLToPath(new URL(`../${fileName}`, import.meta.url));
  const { config, error } = typescript.parseConfigFileTextToJson(
    path,
    readFileSync(path, "utf8"),
  );
  if (error) {
    throw new Error(`${fileName} を読めません: ${JSON.stringify(error)}`);
  }
  return config;
}

function databaseIds(config) {
  return (config?.d1_databases ?? []).map((database) => database.database_id);
}

function findProblems(wranglerConfig, migrationsConfig) {
  const production = databaseIds(wranglerConfig);
  const preview = databaseIds(wranglerConfig.previews);
  const migrations = databaseIds(migrationsConfig);

  // ID がないと比べられないまま通ってしまうので、先に止める
  const hasMissingId = [production, preview, migrations].some(
    (ids) => ids.length === 0 || ids.some((id) => !id),
  );
  if (hasMissingId) {
    return [
      `${WRANGLER_CONFIG} の上の階層と previews、${MIGRATIONS_CONFIG} のすべてに database_id が必要です`,
    ];
  }

  const problems = [];
  if (preview.some((id) => production.includes(id))) {
    problems.push(
      `${WRANGLER_CONFIG} の previews が、本番と同じ database_id を指しています`,
    );
  }
  if (preview.toSorted().join() !== migrations.toSorted().join()) {
    problems.push(
      `${MIGRATIONS_CONFIG} と ${WRANGLER_CONFIG} の previews の database_id が違います`,
    );
  }
  return problems;
}

const typescript = new API();
try {
  const problems = findProblems(
    readConfig(typescript, WRANGLER_CONFIG),
    readConfig(typescript, MIGRATIONS_CONFIG),
  );
  for (const problem of problems) {
    console.error(problem);
  }
  process.exitCode = problems.length > 0 ? 1 : 0;
} finally {
  typescript.close();
}
