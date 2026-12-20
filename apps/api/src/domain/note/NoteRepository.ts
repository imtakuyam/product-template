import type { Note } from "./Note";

// 持ち主のいるデータなので、ownerId なしで取得できるメソッドは作らない
export interface NoteRepository {
  findAllByOwner(ownerId: string): Promise<Note[]>;
}
