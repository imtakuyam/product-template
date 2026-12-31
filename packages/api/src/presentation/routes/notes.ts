import { Hono } from "hono";
import type { ListNotesResponse } from "shared";
import { listMyNotes } from "../../application/note/listMyNotes";
import { D1NoteRepository } from "../../infrastructure/note/D1NoteRepository";
import {
  type AuthenticatedEnv,
  requireSession,
} from "../middleware/requireSession";

export const notesRoute = new Hono<AuthenticatedEnv>();

notesRoute.use(requireSession);

notesRoute.get("/", async (c) => {
  const notes = await listMyNotes(
    new D1NoteRepository(c.env.DB),
    c.get("userId"),
  );
  const response: ListNotesResponse = {
    notes: notes.map((note) => ({
      id: note.id,
      body: note.body,
      createdAt: note.createdAt.toISOString(),
    })),
  };
  return c.json(response);
});
