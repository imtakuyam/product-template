import type { NoteResponse } from "shared";

export function NoteList({ notes }: { notes: NoteResponse[] }) {
  if (notes.length === 0) {
    return <p>メモはまだありません</p>;
  }
  return (
    <ul className="list-disc pl-5">
      {notes.map((note) => (
        <li key={note.id}>{note.body}</li>
      ))}
    </ul>
  );
}
