// Every richdocs page numbers its headings by nesting (1, 1.1, 1.1.1) with
// the docs/toc-sidebar outline, so headings and contents entries agree and
// anchors stay as authored. A document already numbered in its source, by
// scripts/structure.py --fix-headings, keeps its own numbers instead, so no
// heading ever shows two.

// The numeric prefix structure.py writes and recognises: "1. ", "1.2 ", "1.2.3. ".
const SOURCE_NUMBER = /^(?:\d+(?:\.\d+)+\.?|\d+\\?\.)[ \t]+/;

/** True when every heading text already starts with an outline number. */
export function hasSourceNumbers(texts: readonly string[]): boolean {
  return texts.length > 0 && texts.every((text) => SOURCE_NUMBER.test(text.trim()));
}
