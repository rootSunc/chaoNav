import type { Copy } from "../content";
import { formatNoteDate } from "../notes/order";
import { noteLangMark, noteLangTag, type Note } from "../notes/types";

export function NotesList({
  notes,
  t,
}: {
  readonly notes: readonly Note[];
  readonly t: Copy;
}) {
  return (
    <section className="notes wrap" aria-labelledby="notes-title">
      <h1 id="notes-title" className="notes-title">
        {t.notesLead}
      </h1>
      <ul className="note-list">
        {notes.map((note) => (
          <li key={note.id}>
            <a className="note-row" href={`/notes/${note.id}`}>
              <span className="note-row-when mono">
                <time dateTime={note.date}>{formatNoteDate(note.date)}</time>
                <span className="note-row-lang" lang={noteLangTag(note.lang)}>
                  {noteLangMark(note.lang)}
                </span>
              </span>
              <span>
                <span className="note-row-title">{note.title}</span>
                <span className="note-row-summary">{note.summary}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="note-feed">
        <a className="out-link" href="/notes/rss.xml">
          {t.notesRss}
        </a>
      </p>
    </section>
  );
}

export function NotePage({
  note,
  newer,
  older,
  t,
}: {
  readonly note: Note;
  readonly newer: Note | null;
  readonly older: Note | null;
  readonly t: Copy;
}) {
  return (
    <article
      className="note wrap"
      lang={noteLangTag(note.lang)}
      aria-labelledby="notes-title"
    >
      <h1 id="notes-title">{note.title}</h1>
      <p className="note-meta mono">
        <time dateTime={note.date}>{formatNoteDate(note.date)}</time>
        {" · "}
        {t.notesMinutes(note.minutes)}
      </p>
      {note.sections.map((section, sectionIndex) => (
        <section className="note-section" key={sectionIndex}>
          <h2>{section.heading}</h2>
          {section.paragraphs.map((paragraph, paragraphIndex) => (
            <p key={paragraphIndex}>{paragraph}</p>
          ))}
        </section>
      ))}
      <p className="note-nav">
        {newer && (
          <a className="out-link" href={`/notes/${newer.id}`} rel="prev">
            {t.notesNewer}
          </a>
        )}
        {older && (
          <a className="out-link" href={`/notes/${older.id}`} rel="next">
            {t.notesOlder}
          </a>
        )}
        <a className="out-link" href="/notes">
          {t.notesAll}
        </a>
      </p>
    </article>
  );
}

export function MissingPage({ t }: { readonly t: Copy }) {
  return (
    <section className="notes wrap" aria-labelledby="missing-title">
      <h1 id="missing-title" className="notes-title">
        {t.missingLead}
      </h1>
      <p className="note-nav">
        <a className="out-link" href="/">
          {t.missingHome}
        </a>
        <a className="out-link" href="/notes">
          {t.notesAll}
        </a>
      </p>
    </section>
  );
}

export function NoteMissing({ t }: { readonly t: Copy }) {
  return (
    <section className="notes wrap" aria-labelledby="notes-title">
      <h1 id="notes-title" className="notes-title">
        {t.notesMissing}
      </h1>
      <p className="note-nav">
        <a className="out-link" href="/notes">
          {t.notesAll}
        </a>
      </p>
    </section>
  );
}
