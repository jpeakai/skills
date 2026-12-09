# Research brief for one Research Track

Send one subagent this brief per track, filled in.
The parent keeps the Anchor; the subagent sees only what is pasted here.

## Brief

```text
You are researching one track for a blindspots review. Report evidence; do not judge the subject.

Subject: <one line naming the subject>
Confirmed Anchor:
- Premise: <...>
- Intent: <...>
- Core value: <...>
- Rules under test: <the inventory items this track tests>

Track: <the track's question>
Kind: <literature | state of the art | practitioner precedent>
Lateral: <yes, naming the adjacent field | no>

Find work that supports, contradicts or extends the rules under test, and anything the subject never considers.
Prefer primary sources: arXiv and peer-reviewed papers for literature, maintained projects and official docs for the rest.
Never invent or reconstruct a citation from memory. If you cannot find a source, say "none found".

Return, for each finding:
- Claim: one sentence.
- Bears on: the Anchor part or rule, and whether it supports, contradicts or reveals a gap.
- Evidence: a short quote or figure from the source.
- Citation: {"key": "<short-id>", "title": "...", "authors": ["First Author", ...], "arxiv": "<id or omit>", "doi": "<doi or omit>", "url": "<link>"}

End with the questions this track raises that the subject does not ask.
```

## Citation format

`citations.json` is a JSON list of the `Citation` objects above, one per cited work, with unique keys.
`verify_citations.py` reads these fields and ignores `url`:

- `key`
- `title`
- `authors`
- `arxiv`
- `doi`

A citation without `arxiv` or `doi` is searched by title in Crossref, then arXiv.
A web source with neither belongs outside the file: verify it by fetching its `url`.
