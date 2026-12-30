import { spawnSync } from "node:child_process";
import { readDatabaseId } from "./databaseId.mjs";

// cf は --local がないとリモートに流すので、手で打たずにここを通す
const { status } = spawnSync(
  "cf",
  [
    "d1",
    "migrations",
    "apply",
    await readDatabaseId({ isPreview: false }),
    "--dir",
    "../../packages/api/drizzle",
    "--local",
  ],
  { stdio: "inherit" },
);
process.exitCode = status ?? 1;
