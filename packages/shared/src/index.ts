export type NoteResponse = {
  id: string;
  body: string;
  createdAt: string;
};

export type ListNotesResponse = {
  notes: NoteResponse[];
};
