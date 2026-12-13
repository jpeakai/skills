#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12"
# dependencies = [
#   "pytest>=8.0", "pytest-cov>=4.0",
# ]
# ///
"""Tests for adr_validate.py — real repos with real git history in tmp_path, no mocks.

Each check gets a compliant case and one case per violation it reports.
"""

from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

import adr_validate

SCRIPT_DIR = Path(__file__).parent.resolve()

AGENTS = "# Agents\n\nDecisions live in [adrs/](adrs/). Check them before raising a question.\n"


def record(number: int, title: str, *, status: str = "Accepted, 2026-01-01", relates: str = "-") -> str:
    return (
        f"# ADR-{number:04d}: {title}\n\n"
        "| Field | Value |\n|---|---|\n"
        f"| **Status** | {status} |\n"
        f"| **Relates to** | {relates} |\n\n"
        "## Decision\n\n#### Given\n\nsome context\n\n#### We prefer\n\nX, over Y\n\n"
        "#### Because\n\nit follows\n\n#### Unless\n\nnever\n\n"
        "## Consequences\n\n- a cost\n"
    )


def section(number: int, title: str) -> str:
    """The same record as one section of a single-file log: every heading one level deeper."""
    return "\n".join("#" + line if line.startswith("#") else line for line in record(number, title).splitlines())


def write(repo: Path, rel: str, text: str) -> None:
    path = repo / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def git(repo: Path, *args: str) -> None:
    subprocess.run(["git", "-C", str(repo), *args], check=True, capture_output=True)


def commit(repo: Path, message: str = "change") -> None:
    git(repo, "add", "-A")
    git(repo, "-c", "user.name=t", "-c", "user.email=t@example.org", "commit", "-q", "-m", message)


@pytest.fixture
def repo(tmp_path: Path) -> Path:
    """A compliant file-per-decision repo, committed."""
    root = tmp_path / "repo"
    root.mkdir()
    git(root, "init", "-q")
    write(root, "AGENTS.md", AGENTS)
    write(root, "adrs/0001-the-first-decision.md", record(1, "first decision"))
    write(root, "adrs/0002-the-second-decision.md", record(2, "second decision"))
    write(root, "adrs/README.md", "# Decisions\n\n- 0001-the-first-decision.md\n- 0002-the-second-decision.md\n")
    commit(root, "initial")
    return root


def findings(root: Path, given: list[str] | None = None) -> list[dict[str, str]]:
    return list(adr_validate.validate(root, given)["findings"])


def checks(root: Path) -> set[str]:
    return {f["check"] for f in findings(root)}


# ── compliant surfaces ──────────────────────────────────────────────────


def test_a_compliant_file_per_decision_repo_has_no_findings(repo: Path) -> None:
    assert findings(repo) == []


def test_a_compliant_single_file_log_has_no_findings(tmp_path: Path) -> None:
    git(tmp_path, "init", "-q")
    write(tmp_path, "AGENTS.md", AGENTS.replace("adrs/", "ADRs.md"))
    log_text = "# Decisions\n\n" + section(1, "one")
    log_text += "\n" + section(2, "two")
    write(tmp_path, "ADRs.md", log_text + "\n## Template\n\n## ADR-NNNN: shape\n")
    commit(tmp_path)
    assert findings(tmp_path) == []


# ── presence and discovery ──────────────────────────────────────────────


def test_a_repo_with_no_surface_is_a_presence_finding(tmp_path: Path) -> None:
    assert [f["check"] for f in findings(tmp_path)] == ["presence"]


def test_discovery_skips_nested_repos_and_fixtures(repo: Path) -> None:
    write(repo, "nested/.git", "gitdir: elsewhere\n")
    write(repo, "nested/adrs/0001-a-nested-decision.md", record(1, "nested"))
    write(repo, "evals/fixtures/case/adrs/0001-a-nested-decision.md", record(1, "fixture"))
    assert [s.path.as_posix() for s in adr_validate.discover(repo)] == ["adrs"]


def test_a_named_surface_overrides_discovery(repo: Path) -> None:
    result = adr_validate.validate(repo, ["adrs"])
    assert result["surfaces"] == [{"path": "adrs", "layout": "files"}]


def test_a_named_surface_with_no_records_is_a_usage_error(repo: Path) -> None:
    with pytest.raises(ValueError, match="holds no decision records"):
        adr_validate.validate(repo, ["src"])


# ── schema / structure ──────────────────────────────────────────────────


def test_a_markdown_record_missing_its_parts_is_reported(repo: Path) -> None:
    write(repo, "adrs/0003-a-bare-record.md", "# ADR-0003: bare\n\nJust a sentence.\n")
    write(
        repo, "adrs/README.md", "- 0001-the-first-decision.md\n- 0002-the-second-decision.md\n- 0003-a-bare-record.md\n"
    )
    hits = [f for f in findings(repo) if f["check"] == "schema"]
    assert len(hits) == 1
    assert "no Status, no a decision statement, no reasoning" in hits[0]["finding"]


