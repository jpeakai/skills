# verify_citations.py

Checks that every scholarly citation a research subagent reports names a real work, before `/blindspots` uses it.
It uses the Python standard library only and needs no API key.

## Run it

```bash
uv run --no-project skills/blindspots/scripts/verify_citations.py \
  tmp/blindspots/<subject-slug>/citations.json --out tmp/blindspots/<subject-slug>/verified.json
```

- **Input:** a JSON list of citations in the format of [research-brief.md](../resources/research-brief.md).
- **Output:** the result JSON, written to `--out` or to standard output.
- **Summary:** one line on standard error with the verified, dropped and cited counts.

| Outcome | Exit code |
|---|---|
| The run completes, whatever was dropped | 0 |
| The input file is missing, malformed or has duplicate keys | 2 |
| arXiv or Crossref cannot be reached or fails | non-zero, with a traceback |

## Data model

Each citation is a claim; each source is what arXiv or Crossref says exists.
The result keeps the source's own metadata for every verified citation and a reason for every dropped one.

```mermaid
erDiagram
    CITATION {
        string key PK
        string title
        list authors
        string arxiv
        string doi
    }
    SOURCE {
        string title
        list authors
        int year
        string url
        string database
    }
    RESULT {
        int cited
        int verified
        int dropped
    }
    VERIFIED {
        string key FK
        string title
        list authors
        int year
        string url
        string database
    }
    DROPPED {
        string key FK
        string title
        string reason
    }

    CITATION |o--o| SOURCE : "looked up as"
    RESULT ||--o{ VERIFIED : lists
    RESULT ||--o{ DROPPED : lists
    CITATION ||--o| VERIFIED : "becomes"
    CITATION ||--o| DROPPED : "becomes"
```

- **CITATION:** `key` and `title` are required; `arxiv` and `doi` are optional and normalised to bare identifiers.
- **SOURCE:** `database` is `arXiv` or `Crossref`.
- **VERIFIED:** the citation's key plus every field of its source.
- **DROPPED:** the claimed title and why it failed.

## Event model

arXiv ids are looked up first, in batches of 50, with a three second pause before each arXiv request.
Each citation is then matched against its source.

```mermaid
sequenceDiagram
    participant Agent
    participant Script as verify_citations.py
    participant ArXiv as arXiv API
    participant Crossref

    Agent->>Script: citations.json
    Script->>Script: validate input, exit 2 on error
    Script->>ArXiv: batch of arXiv ids
    ArXiv-->>Script: Atom feed
    loop each citation
        alt has an arXiv id
            Script->>Script: take the batch result
        else has a DOI
            Script->>Crossref: work by DOI
            Crossref-->>Script: work, or 404
        else title only
            Script->>Crossref: bibliographic title search
            Crossref-->>Script: best match
            opt no match, or it fails the check
                Script->>ArXiv: title search
                ArXiv-->>Script: best match
            end
        end
        Script->>Script: check title and first author
    end
    Script-->>Agent: verified.json and counts
```

## Matching rules

- **Title:** the normalised titles must be at least 90 percent similar, ignoring case, accents and punctuation.
- **First author:** when a citation names authors, the first one's family name must be among the source's authors.
- **Not found:** a 404 from Crossref or an empty search result drops the citation.
- **Service failure:** any other HTTP or network error raises, so an outage is never mistaken for a fabricated citation.

## Tests

`test_verify_citations.py` covers the script offline with an injected fetcher and pause.
Run the Skill CI from the repository root:

```bash
make -C skills/blindspots/scripts ci
```
