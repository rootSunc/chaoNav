import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { copy } from "../content";
import type { Note } from "../notes/types";
import { NotePage, NotesList } from "./Notes";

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

describe("notes pages", () => {
  it("lists essays in the order it is given", () => {
    render(<NotesList notes={[newer, older]} t={copy.en} />);

    const rows = screen.getAllByRole("link").slice(0, 2);
    expect(rows[0]).toHaveTextContent("A later note");
    expect(rows[0]).toHaveAttribute("href", "/notes/newer-note");
    expect(rows[0].querySelector(".note-row-lang")).toHaveTextContent("EN");
    expect(rows[0].querySelector(".note-row-lang")).toHaveAttribute("lang", "en");
    expect(rows[1]).toHaveTextContent("较早的一篇");
    expect(rows[1].querySelector(".note-row-lang")).toHaveTextContent("中文");
    expect(rows[1].querySelector(".note-row-lang")).toHaveAttribute("lang", "zh-Hans");
  });

  it("keeps the writing-language mark when the chrome is Chinese", () => {
    render(<NotesList notes={[newer]} t={copy.zh} />);

    expect(screen.getByRole("link", { name: /A later note/ }).querySelector(".note-row-lang")).toHaveTextContent(
      "EN",
    );
  });

  it("keeps the essay in its own language while the navigation follows the reader", () => {
    render(<NotePage note={older} newer={newer} older={null} t={copy.en} />);

    expect(screen.getByRole("article")).toHaveAttribute("lang", "zh-Hans");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("较早的一篇");
    expect(screen.getByText("正文甲")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Previous" })).toHaveAttribute(
      "href",
      "/notes/newer-note",
    );
    expect(screen.queryByRole("link", { name: "Next" })).not.toBeInTheDocument();
    expect(screen.getByRole("article")).toHaveTextContent("4 min");
  });
});