# ── fresh ────────────────────────────────────────────────────────────────


# ── ids ──────────────────────────────────────────────────────────────────


def test_a_duplicate_number_is_reported(repo: Path) -> None:
    write(repo, "adrs/0002-a-second-again.md", record(2, "a second second"))
    write(
        repo,
        "adrs/README.md",
        "- 0001-the-first-decision.md\n- 0002-the-second-decision.md\n- 0002-a-second-again.md\n",
    )
    hits = [f for f in findings(repo) if f["check"] == "ids"]
    assert len(hits) == 1 and "number 2 is used by 2 records" in hits[0]["finding"]


def test_a_gap_in_the_sequence_is_reported(repo: Path) -> None:
    write(repo, "adrs/0005-a-later-decision.md", record(5, "a later one"))
    write(
        repo,
        "adrs/README.md",
        "- 0001-the-first-decision.md\n- 0002-the-second-decision.md\n- 0005-a-later-decision.md\n",
    )
    hits = [f for f in findings(repo) if f["check"] == "ids"]
    assert len(hits) == 1 and "3, 4" in hits[0]["finding"]


# ── immutable ────────────────────────────────────────────────────────────


def test_rewording_an_accepted_record_is_reported(repo: Path) -> None:
    path = repo / "adrs" / "0001-the-first-decision.md"
    path.write_text(path.read_text().replace("X, over Y", "Z, over Y"))
    commit(repo, "reword")
    hits = [f for f in findings(repo) if f["check"] == "immutable"]
    assert len(hits) == 1 and "ADR-0001 changed its argument" in hits[0]["finding"]


def test_an_uncommitted_edit_is_caught_too(repo: Path) -> None:
    path = repo / "adrs" / "0001-the-first-decision.md"
    path.write_text(path.read_text().replace("it follows", "it no longer follows"))
    assert "immutable" in checks(repo)


INDEX_AFTER_SUPERSESSION = "- 0002-the-second-decision.md\n- 0003-the-third-decision.md\n"


def supersede_first(repo: Path, *, status: str = "Superseded by ADR-0003, 2026-02-01", move: bool = True) -> Path:
    """ADR-0003 wholly supersedes ADR-0001, which is marked and, by default, moved to superseded/."""
    path = repo / "adrs" / "0001-the-first-decision.md"
    path.write_text(path.read_text().replace("Accepted, 2026-01-01", status))
    if move:
        (repo / "adrs" / "superseded").mkdir(exist_ok=True)
        path = Path(shutil.move(path, repo / "adrs" / "superseded" / path.name))
    write(repo, "adrs/0003-the-third-decision.md", record(3, "third", relates="supersedes ADR-0001"))
    write(repo, "adrs/README.md", INDEX_AFTER_SUPERSESSION)
    return path


def test_marking_a_record_superseded_is_not_an_edit(repo: Path) -> None:
    supersede_first(repo)
    commit(repo, "supersede")
    assert findings(repo) == []


def test_a_wholly_superseded_record_moved_to_the_superseded_folder_passes_uncommitted(repo: Path) -> None:
    supersede_first(repo)
    assert findings(repo) == []


def test_a_proposed_record_may_change_freely(repo: Path) -> None:
    write(repo, "adrs/0003-a-draft-decision.md", record(3, "draft", status="Proposed"))
    write(
        repo,
        "adrs/README.md",
        "- 0001-the-first-decision.md\n- 0002-the-second-decision.md\n- 0003-a-draft-decision.md\n",
    )
    commit(repo, "propose")
    path = repo / "adrs" / "0003-a-draft-decision.md"
    path.write_text(path.read_text().replace("X, over Y", "W, over Y"))
    assert [f["check"] for f in findings(repo)] == ["accepted"]


def test_a_proposed_record_is_reported_as_not_accepted(repo: Path) -> None:
    write(repo, "adrs/0003-a-draft-decision.md", record(3, "draft", status="Proposed, 2026-02-01"))
    write(
        repo,
        "adrs/README.md",
        "- 0001-the-first-decision.md\n- 0002-the-second-decision.md\n- 0003-a-draft-decision.md\n",
    )
    hits = [f for f in findings(repo) if f["check"] == "accepted"]
    assert len(hits) == 1
    assert hits[0]["severity"] == adr_validate.WARNING
    assert "ADR-0003" in hits[0]["finding"] and "NotAccepted" in hits[0]["finding"]
    assert "AI can not be held liable" in hits[0]["operation"]


def test_a_committed_proposed_record_does_not_fail_the_exit_code(repo: Path) -> None:
    write(repo, "adrs/0003-a-draft-decision.md", record(3, "draft", status="Proposed, 2026-02-01"))
    write(
        repo,
        "adrs/README.md",
        "- 0001-the-first-decision.md\n- 0002-the-second-decision.md\n- 0003-a-draft-decision.md\n",
    )
    commit(repo, "propose")
    assert {f["check"] for f in findings(repo)} == {"accepted"}
    assert run([str(repo)]) == 0


