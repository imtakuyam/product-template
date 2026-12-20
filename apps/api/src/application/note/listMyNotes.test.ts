import { describe, expect, it } from "vitest";
import { Note } from "../../domain/note/Note";
import type { NoteRepository } from "../../domain/note/NoteRepository";
import { listMyNotes } from "./listMyNotes";

const alice = "user-alice";
const bob = "user-bob";

function note(id: string, ownerId: string): Note {
  return new Note(
    id,
    ownerId,
    `body of ${id}`,
    new Date("2026-12-19T09:00:00Z"),
  );
}

class InMemoryNoteRepository implements NoteRepository {
  constructor(private readonly notes: Note[]) {}

  async findAllByOwner(ownerId: string): Promise<Note[]> {
    return this.notes.filter((n) => n.ownerId === ownerId);
  }
}

// 不具合で ownerId を無視して全件返してしまうリポジトリ
class LeakyNoteRepository implements NoteRepository {
  constructor(private readonly notes: Note[]) {}

  async findAllByOwner(): Promise<Note[]> {
    return this.notes;
  }
}

describe("listMyNotes", () => {
  it("自分のメモだけが返る", async () => {
    const repository = new InMemoryNoteRepository([
      note("a1", alice),
      note("b1", bob),
      note("a2", alice),
    ]);

    const result = await listMyNotes(repository, alice);

    expect(result.map((n) => n.id)).toEqual(["a1", "a2"]);
  });

  it("他人のメモは返らない", async () => {
    const repository = new InMemoryNoteRepository([note("b1", bob)]);

    const result = await listMyNotes(repository, alice);

    expect(result).toEqual([]);
  });

  it("リポジトリが他人のメモまで返しても、ユースケースが弾く", async () => {
    const repository = new LeakyNoteRepository([
      note("a1", alice),
      note("b1", bob),
    ]);

    const result = await listMyNotes(repository, alice);

    expect(result.map((n) => n.id)).toEqual(["a1"]);
  });
});
