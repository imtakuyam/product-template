export * from "./auth-schema";

import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

// テンプレート用のサンプル。プロダクトを作るときに置き換える
export const notes = sqliteTable(
  "notes",
  {
    id: text("id").primaryKey(),
    ownerId: text("owner_id").notNull(),
    body: text("body").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (t) => [index("notes_owner_id_idx").on(t.ownerId)],
);