def test_removing_an_accepted_record_is_reported(repo: Path) -> None:
    shutil.move(repo / "adrs" / "0002-the-second-decision.md", repo / "second.aside")
    write(repo, "adrs/README.md", "- 0001-the-first-decision.md\n")
    hits = [f for f in findings(repo) if f["check"] == "immutable"]
    assert len(hits) == 1 and "has since been removed" in hits[0]["finding"]


def test_an_accepted_log_section_is_tracked_by_id(tmp_path: Path) -> None:
    git(tmp_path, "init", "-q")
    write(tmp_path, "AGENTS.md", AGENTS.replace("adrs/", "ADRs.md"))
    write(tmp_path, "ADRs.md", "# Decisions\n\n" + section(1, "one"))
    commit(tmp_path)
    path = tmp_path / "ADRs.md"
    path.write_text(path.read_text().replace("some context", "other context"))
    hits = [f for f in findings(tmp_path) if f["check"] == "immutable"]
    assert [h["where"] for h in hits] == ["ADRs.md#ADR-0001"]


# ── Maintainer curation: confirm, never restore ─────────────────────────


def curated(repo: Path) -> Path:
    """The repo with a third record accepted, then the middle one removed and the first amended."""
    write(repo, "adrs/0003-the-third-decision.md", record(3, "third decision"))
    write(
        repo,
        "adrs/README.md",
        "- 0001-the-first-decision.md\n- 0002-the-second-decision.md\n- 0003-the-third-decision.md\n",
    )
    commit(repo, "third")
    (repo / "adrs" / "0002-the-second-decision.md").unlink()
    write(repo, "adrs/README.md", "- 0001-the-first-decision.md\n- 0003-the-third-decision.md\n")
    path = repo / "adrs" / "0001-the-first-decision.md"
    path.write_text(path.read_text().replace("X, over Y", "Z, over Y"))
    commit(repo, "curate")
    return repo


def assert_asks_to_confirm(hit: dict[str, str]) -> None:
    assert hit["severity"] == adr_validate.WARNING
    assert "Maintainer" in hit["operation"] and "confirm" in hit["operation"]
    assert "restore" not in hit["operation"] and "never deleted" not in hit["operation"]


def test_a_removed_accepted_record_asks_the_maintainer_to_confirm(repo: Path) -> None:
    hits = [f for f in findings(curated(repo)) if f["check"] == "immutable" and "removed" in f["finding"]]
    assert len(hits) == 1 and "ADR-0002" in hits[0]["finding"]
    assert_asks_to_confirm(hits[0])


def test_a_changed_accepted_argument_asks_the_maintainer_to_confirm(repo: Path) -> None:
    hits = [f for f in findings(curated(repo)) if f["check"] == "immutable" and "changed" in f["finding"]]
    assert len(hits) == 1 and "ADR-0001" in hits[0]["finding"]
    assert_asks_to_confirm(hits[0])
    assert "superseding record" in hits[0]["operation"]


def test_a_numbering_gap_asks_the_maintainer_to_confirm(repo: Path) -> None:
    hits = [f for f in findings(curated(repo)) if f["check"] == "ids"]
    assert len(hits) == 1 and "missing from the sequence: 2" in hits[0]["finding"]
    assert_asks_to_confirm(hits[0])


def test_cli_exits_zero_when_only_curation_findings_exist(repo: Path) -> None:
    assert {f["check"] for f in findings(curated(repo))} == {"ids", "immutable"}
    assert run([str(repo)]) == 0


def test_no_git_history_is_a_warning_not_a_pass(tmp_path: Path) -> None:
    write(tmp_path, "AGENTS.md", AGENTS)
    write(tmp_path, "adrs/0001-the-first-decision.md", record(1, "first decision"))
    hits = [f for f in findings(tmp_path) if f["check"] == "immutable"]
    assert [h["severity"] for h in hits] == [adr_validate.WARNING]


# ── relations ────────────────────────────────────────────────────────────


def test_a_mention_of_a_missing_record_is_reported(repo: Path) -> None:
    path = repo / "adrs" / "0002-the-second-decision.md"
    path.write_text(path.read_text() + "\nSee ADR-0009 for the rest.\n")
    hits = [f for f in findings(repo) if f["check"] == "relations"]
    assert hits and "mentions ADR-9" in hits[0]["finding"]


def test_a_broken_record_link_is_reported(repo: Path) -> None:
    path = repo / "adrs" / "0002-the-second-decision.md"
    path.write_text(path.read_text() + "\nSee [the first](0001-wrong-name.md).\n")
    hits = [f for f in findings(repo) if f["check"] == "relations"]
    assert hits and "links 0001-wrong-name.md" in hits[0]["finding"]


