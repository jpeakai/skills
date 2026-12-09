# Findings

Every persona returns one JSON object and nothing else.
The merge script reads it, so a field outside this shape is ignored and a malformed Finding is dropped.

```json
{
  "persona": "correctness",
  "findings": [
    {
      "file": "src/pager.py",
      "line": 42,
      "quote": "for i in range(1, len(items), size)",
      "severity": "P1",
      "confidence": "high",
      "title": "First page skips item zero",
      "scenario": "page([a, b, c], 2) returns [[b, c]], so the first item is never shown.",
      "fix": "Start the range at 0."
    }
  ]
}
```

## Fields

- **`file`:** the path as the diff names it on the new side, without the `b/` prefix.
- **`line`:** the new-side line number of an added line in the diff.
- **`quote`:** text copied from that exact line; the merge script drops a Finding whose quote does not match.
- **`severity`:** one of the levels below.
- **`confidence`:** one of three levels; the merge script drops `low` and keeps `medium` and `high`.
- **`title`:** the problem in under ten words.
- **`scenario`:** the concrete trigger and the wrong outcome it produces.
- **`fix`:** the smallest change that removes the failure, in one or two sentences.

## Severity

| Level | Meaning |
|---|---|
| P0 | Breaks the change's purpose, loses data, or opens a security hole on a reachable path; blocks merge |
| P1 | Wrong behaviour on a realistic input, or a breach of a written repository rule |
| P2 | Wrong behaviour on an edge input, or a missing test for changed behaviour |
| P3 | A small improvement the author may skip |

## Evidence

- Cite an added line.
  A concern about unchanged code belongs to the line in this diff that makes it reachable, or nowhere.
- State a trigger and an outcome.
  A risk with no trigger is not a Finding.
- Name the rule for a convention breach: the file and the sentence it breaks.
- Return an empty `findings` list when nothing meets this bar.
  An empty list is a valid review.
