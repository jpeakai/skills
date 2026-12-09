#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12"
# dependencies = []
# ///
"""Verify research citations against their sources before a blindspots RichDocs Explainer uses them.

    verify_citations.py CITATIONS.json [--out RESULT.json]

CITATIONS.json is a JSON list of objects.
Each has a unique "key" and the claimed "title", and optionally "authors" (a list of names), "arxiv" and "doi".
An arXiv id is looked up in the arXiv API and a DOI in Crossref.
A citation with neither is searched by title in Crossref, then in arXiv.
A citation is verified when its source is found, the source's title matches the claimed title,
and the first claimed author, when one is claimed, is among the source's authors.

The result lists each verified citation with the source's own metadata, each dropped citation with the reason,
and the counts.
Network and service errors stop the run: an outage is not evidence that a citation is wrong.

Exit codes: 0 when the run completes, whatever was dropped; 2 on a usage or input error.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from collections.abc import Callable, Sequence
from dataclasses import asdict, dataclass, field
from difflib import SequenceMatcher
from pathlib import Path
from typing import Any

ARXIV_API = "https://export.arxiv.org/api/query"
CROSSREF_API = "https://api.crossref.org/works"
USER_AGENT = "blindspots-verify-citations/1.0"
ATOM = {"a": "http://www.w3.org/2005/Atom"}
TITLE_MATCH = 0.9
ARXIV_PAUSE = 3.0  # arXiv asks clients to wait three seconds between requests.
ARXIV_BATCH = 50
TIMEOUT = 30
NOT_FOUND = 404

ARXIV_ID = re.compile(
    r"(?:arxiv:|https?://(?:export\.)?arxiv\.org/(?:abs|pdf)/)?"
    r"(?P<id>\d{4}\.\d{4,5}|[a-z-]+(?:\.[a-z]{2})?/\d{7})(?:v\d+)?(?:\.pdf)?$",
    re.IGNORECASE,
)
DOI_PREFIX = re.compile(r"^(?:doi:|https?://(?:dx\.)?doi\.org/)", re.IGNORECASE)

Fetch = Callable[[str], bytes | None]
Pause = Callable[[float], None]


class InputError(ValueError):
    """The citations file cannot be read as a list of citations."""


class ServiceError(RuntimeError):
    """A search endpoint answered a query with no result body."""


@dataclass(frozen=True)
class Source:
    title: str
    authors: list[str]
    year: int | None
    url: str
    database: str


@dataclass(frozen=True)
class Citation:
    key: str
    title: str
    authors: list[str] = field(default_factory=list)
    arxiv: str | None = None
    doi: str | None = None


def http_get(url: str) -> bytes | None:
    """GET a URL; None when the service says the record does not exist (HTTP 404). Any other failure raises."""
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
            return bytes(response.read())
    except urllib.error.HTTPError as error:
        if error.code == NOT_FOUND:
            return None
        raise


# --- Matching -----------------------------------------------------------------
def normalise(text: str) -> str:
    """Case-, accent- and punctuation-insensitive form used for comparison."""
    folded = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode().casefold()
    return " ".join(re.sub(r"[^a-z0-9]+", " ", folded).split())


def titles_match(claimed: str, found: str) -> bool:
    return SequenceMatcher(None, normalise(claimed), normalise(found)).ratio() >= TITLE_MATCH


def family_name(name: str) -> str:
    """'Ada Lovelace' and 'Lovelace, Ada' both give 'lovelace'."""
    part = name.split(",", maxsplit=1)[0] if "," in name else (name.split() or [""])[-1]
    return normalise(part)


def judge(citation: Citation, source: Source) -> str | None:
    """The reason a found source does not support the citation, or None when it does."""
    if not titles_match(citation.title, source.title):
        return f"title differs: the source is titled {source.title!r}"
    if citation.authors and family_name(citation.authors[0]) not in {family_name(a) for a in source.authors}:
        return f"first author {citation.authors[0]!r} is not among the source's authors"
    return None


# --- Identifiers --------------------------------------------------------------
def arxiv_id(raw: str) -> str:
    """The bare arXiv id, without prefix, URL or version."""
    match = ARXIV_ID.match(raw.strip())
    if match is None:
        raise InputError(f"not an arXiv id: {raw!r}")
    return match["id"]


def bare_doi(raw: str) -> str:
    return DOI_PREFIX.sub("", raw.strip()).lower()


# --- arXiv --------------------------------------------------------------------
def parse_arxiv(feed: bytes) -> list[Source]:
    """Entries of an arXiv Atom feed; arXiv reports a malformed id as an entry titled Error, which is skipped."""
    sources = []
    for entry in ET.fromstring(feed).findall("a:entry", ATOM):
        url = (entry.findtext("a:id", "", ATOM) or "").strip()
        title = " ".join((entry.findtext("a:title", "", ATOM) or "").split())
        if not title or "/api/errors" in url:
            continue
        published = entry.findtext("a:published", "", ATOM) or ""
        authors = [" ".join((a.findtext("a:name", "", ATOM) or "").split()) for a in entry.findall("a:author", ATOM)]
        year = int(published[:4]) if published[:4].isdigit() else None
        sources.append(Source(title=title, authors=authors, year=year, url=url, database="arXiv"))
    return sources


def query_arxiv(params: dict[str, str], fetch: Fetch, pause: Pause) -> list[Source]:
    pause(ARXIV_PAUSE)
    feed = fetch(f"{ARXIV_API}?{urllib.parse.urlencode(params)}")
    if feed is None:
        raise ServiceError("the arXiv API returned no feed")
    return parse_arxiv(feed)


def lookup_arxiv_ids(ids: Sequence[str], fetch: Fetch, pause: Pause) -> dict[str, Source]:
    """Every found source, keyed by bare arXiv id, in batches."""
    found: dict[str, Source] = {}
    unique = list(dict.fromkeys(ids))
    for start in range(0, len(unique), ARXIV_BATCH):
        batch = unique[start : start + ARXIV_BATCH]
        params = {"id_list": ",".join(batch), "max_results": str(len(batch))}
        found.update((arxiv_id(s.url), s) for s in query_arxiv(params, fetch, pause))
    return found


def search_arxiv(title: str, fetch: Fetch, pause: Pause) -> Source | None:
    params = {"search_query": f'ti:"{normalise(title)}"', "max_results": "1"}
    found = query_arxiv(params, fetch, pause)
    return found[0] if found else None


# --- Crossref -----------------------------------------------------------------
def parse_crossref_work(work: dict[str, Any]) -> Source:
    title = " ".join(((work.get("title") or [""])[0]).split())
    authors = [
        " ".join(p for p in (a.get("given"), a.get("family")) if p) or a.get("name", "") for a in work.get("author", [])
    ]
    parts = (work.get("issued") or {}).get("date-parts") or [[]]
    year = parts[0][0] if parts[0] and isinstance(parts[0][0], int) else None
    url = work.get("URL") or f"https://doi.org/{work.get('DOI', '')}"
    return Source(title=title, authors=authors, year=year, url=url, database="Crossref")


def lookup_doi(doi: str, fetch: Fetch) -> Source | None:
    body = fetch(f"{CROSSREF_API}/{urllib.parse.quote(doi, safe='/')}")
    return None if body is None else parse_crossref_work(json.loads(body)["message"])


def search_crossref(title: str, fetch: Fetch) -> Source | None:
    body = fetch(f"{CROSSREF_API}?{urllib.parse.urlencode({'query.bibliographic': title, 'rows': '1'})}")
    if body is None:
        raise ServiceError("the Crossref search returned no result")
    items = json.loads(body)["message"]["items"]
    return parse_crossref_work(items[0]) if items else None


# --- Verification -------------------------------------------------------------
def find_source(
    citation: Citation, by_arxiv: dict[str, Source], fetch: Fetch, pause: Pause
) -> tuple[Source | None, str]:
    """The source a citation names, and where it was looked for."""
    if citation.arxiv:
        return by_arxiv.get(citation.arxiv), "arXiv"
    if citation.doi:
        return lookup_doi(citation.doi, fetch), "Crossref"
    found = search_crossref(citation.title, fetch)
    if found is not None and judge(citation, found) is None:
        return found, "Crossref"
    return search_arxiv(citation.title, fetch, pause), "Crossref or arXiv"


def verify(citations: Sequence[Citation], fetch: Fetch = http_get, pause: Pause = time.sleep) -> dict[str, Any]:
    by_arxiv = lookup_arxiv_ids([c.arxiv for c in citations if c.arxiv], fetch, pause)
    verified: list[dict[str, Any]] = []
    dropped: list[dict[str, str]] = []
    for citation in citations:
        source, where = find_source(citation, by_arxiv, fetch, pause)
        reason = f"not found in {where}" if source is None else judge(citation, source)
        if source is None or reason:
            dropped.append({"key": citation.key, "title": citation.title, "reason": reason or ""})
        else:
            verified.append({"key": citation.key, **asdict(source)})
    counts = {"cited": len(citations), "verified": len(verified), "dropped": len(dropped)}
    return {"counts": counts, "verified": verified, "dropped": dropped}


# --- Input --------------------------------------------------------------------
def optional_text(item: dict[str, Any], name: str, index: int) -> str | None:
    value = item.get(name)
    if value is None or (isinstance(value, str) and value.strip()):
        return value
    raise InputError(f"citation {index}: {name!r} must be a non-empty string")


def parse_citation(item: Any, index: int) -> Citation:
    if not isinstance(item, dict):
        raise InputError(f"citation {index}: expected an object")
    key, title = optional_text(item, "key", index), optional_text(item, "title", index)
    if key is None or title is None:
        raise InputError(f"citation {index}: needs a 'key' and a 'title'")
    authors = item.get("authors", [])
    if not isinstance(authors, list) or not all(isinstance(a, str) for a in authors):
        raise InputError(f"citation {index}: 'authors' must be a list of names")
    arxiv, doi = optional_text(item, "arxiv", index), optional_text(item, "doi", index)
    return Citation(
        key=key,
        title=title,
        authors=authors,
        arxiv=arxiv_id(arxiv) if arxiv else None,
        doi=bare_doi(doi) if doi else None,
    )


def load_citations(path: Path) -> list[Citation]:
    try:
        raw = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        raise InputError(f"{path}: {error}") from error
    if not isinstance(raw, list):
        raise InputError(f"{path}: expected a JSON list of citations")
    citations = [parse_citation(item, index) for index, item in enumerate(raw)]
    keys = [c.key for c in citations]
    duplicates = sorted({k for k in keys if keys.count(k) > 1})
    if duplicates:
        raise InputError(f"{path}: duplicate keys {duplicates}")
    return citations


def main(argv: Sequence[str] | None = None, fetch: Fetch = http_get, pause: Pause = time.sleep) -> int:
    parser = argparse.ArgumentParser(description="Verify citations against arXiv and Crossref.")
    parser.add_argument("citations", type=Path, metavar="CITATIONS.json", help="JSON list of citations to verify")
    parser.add_argument("--out", type=Path, metavar="RESULT.json", help="write the result here, not to stdout")
    args = parser.parse_args(argv)
    try:
        citations = load_citations(args.citations)
    except InputError as error:
        print(f"error: {error}", file=sys.stderr)
        return 2
    result = verify(citations, fetch, pause)
    text = json.dumps(result, indent=2, ensure_ascii=False) + "\n"
    if args.out:
        args.out.write_text(text, encoding="utf-8")
    else:
        sys.stdout.write(text)
    counts = result["counts"]
    print(f"{counts['verified']} verified, {counts['dropped']} dropped, of {counts['cited']} cited", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