# ── superseded ───────────────────────────────────────────────────────────


def test_a_supersession_left_unmarked_on_the_old_record_is_reported(repo: Path) -> None:
    write(repo, "adrs/0003-the-third-decision.md", record(3, "third", relates="supersedes ADR-0001"))
    write(
        repo,
        "adrs/README.md",
        "- 0001-the-first-decision.md\n- 0002-the-second-decision.md\n- 0003-the-third-decision.md\n",
    )
    hits = [f for f in findings(repo) if f["check"] == "superseded"]
    assert len(hits) == 1 and "ADR-0001 is not marked superseded" in hits[0]["finding"]


def test_a_proposed_record_supersedes_nothing_until_accepted(repo: Path) -> None:
    write(
        repo,
        "adrs/0003-the-third-decision.md",
        record(3, "third", status="Proposed, 2026-02-01", relates="on acceptance, supersedes ADR-0001"),
    )
    write(
        repo,
        "adrs/README.md",
        "- 0001-the-first-decision.md\n- 0002-the-second-decision.md\n- 0003-the-third-decision.md\n",
    )
    assert [f for f in findings(repo) if f["check"] == "superseded"] == []


def test_a_superseded_record_naming_no_successor_is_reported(repo: Path) -> None:
    path = repo / "adrs" / "0002-the-second-decision.md"
    path.write_text(path.read_text().replace("Accepted, 2026-01-01", "Superseded, 2026-02-01"))
    hits = [f for f in findings(repo) if f["check"] == "superseded" and "successor" in f["finding"]]
    assert len(hits) == 1 and "names no successor" in hits[0]["finding"]


# ── whole supersession and the superseded/ folder ──────────────────────


def superseded_hits(root: Path) -> list[dict[str, str]]:
    return [f for f in findings(root) if f["check"] == "superseded"]


@pytest.mark.parametrize(
    "status",
    [
        "Partly superseded by ADR-0003, 2026-02-01",
        "Partially superseded by ADR-0003, 2026-02-01",
        "Superseded in part by ADR-0003, 2026-02-01",
        "Accepted, 2026-01-01; partly superseded by ADR-0003",
    ],
)
def test_a_partially_superseded_status_is_reported(repo: Path, status: str) -> None:
    supersede_first(repo, status=status, move=False)
    write(repo, "adrs/README.md", "- 0001-the-first-decision.md\n" + INDEX_AFTER_SUPERSESSION)
    hits = [h for h in superseded_hits(repo) if "partial" in h["finding"]]
    assert len(hits) == 1 and hits[0]["severity"] == adr_validate.ERROR
    assert "ADR-0001" in hits[0]["finding"]
    assert "restate the surviving parts" in hits[0]["operation"] and "superseded/" in hits[0]["operation"]


def test_a_partial_supersession_marker_on_a_clause_is_reported(repo: Path) -> None:
    path = supersede_first(repo)
    path.write_text(path.read_text().replace("- a cost", "- a cost (partly superseded by ADR-0003)"))
    hits = superseded_hits(repo)
    assert len(hits) == 1 and "partial" in hits[0]["finding"] and hits[0]["severity"] == adr_validate.ERROR


def test_a_partially_superseded_log_section_is_reported(tmp_path: Path) -> None:
    git(tmp_path, "init", "-q")
    write(tmp_path, "AGENTS.md", AGENTS.replace("adrs/", "ADRs.md"))
    old = section(1, "one").replace("Accepted, 2026-01-01", "Partly superseded by ADR-0002, 2026-02-01")
    write(tmp_path, "ADRs.md", "# Decisions\n\n" + old + "\n" + section(2, "two"))
    hits = superseded_hits(tmp_path)
    assert [h["where"] for h in hits] == ["ADRs.md#ADR-0001"] and "partial" in hits[0]["finding"]


def log_repo(tmp_path: Path) -> Path:
    """A compliant single-file log of two accepted records, committed."""
    git(tmp_path, "init", "-q")
    write(tmp_path, "AGENTS.md", AGENTS.replace("adrs/", "ADRs.md"))
    write(tmp_path, "ADRs.md", "# Decisions\n\n" + section(1, "one") + "\n" + section(2, "two"))
    commit(tmp_path)
    return tmp_path


def supersede_in_log(root: Path, *, move: bool = True) -> None:
    """Supersede ADR-0001 with ADR-0003, moving its section to the sibling file unless told not to."""
    old = section(1, "one").replace("Accepted, 2026-01-01", "Superseded by ADR-0003, 2026-02-01")
    new = section(3, "three").replace("| **Relates to** | - |", "| **Relates to** | supersedes ADR-0001 |")
    current = [section(2, "two"), new] if move else [old, section(2, "two"), new]
    write(root, "ADRs.md", "# Decisions\n\n" + "\n".join(current))
    if move:
        write(root, "ADRs-superseded.md", "# Superseded decisions\n\n" + old)


