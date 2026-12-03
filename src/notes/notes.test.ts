import { describe, expect, it } from "vitest";
import { notesByDate, noteNeighbors } from "./order";
import { parseRoute } from "./route";
import type { Note } from "./types";

const older: Note = {
  id: "older-note",
  lang: "zh",
  title: "较早的一篇",
  summary: "摘要甲",
  date: "2026-01-02",
  minutes: 4,
  sections: [{ heading: "一", paragraphs: ["正文甲"] }],
};

const newer: Note = {
  id: "newer-note",
  lang: "en",
  title: "A later note",
  summary: "The later summary.",
  date: "2026-03-04",
  minutes: 9,
  sections: [{ heading: "Start", paragraphs: ["The body stays in English."] }],
};

describe("notes", () => {
  it("sorts newest first", () => {
    expect(notesByDate([older, newer]).map((note) => note.id)).toEqual([
      "newer-note",
      "older-note",
    ]);
  });

  it("points previous at the newer essay and next at the older one", () => {
    const list = notesByDate([older, newer]);
    expect(noteNeighbors(list, "newer-note")).toMatchObject({
      newer: null,
      older: { id: "older-note" },
    });
    expect(noteNeighbors(list, "missing")).toBeNull();
  });

  it("reads the notes paths and treats other addresses as missing", () => {
    expect(parseRoute("/notes")).toEqual({ name: "notes" });
    expect(parseRoute("/notes/")).toEqual({ name: "notes" });
    expect(parseRoute("/notes/older-note")).toEqual({
      name: "note",
      id: "older-note",
    });
    expect(parseRoute("/projects")).toEqual({ name: "projects" });
    expect(parseRoute("/")).toEqual({ name: "home" });
    expect(parseRoute("/somewhere")).toEqual({ name: "missing" });
  });
});
