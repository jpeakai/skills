#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12"
# dependencies = ["pytest>=8.0", "pytest-cov>=4.0"]
# ///
"""Tests for verify_citations.py, offline.

Lookups take their fetcher as an argument, so the cases answer with recorded arXiv Atom feeds and Crossref JSON.
The default fetcher is exercised against a real HTTP server on the loopback interface; nothing leaves the machine.
"""

from __future__ import annotations

import json
import sys
import threading
import urllib.error
from collections.abc import Iterator
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import pytest

import verify_citations as vc


def atom(*entries: tuple[str, str, list[str], str]) -> bytes:
    """An arXiv Atom feed with one entry per (id URL, title, authors, published)."""
    body = "".join(
        f"<entry><id>{url}</id><title>{title}</title><published>{published}</published>"
        + "".join(f"<author><name>{name}</name></author>" for name in authors)
        + "</entry>"
        for url, title, authors, published in entries
    )
    return f'<feed xmlns="http://www.w3.org/2005/Atom">{body}</feed>'.encode()


PAPER = ("http://arxiv.org/abs/2401.01234v2", "Lateral Review of\n  Example Systems", ["Ada Lovelace"], "2024-01-03")
ERROR_ENTRY = ("http://arxiv.org/api/errors#incorrect_id_format_for_bad", "Error", [], "")


def crossref_work(title: str, family: str = "Hopper", year: int | None = 2021, **extra: object) -> dict[str, object]:
    work: dict[str, object] = {"title": [title], "author": [{"given": "Grace", "family": family}], **extra}
    if year is not None:
        work["issued"] = {"date-parts": [[year, 5]]}
    return work


class Recorder:
    """A fetcher answering from a table of URL fragments, recording every URL asked for."""

    def __init__(self, answers: dict[str, bytes | None]) -> None:
        self.answers = answers
        self.urls: list[str] = []

    def __call__(self, url: str) -> bytes | None:
        self.urls.append(url)
        for fragment, body in self.answers.items():
            if fragment in url:
                return body
        raise AssertionError(f"unexpected request {url}")


def no_pause(_: float) -> None:
    return None


# --- Matching -----------------------------------------------------------------
def test_normalise_ignores_case_accents_and_punctuation() -> None:
    assert vc.normalise("  Café: A *Study*,\n of Things!") == "cafe a study of things"


def test_titles_match_tolerates_small_differences_only() -> None:
    assert vc.titles_match("Lateral review of example systems", "Lateral Review of Example Systems.")
    assert not vc.titles_match("Lateral review of example systems", "Vertical integration of other systems")


@pytest.mark.parametrize(("name", "family"), [("Ada Lovelace", "lovelace"), ("Lovelace, Ada", "lovelace"), ("", "")])
def test_family_name(name: str, family: str) -> None:
    assert vc.family_name(name) == family


def test_judge_accepts_a_matching_source() -> None:
    source = vc.Source("Lateral Review of Example Systems", ["Ada Lovelace", "Alan Turing"], 2024, "u", "arXiv")
    assert vc.judge(vc.Citation("k", "Lateral review of example systems", ["A. Turing"]), source) is None


def test_judge_rejects_a_wrong_title_and_a_wrong_first_author() -> None:
    source = vc.Source("Lateral Review of Example Systems", ["Ada Lovelace"], 2024, "u", "arXiv")
    assert "title differs" in str(vc.judge(vc.Citation("k", "Something else entirely"), source))
    assert "first author" in str(vc.judge(vc.Citation("k", source.title, ["Grace Hopper"]), source))


# --- Identifiers --------------------------------------------------------------
@pytest.mark.parametrize(
    ("raw", "bare"),
    [
        ("2401.01234", "2401.01234"),
        ("arXiv:2401.01234v3", "2401.01234"),
        ("https://arxiv.org/abs/2401.01234v1", "2401.01234"),
        ("https://arxiv.org/pdf/2401.01234.pdf", "2401.01234"),
        ("cs/0112017", "cs/0112017"),
        ("math.GT/0309136v2", "math.GT/0309136"),
    ],
)
def test_arxiv_id_strips_prefix_url_and_version(raw: str, bare: str) -> None:
    assert vc.arxiv_id(raw) == bare


def test_arxiv_id_rejects_other_text() -> None:
    with pytest.raises(vc.InputError, match="not an arXiv id"):
        vc.arxiv_id("a blog post")


@pytest.mark.parametrize("raw", ["10.1000/XYZ.1", "doi:10.1000/xyz.1", "https://doi.org/10.1000/xyz.1"])
def test_bare_doi(raw: str) -> None:
    assert vc.bare_doi(raw) == "10.1000/xyz.1"