def test_a_superseded_log_section_moved_to_the_sibling_file_passes(tmp_path: Path) -> None:
    root = log_repo(tmp_path)
    supersede_in_log(root)
    assert findings(root) == []
    commit(root, "supersede")
    assert findings(root) == []


def test_a_superseded_section_left_in_the_log_is_reported(tmp_path: Path) -> None:
    root = log_repo(tmp_path)
    supersede_in_log(root, move=False)
    hits = superseded_hits(root)
    assert [(h["code"], h["where"]) for h in hits] == [("ErrorADRSupersededMisplaced", "ADRs.md#ADR-0001")]
    assert "move it to ADRs-superseded.md" in hits[0]["operation"]


def test_a_current_section_in_the_sibling_file_is_reported(tmp_path: Path) -> None:
    root = log_repo(tmp_path)
    write(root, "ADRs.md", "# Decisions\n\n" + section(1, "one"))
    write(root, "ADRs-superseded.md", "# Superseded decisions\n\n" + section(2, "two"))
    hits = superseded_hits(root)
    assert [(h["code"], h["where"]) for h in hits] == [("ErrorADRSupersededStray", "ADRs-superseded.md#ADR-0002")]


def test_an_edit_to_a_section_moved_to_the_sibling_file_is_reported(tmp_path: Path) -> None:
    root = log_repo(tmp_path)
    supersede_in_log(root)
    path = root / "ADRs-superseded.md"
    path.write_text(path.read_text().replace("X, over Y", "Y, over X"))
    assert [f["code"] for f in findings(root)] == ["WarningADRImmutableAmended"]


def test_purging_the_sibling_file_asks_the_maintainer_to_confirm(tmp_path: Path) -> None:
    root = log_repo(tmp_path)
    supersede_in_log(root)
    commit(root, "supersede")
    shutil.move(root / "ADRs-superseded.md", root / "purged.txt")
    log = root / "ADRs.md"
    log.write_text(log.read_text().replace("supersedes ADR-0001", "-"))
    commit(root, "compact")
    assert [f["code"] for f in findings(root)] == ["WarningADRImmutableRemoved"]


def test_a_superseded_record_outside_the_superseded_folder_is_reported(repo: Path) -> None:
    supersede_first(repo, move=False)
    write(repo, "adrs/README.md", "- 0001-the-first-decision.md\n" + INDEX_AFTER_SUPERSESSION)
    hits = superseded_hits(repo)
    assert len(hits) == 1 and hits[0]["severity"] == adr_validate.ERROR
    assert hits[0]["where"] == "adrs/0001-the-first-decision.md"
    assert "move it to adrs/superseded/" in hits[0]["operation"]


def test_a_record_in_the_superseded_folder_not_marked_superseded_is_reported(repo: Path) -> None:
    (repo / "adrs" / "superseded").mkdir()
    shutil.move(
        repo / "adrs" / "0002-the-second-decision.md", repo / "adrs" / "superseded" / "0002-the-second-decision.md"
    )
    write(repo, "adrs/README.md", "- 0001-the-first-decision.md\n")
    hits = superseded_hits(repo)
    assert len(hits) == 1 and hits[0]["severity"] == adr_validate.ERROR
    assert hits[0]["where"] == "adrs/superseded/0002-the-second-decision.md"
    assert "not marked superseded" in hits[0]["finding"] and "move it back" in hits[0]["operation"]


def test_relations_into_the_superseded_folder_resolve(repo: Path) -> None:
    supersede_first(repo)
    path = repo / "adrs" / "0003-the-third-decision.md"
    path.write_text(path.read_text() + "\nSee [the first](superseded/0001-the-first-decision.md), ADR-0001.\n")
    assert findings(repo) == []


def test_a_broken_link_into_the_superseded_folder_is_reported(repo: Path) -> None:
    supersede_first(repo)
    path = repo / "adrs" / "0003-the-third-decision.md"
    path.write_text(path.read_text() + "\nSee [the first](0001-the-first-decision.md).\n")
    hits = [f for f in findings(repo) if f["check"] == "relations"]
    assert len(hits) == 1 and "links 0001-the-first-decision.md" in hits[0]["finding"]


def test_superseded_records_count_for_ids(repo: Path) -> None:
    supersede_first(repo)
    write(repo, "adrs/0001-a-reused-number.md", record(1, "reuse"))
    write(repo, "adrs/README.md", "- 0001-a-reused-number.md\n" + INDEX_AFTER_SUPERSESSION)
    hits = [f for f in findings(repo) if f["check"] == "ids"]
    assert len(hits) == 1 and "number 1 is used by 2 records" in hits[0]["finding"]


def test_the_index_need_not_list_superseded_records(repo: Path) -> None:
    supersede_first(repo)
    assert "index" not in checks(repo)


