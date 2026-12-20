import type { Note } from "../../domain/note/Note";
import type { NoteRepository } from "../../domain/note/NoteRepository";

export async function listMyNotes(
  repository: NoteRepository,
  userId: string,
): Promise<Note[]> {
  const notes = await repository.findAllByOwner(userId);
  // リポジトリに不具合があっても他人のメモを返さないよう、domain のルールでも確かめる
  return notes.filter((note) => note.canBeReadBy(userId));
}
