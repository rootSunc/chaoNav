import type { Note } from "./types";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isNoteSlug(id: string) {
  return SLUG.test(id);
}

/** Newest first. A tie falls back to the slug so the order never drifts. */
export function compareNotes(a: Note, b: Note) {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

export function notesByDate(list: readonly Note[]) {
  return [...list].sort(compareNotes);
}

export function formatNoteDate(date: string) {
  return date.replaceAll("-", ".");
}

export function noteNeighbors(list: readonly Note[], id: string) {
  const index = list.findIndex((note) => note.id === id);
  if (index < 0) return null;
  return {
    note: list[index],
    newer: index > 0 ? list[index - 1] : null,
    older: index < list.length - 1 ? list[index + 1] : null,
  };
}