def test_purging_the_superseded_folder_asks_the_maintainer_to_confirm(repo: Path) -> None:
    path = repo / "adrs" / "0002-the-second-decision.md"
    path.write_text(path.read_text().replace("Accepted, 2026-01-01", "Superseded by ADR-0003, 2026-02-01"))
    (repo / "adrs" / "superseded").mkdir()
    shutil.move(path, repo / "adrs" / "superseded" / path.name)
    write(repo, "adrs/0003-the-third-decision.md", record(3, "third", relates="supersedes ADR-0002"))
    write(repo, "adrs/README.md", "- 0001-the-first-decision.md\n- 0003-the-third-decision.md\n")
    commit(repo, "supersede")
    assert findings(repo) == []
    archive = repo.parent / "purged"
    shutil.move(repo / "adrs" / "superseded", archive)
    successor = repo / "adrs" / "0003-the-third-decision.md"
    successor.write_text(successor.read_text().replace("supersedes ADR-0002", "-"))
    commit(repo, "compact")
    hits = findings(repo)
    assert {(h["check"], h["severity"]) for h in hits} == {
        ("immutable", adr_validate.WARNING),
        ("ids", adr_validate.WARNING),
    }
    for hit in hits:
        assert_asks_to_confirm(hit)
    assert run([str(repo)]) == 0


# ── name ─────────────────────────────────────────────────────────────────


@pytest.mark.parametrize(
    "name", ["0003-third.md", "0003-one-two-three-four-five-six-seven.md", "0003-Bad_Case_Slug.md"]
)
def test_a_slug_outside_three_to_six_kebab_words_is_a_naming_warning(repo: Path, name: str) -> None:
    write(repo, f"adrs/{name}", record(3, "third"))
    write(repo, "adrs/README.md", f"- 0001-the-first-decision.md\n- 0002-the-second-decision.md\n- {name}\n")
    hits = [f for f in findings(repo) if f["check"] == "name"]
    assert [(h["where"], h["severity"]) for h in hits] == [(f"adrs/{name}", adr_validate.WARNING)]
    assert "{prefix}-{NNN}-{slug}" in hits[0]["operation"]


@pytest.mark.parametrize("name", ["0003-one-two-three.md", "0003-one-two-three-four-five-six.md"])
def test_a_slug_of_three_to_six_kebab_words_passes(repo: Path, name: str) -> None:
    write(repo, f"adrs/{name}", record(3, "third"))
    write(repo, "adrs/README.md", f"- 0001-the-first-decision.md\n- 0002-the-second-decision.md\n- {name}\n")
    assert "name" not in checks(repo)


def test_a_single_file_log_has_no_naming_check(tmp_path: Path) -> None:
    write(tmp_path, "ADRs.md", "# Decisions\n\n" + section(1, "one"))
    assert "name" not in checks(tmp_path)


# ── wiring ───────────────────────────────────────────────────────────────


def test_no_agent_file_is_reported(repo: Path) -> None:
    shutil.move(repo / "AGENTS.md", repo / "agents.aside")
    hits = [f for f in findings(repo) if f["check"] == "wiring"]
    assert len(hits) == 1 and "no agent file" in hits[0]["finding"]


def test_an_agent_file_that_never_links_the_surface_is_reported(repo: Path) -> None:
    write(repo, "AGENTS.md", "# Agents\n\nCheck the docs before you ask.\n")
    hits = [f for f in findings(repo) if f["check"] == "wiring"]
    assert len(hits) == 1 and "never links adrs" in hits[0]["finding"]


def test_a_link_with_no_check_before_you_ask_line_is_reported(repo: Path) -> None:
    write(repo, "AGENTS.md", "# Agents\n\nDecisions live in [adrs/](adrs/).\n")
    hits = [f for f in findings(repo) if f["check"] == "wiring"]
    assert len(hits) == 1 and "before asking" in hits[0]["finding"]


def test_wiring_split_across_claude_and_agents_files_counts(repo: Path) -> None:
    write(repo, "AGENTS.md", "# Agents\n\nRead the decisions before asking a question.\n")
    write(repo, "CLAUDE.md", "@AGENTS.md\n\nDecisions: adrs/\n")
    assert "wiring" not in checks(repo)


# ── index ────────────────────────────────────────────────────────────────


def test_an_index_missing_a_record_is_reported(repo: Path) -> None:
    write(repo, "adrs/README.md", "# Decisions\n\n- 0001-the-first-decision.md\n")
    hits = [f for f in findings(repo) if f["check"] == "index"]
    assert len(hits) == 1 and "does not list 0002-the-second-decision.md" in hits[0]["finding"]


def test_a_scoped_log_missing_from_the_root_index_is_reported(repo: Path) -> None:
    write(repo, "packages/billing/ADRs.md", "# Decisions\n\n" + section(1, "billing"))
    hits = [f for f in findings(repo) if f["check"] == "index"]
    assert len(hits) == 1 and "scoped log packages/billing/ADRs.md" in hits[0]["finding"]