# --- arXiv --------------------------------------------------------------------
def test_parse_arxiv_reads_entries_and_skips_error_entries() -> None:
    (source,) = vc.parse_arxiv(atom(PAPER, ERROR_ENTRY))
    assert source == vc.Source(
        "Lateral Review of Example Systems", ["Ada Lovelace"], 2024, "http://arxiv.org/abs/2401.01234v2", "arXiv"
    )


def test_parse_arxiv_leaves_a_missing_date_unknown() -> None:
    (source,) = vc.parse_arxiv(atom((PAPER[0], PAPER[1], [], "")))
    assert source.year is None
    assert source.authors == []


def test_lookup_arxiv_ids_batches_and_pauses_between_requests(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(vc, "ARXIV_BATCH", 2)
    pauses: list[float] = []
    fetch = Recorder({"id_list=2401.00001": atom(PAPER), "id_list=2401.00003": atom()})
    found = vc.lookup_arxiv_ids(["2401.00001", "2401.00002", "2401.00001", "2401.00003"], fetch, pauses.append)
    assert list(found) == ["2401.01234"]
    assert len(fetch.urls) == 2
    assert pauses == [vc.ARXIV_PAUSE, vc.ARXIV_PAUSE]


def test_lookup_arxiv_ids_makes_no_request_without_ids() -> None:
    assert vc.lookup_arxiv_ids([], Recorder({}), no_pause) == {}


def test_an_arxiv_404_is_a_service_error() -> None:
    with pytest.raises(vc.ServiceError, match="arXiv"):
        vc.search_arxiv("anything", Recorder({"export.arxiv.org": None}), no_pause)


# --- Crossref -----------------------------------------------------------------
def test_parse_crossref_work_reads_metadata() -> None:
    work = crossref_work("Practitioner Precedent", URL="https://doi.org/10.1000/p", DOI="10.1000/p")
    assert vc.parse_crossref_work(work) == vc.Source(
        "Practitioner Precedent", ["Grace Hopper"], 2021, "https://doi.org/10.1000/p", "Crossref"
    )


def test_parse_crossref_work_tolerates_sparse_records() -> None:
    work = {"author": [{"name": "Example Consortium"}], "issued": {"date-parts": [[None]]}, "DOI": "10.1000/q"}
    assert vc.parse_crossref_work(work) == vc.Source(
        "", ["Example Consortium"], None, "https://doi.org/10.1000/q", "Crossref"
    )


def test_lookup_doi_returns_none_for_an_unknown_doi() -> None:
    assert vc.lookup_doi("10.1000/missing", Recorder({"works/10.1000/missing": None})) is None


def test_a_crossref_search_404_is_a_service_error() -> None:
    with pytest.raises(vc.ServiceError, match="Crossref"):
        vc.search_crossref("anything", Recorder({"query.bibliographic": None}))


# --- Verification -------------------------------------------------------------
def crossref(*works: dict[str, object]) -> bytes:
    return json.dumps({"message": {"items": list(works)}}).encode()


def test_verify_keeps_supported_citations_and_drops_the_rest_with_reasons() -> None:
    fetch = Recorder(
        {
            "id_list=": atom(PAPER),
            "works/10.1000/good": json.dumps({"message": crossref_work("Practitioner Precedent")}).encode(),
            "works/10.1000/missing": None,
            "Searched+by+title": crossref(crossref_work("Searched by title only")),
            "Invented+work": crossref(crossref_work("A different real paper")),
            "invented+work": atom(),
        }
    )
    citations = [
        vc.Citation("paper", "Lateral review of example systems", ["Ada Lovelace"], arxiv="2401.01234"),
        vc.Citation("ghost", "A paper that is not there", arxiv="2401.09999"),
        vc.Citation("book", "Practitioner precedent", ["Hopper, Grace"], doi="10.1000/good"),
        vc.Citation("gone", "Missing", doi="10.1000/missing"),
        vc.Citation("bytitle", "Searched by title only"),
        vc.Citation("made-up", "Invented work"),
    ]
    result = vc.verify(citations, fetch, no_pause)
    assert result["counts"] == {"cited": 6, "verified": 3, "dropped": 3}
    assert [v["key"] for v in result["verified"]] == ["paper", "book", "bytitle"]
    assert result["verified"][0]["title"] == "Lateral Review of Example Systems"
    reasons = {d["key"]: d["reason"] for d in result["dropped"]}
    assert reasons == {
        "ghost": "not found in arXiv",
        "gone": "not found in Crossref",
        "made-up": "not found in Crossref or arXiv",
    }


def test_verify_falls_back_from_crossref_to_arxiv_for_a_title_search() -> None:
    fetch = Recorder({"query.bibliographic": crossref(), "search_query": atom(PAPER)})
    result = vc.verify([vc.Citation("p", "Lateral Review of Example Systems")], fetch, no_pause)
    assert result["verified"][0]["database"] == "arXiv"


def test_verify_reports_a_mismatched_source() -> None:
    fetch = Recorder({"id_list=": atom(PAPER)})
    result = vc.verify([vc.Citation("p", PAPER[1], ["Grace Hopper"], arxiv="2401.01234")], fetch, no_pause)
    assert "first author" in result["dropped"][0]["reason"]


# --- Input --------------------------------------------------------------------
def write(tmp_path: Path, data: object) -> Path:
    path = tmp_path / "citations.json"
    path.write_text(json.dumps(data), encoding="utf-8")
    return path


def test_load_citations_normalises_identifiers(tmp_path: Path) -> None:
    path = write(
        tmp_path,
        [
            {"key": "a", "title": "T", "authors": ["X Y"], "arxiv": "arXiv:2401.01234v1"},
            {"key": "b", "title": "U", "doi": "https://doi.org/10.1000/AB"},
        ],
    )
    assert vc.load_citations(path) == [
        vc.Citation("a", "T", ["X Y"], arxiv="2401.01234"),
        vc.Citation("b", "U", doi="10.1000/ab"),
    ]


@pytest.mark.parametrize(
    ("data", "message"),
    [
        ({"key": "a"}, "expected a JSON list"),
        (["text"], "expected an object"),
        ([{"key": "a"}], "needs a 'key' and a 'title'"),
        ([{"key": "a", "title": "  "}], "'title' must be a non-empty string"),
        ([{"key": "a", "title": "T", "authors": "X"}], "'authors' must be a list"),
        ([{"key": "a", "title": "T", "arxiv": "not an id"}], "not an arXiv id"),
        ([{"key": "a", "title": "T"}, {"key": "a", "title": "U"}], "duplicate keys"),
    ],
)
def test_load_citations_rejects_malformed_input(tmp_path: Path, data: object, message: str) -> None:
    with pytest.raises(vc.InputError, match=message):
        vc.load_citations(write(tmp_path, data))


def test_load_citations_rejects_unreadable_files(tmp_path: Path) -> None:
    (tmp_path / "bad.json").write_text("{", encoding="utf-8")
    with pytest.raises(vc.InputError):
        vc.load_citations(tmp_path / "bad.json")
    with pytest.raises(vc.InputError):
        vc.load_citations(tmp_path / "absent.json")


# --- CLI ----------------------------------------------------------------------
def test_main_writes_the_result_and_a_summary(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    path = write(tmp_path, [{"key": "p", "title": PAPER[1], "arxiv": "2401.01234"}])
    out = tmp_path / "result.json"
    assert vc.main([str(path), "--out", str(out)], Recorder({"id_list=": atom(PAPER)}), no_pause) == 0
    assert json.loads(out.read_text(encoding="utf-8"))["counts"]["verified"] == 1
    assert capsys.readouterr().err == "1 verified, 0 dropped, of 1 cited\n"


def test_main_prints_to_stdout_without_out(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    path = write(tmp_path, [])
    assert vc.main([str(path)], Recorder({}), no_pause) == 0
    assert json.loads(capsys.readouterr().out)["counts"] == {"cited": 0, "verified": 0, "dropped": 0}


def test_main_exits_2_on_bad_input(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    assert vc.main([str(write(tmp_path, {}))], Recorder({}), no_pause) == 2
    assert capsys.readouterr().err.startswith("error: ")


# --- The default fetcher, against a loopback server ---------------------------
class Handler(BaseHTTPRequestHandler):
    def do_GET(self) -> None:
        status = {"/ok": 200, "/missing": 404}.get(self.path, 500)
        self.send_response(status)
        self.end_headers()
        self.wfile.write(self.headers["User-Agent"].encode())

    def log_message(self, *_: object) -> None:
        return None


@pytest.fixture
def server() -> Iterator[str]:
    httpd = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    yield f"http://127.0.0.1:{httpd.server_address[1]}"
    httpd.shutdown()
    httpd.server_close()


def test_http_get_returns_the_body_with_a_generic_user_agent(server: str) -> None:
    assert vc.http_get(f"{server}/ok") == vc.USER_AGENT.encode()


def test_http_get_returns_none_for_404(server: str) -> None:
    assert vc.http_get(f"{server}/missing") is None


def test_http_get_raises_on_other_errors(server: str) -> None:
    with pytest.raises(urllib.error.HTTPError):
        vc.http_get(f"{server}/broken")


if __name__ == "__main__":  # pragma: no cover
    script_dir = str(Path(__file__).parent.resolve())
    base_args = [__file__, "-v", "--rootdir", script_dir, "-o", "addopts="]
    sys.exit(pytest.main(base_args + sys.argv[1:]))
