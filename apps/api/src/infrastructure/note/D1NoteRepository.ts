import { desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { Note } from "../../domain/note/Note";
import type { NoteRepository } from "../../domain/note/NoteRepository";
import { notes } from "../db/schema";

export class D1NoteRepository implements NoteRepository {
  private readonly db;

  constructor(database: D1Database) {
    this.db = drizzle(database);
  }

  async findAllByOwner(ownerId: string): Promise<Note[]> {
    const rows = await this.db
      .select()
      .from(notes)
      .where(eq(notes.ownerId, ownerId))
      .orderBy(desc(notes.createdAt));
    return rows.map(
      (row) => new Note(row.id, row.ownerId, row.body, row.createdAt),
    );
  }
}