def test_a_scoped_log_linked_from_the_root_index_passes(repo: Path) -> None:
    write(repo, "packages/billing/ADRs.md", "# Decisions\n\n" + section(1, "billing"))
    index = "# Decisions\n\n- 0001-the-first-decision.md\n- 0002-the-second-decision.md\n"
    index += "- [billing](../packages/billing/ADRs.md)\n"
    write(repo, "adrs/README.md", index)
    commit(repo)
    assert "index" not in checks(repo)


def test_a_root_surface_with_no_index_misses_every_scoped_log(repo: Path) -> None:
    shutil.move(repo / "adrs" / "README.md", repo / "index.aside")
    write(repo, "lib/adrs/0001-a-nested-decision.md", record(1, "lib"))
    hits = [f for f in findings(repo) if f["check"] == "index"]
    assert [h["code"] for h in hits] == ["ErrorADRIndexScopedLog"]


# ── schema version ─────────────────────────────────────────────────────


def versioned(text: str, version: int) -> str:
    return f"---\nschemaVersion: {version}\n---\n\n{text}"


def schema_hits(root: Path) -> list[str]:
    return [f["code"] for f in findings(root) if f["check"] == "schema"]


def test_a_surface_with_no_template_has_no_schema_finding(repo: Path) -> None:
    assert schema_hits(repo) == []


def test_a_template_with_no_schema_version_is_stale(repo: Path) -> None:
    write(repo, "adrs/TEMPLATE.md", "# ADR-NNNN: template\n")
    assert schema_hits(repo) == ["WarningADRSchemaTemplateStale"]


def test_a_record_behind_its_template_is_stale(repo: Path) -> None:
    write(repo, "adrs/TEMPLATE.md", versioned("# ADR-NNNN: template\n", adr_validate.SCHEMA_VERSION))
    assert schema_hits(repo) == ["WarningADRSchemaRecordStale", "WarningADRSchemaRecordStale"]


def test_records_at_the_template_version_pass(repo: Path) -> None:
    write(repo, "adrs/TEMPLATE.md", versioned("# ADR-NNNN: template\n", adr_validate.SCHEMA_VERSION))
    for number, slug in ((1, "the-first-decision"), (2, "the-second-decision")):
        write(
            repo,
            f"adrs/{number:04d}-{slug}.md",
            versioned(record(number, slug.replace("-", " ")), adr_validate.SCHEMA_VERSION),
        )
    assert schema_hits(repo) == []


def test_upgrading_a_schema_version_is_not_an_edit(repo: Path) -> None:
    write(repo, "adrs/0003-the-third-decision.md", versioned(record(3, "third decision"), 1))
    commit(repo)
    write(repo, "adrs/0003-the-third-decision.md", versioned(record(3, "third decision"), 2))
    assert "immutable" not in checks(repo)


def test_a_superseded_record_is_never_schema_stale(repo: Path) -> None:
    write(repo, "adrs/TEMPLATE.md", versioned("# ADR-NNNN: template\n", adr_validate.SCHEMA_VERSION))
    supersede_first(repo)
    hits = [f["where"] for f in findings(repo) if f["code"] == "WarningADRSchemaRecordStale"]
    assert hits and not any("superseded/" in where for where in hits)


# ── prefixed file names and the status field ────────────────────────────


def prefixed(number: int, title: str, status: str = "accepted") -> str:
    """A `DT-` record in Markdown Frontmatter whose title and description mention the word status."""
    body = record(number, title).split("\n", 1)[1].replace("**Status**", "**Field**")
    head = f"---\ntitle: Status colours\ndescription: How status reads\nstatus: {status}\n---\n\n"
    return f"{head}# DT-{number:03d}: {title}\n{body}"


def test_a_surface_of_prefixed_files_is_discovered(repo: Path) -> None:
    write(repo, "lib/adrs/DT-001-the-first-choice.md", prefixed(1, "first choice"))
    assert "lib/adrs" in [str(s.path) for s in adr_validate.discover(repo)]


def test_a_prefixed_file_name_is_a_valid_name(repo: Path) -> None:
    write(repo, "lib/adrs/DT-001-the-first-choice.md", prefixed(1, "first choice"))
    assert not [f for f in findings(repo) if f["check"] == "name" and "lib/" in f["where"]]


def test_a_dangling_link_to_a_prefixed_file_is_reported(repo: Path) -> None:
    text = prefixed(1, "first choice") + "\nSee [it](DT-009-not-a-file.md).\n"
    write(repo, "lib/adrs/DT-001-the-first-choice.md", text)
    assert "ErrorADRRelationsDanglingLink" in [f["code"] for f in findings(repo)]


