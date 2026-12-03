import { compareNotes } from "./order";
import type { Note } from "./types";

type NoteModule = { readonly note: Note };

const modules = import.meta.glob("./entries/*.ts", {
  eager: true,
}) as Record<string, NoteModule>;

/** Published essays, newest first. */
export const notes: readonly Note[] = Object.values(modules)
  .map((mod) => mod.note)
  .sort(compareNotes);
