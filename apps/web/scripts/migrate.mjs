import { spawnSync } from "cross-spawn";
import { readDatabaseId } from "./databaseId.mjs";

const TARGETS = {
  local: { isPreview: false, flags: ["--local"] },
  preview: { isPreview: true, flags: [] },
  production: { isPreview: false, flags: [] },
};

function isProductionBuild() {
  const { WORKERS_CI, WORKERS_CI_BRANCH } = process.env;
  return WORKERS_CI === "1" && WORKERS_CI_BRANCH === "main";
}

async function findProblem(name) {
  if (!Object.hasOwn(TARGETS, name)) {
    return `行き先は ${Object.keys(TARGETS).join(" / ")} のどれかにしてください`;
  }
  if (name === "production" && !isProductionBuild()) {
    return "本番のマイグレーションは、Workers Builds の main からだけ流せます";
  }
  const production = await readDatabaseId({ isPreview: false });
  const preview = await readDatabaseId({ isPreview: true });
  return name === "preview" && preview === production
    ? "プレビューの DB が、本番と同じ ID を指しています"
    : undefined;
}

// cf は --local がないとリモートに流すので、手で打たずにここを通す
async function migrate({ isPreview, flags }) {
  const id = await readDatabaseId({ isPreview });
  const { error, status } = spawnSync(
    "cf",
    [
      ...["d1", "migrations", "apply", id],
      ...["--dir", "../../packages/api/drizzle"],
      ...flags,
    ],
    { stdio: "inherit" },
  );
  if (error) {
    console.error(`cf を起動できませんでした：${error.message}`);
  }
  return status ?? 1;
}

const name = process.argv[2] ?? "";
const problem = await findProblem(name);
if (problem) {
  console.error(problem);
  process.exitCode = 1;
} else {
  process.exitCode = await migrate(TARGETS[name]);
}