def test_the_status_field_wins_over_a_title_naming_status() -> None:
    assert adr_validate.status_of(prefixed(1, "first choice", "proposed")) == "proposed"


# ── filters ──────────────────────────────────────────────────────────────


def test_select_keeps_one_severity(tmp_path: Path) -> None:
    write(tmp_path, "adrs/0001-the-first-decision.md", record(1, "first decision"))
    shown = adr_validate.select(adr_validate.validate(tmp_path), adr_validate.WARNING)
    assert shown["findings"] and {f["severity"] for f in shown["findings"]} == {adr_validate.WARNING}
    assert shown["errors"] == 0


def test_select_projects_the_named_fields(tmp_path: Path) -> None:
    write(tmp_path, "adrs/0001-the-first-decision.md", record(1, "first decision"))
    shown = adr_validate.select(adr_validate.validate(tmp_path), fields=["code", "where"])
    assert all(set(f) == {"code", "where"} for f in shown["findings"])
    assert shown["errors"] >= 1


def test_the_report_shows_only_the_named_columns(tmp_path: Path) -> None:
    write(tmp_path, "adrs/0001-the-first-decision.md", record(1, "first decision"))
    shown = adr_validate.select(adr_validate.validate(tmp_path), fields=["code"])
    text = adr_validate.report(shown, ["code"])
    assert "| # | Code |" in text and "Operation" not in text


def test_cli_filters_by_severity_and_fields(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    write(tmp_path, "adrs/0001-the-first-decision.md", record(1, "first decision"))
    assert run([str(tmp_path), "--severity", "error", "--fields", "code", "--json"]) == 1
    out = json.loads(capsys.readouterr().out)
    assert out["findings"] == [{"code": "ErrorADRWiringNoAgentFile"}]


def test_cli_exits_two_on_an_unknown_field(repo: Path) -> None:
    assert run([str(repo), "--fields", "code,colour"]) == 2


# ── report and CLI ───────────────────────────────────────────────────────


def test_the_report_says_compliant_when_clean(repo: Path) -> None:
    assert "Compliant: no findings." in adr_validate.report(adr_validate.validate(repo))


def test_the_report_tabulates_errors_before_warnings(tmp_path: Path) -> None:
    write(tmp_path, "adrs/0001-the-first-decision.md", record(1, "first decision"))
    text = adr_validate.report(adr_validate.validate(tmp_path))
    rows = [line for line in text.splitlines() if line.startswith("| ") and line[2].isdigit()]
    assert rows[0].split("|")[2].strip().startswith("`ErrorADR")
    assert rows[-1].split("|")[2].strip().startswith("`WarningADR")


def test_every_finding_is_named_by_a_titlecase_code(tmp_path: Path) -> None:
    write(tmp_path, "adrs/0001-the-first-decision.md", record(1, "first decision"))
    codes = {f["code"] for f in findings(tmp_path)}
    assert {"ErrorADRWiringNoAgentFile", "WarningADRImmutableNoHistory"} <= codes
    assert all(re.fullmatch(r"(Error|Warning)ADR(?:[A-Z][a-z]+)+", code) for code in codes)


def test_a_finding_code_joins_severity_check_and_condition() -> None:
    finding = adr_validate.Finding("ids", adr_validate.ERROR, "adrs", "number 1 is used twice", "renumber", "Duplicate")
    assert finding.code == "ErrorADRIdsDuplicate"
    assert finding.to_dict()["code"] == "ErrorADRIdsDuplicate"


def run(argv: list[str]) -> int:
    return adr_validate.main(adr_validate.build_parser().parse_args(argv))


def test_cli_exits_zero_when_compliant(repo: Path, capsys: pytest.CaptureFixture[str]) -> None:
    assert run([str(repo)]) == 0
    assert "ADR Validate: 2 records in 1 surfaces" in capsys.readouterr().out


def test_cli_exits_one_on_a_red_finding_and_emits_json(repo: Path, capsys: pytest.CaptureFixture[str]) -> None:
    shutil.move(repo / "AGENTS.md", repo / "agents.aside")
    assert run([str(repo), "--json"]) == 1
    assert json.loads(capsys.readouterr().out)["findings"][0]["check"] == "wiring"


def test_cli_exits_zero_on_warnings_only(tmp_path: Path) -> None:
    write(tmp_path, "AGENTS.md", AGENTS)
    write(tmp_path, "adrs/0001-the-first-decision.md", record(1, "first decision"))
    assert run([str(tmp_path), "-v"]) == 0


def test_cli_exits_two_on_a_bad_surface(repo: Path) -> None:
    assert run([str(repo), "--surface", "missing"]) == 2


if __name__ == "__main__":  # pragma: no cover
    script_dir = str(Path(__file__).parent.resolve())
    base_args = [__file__, "-v", "--rootdir", script_dir, "-o", "addopts="]
    sys.exit(pytest.main(base_args + sys.argv[1:]))
