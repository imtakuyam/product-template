import type { ListNotesResponse, NoteResponse } from "shared";

export async function fetchMyNotes(): Promise<NoteResponse[] | "signedOut"> {
  const response = await fetch("/api/notes");
  if (response.status === 401) {
    return "signedOut";
  }
  if (!response.ok) {
    throw new Error(`/api/notes が ${response.status} を返しました`);
  }
  const { notes }: ListNotesResponse = await response.json();
  return notes;
}
