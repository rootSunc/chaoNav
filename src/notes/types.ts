/** One essay. Add `entries/<id>.ts` exporting `note` of this shape. */

export type NoteLang = "en" | "zh";

/** The prose language, written in that language, so the list mark does not follow the UI. */
export function noteLangMark(lang: NoteLang): "EN" | "中文" {
  return lang === "zh" ? "中文" : "EN";
}

export function noteLangTag(lang: NoteLang): "en" | "zh-Hans" {
  return lang === "zh" ? "zh-Hans" : "en";
}

export type NoteSection = {
  readonly heading: string;
  readonly paragraphs: readonly string[];
};

export type Note = {
  /** Lowercase slug. It becomes `/notes/<id>`. */
  readonly id: string;
  /** Language of the prose. The masthead still follows the reader's choice. */
  readonly lang: NoteLang;
  readonly title: string;
  readonly summary: string;
  /** `YYYY-MM-DD`. */
  readonly date: string;
  readonly minutes: number;
  readonly sections: readonly NoteSection[];
};
