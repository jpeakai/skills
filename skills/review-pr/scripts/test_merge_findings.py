#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12"
# dependencies = ["pytest>=8.0", "pytest-cov>=4.0"]
# ///
"""Tests for merge_findings.py: real diffs and real files in tmp_path, no mocks."""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path
from typing import Any

import pytest

import merge_findings

DIFF = """\
diff --git a/src/pager.py b/src/pager.py
index 1111111..2222222 100644
--- a/src/pager.py
+++ b/src/pager.py
@@ -1,4 +1,5 @@
 def page(items, size):
-    return [items[i : i + size] for i in range(0, len(items), size)]
+    pages = [items[i : i + size] for i in range(1, len(items), size)]
+    return pages


diff --git a/notes.txt b/notes.txt
new file mode 100644
--- /dev/null
+++ b/notes.txt
@@ -0,0 +1,2 @@
+++ looks like a header
+-- looks like a removal
diff --git a/old.txt b/old.txt
deleted file mode 100644
--- a/old.txt
+++ /dev/null
@@ -1 +0,0 @@
-gone
\\ No newline at end of file
"""


def finding(**overrides: Any) -> dict[str, Any]:
    base: dict[str, Any] = {
        "file": "src/pager.py",
        "line": 2,
        "quote": "range(1, len(items), size)",
        "severity": "P1",
        "confidence": "high",
        "title": "First page skips item zero",
        "scenario": "page([a, b, c], 2) returns [[b, c]] and drops a.",
        "fix": "Start the range at 0.",
    }
    return base | overrides


def merged(*payloads: dict[str, Any]) -> dict[str, Any]:
    return merge_findings.merge(payloads, DIFF).as_json()


def test_added_lines_follow_hunk_counts_and_skip_deletions() -> None:
    got = merge_findings.added_lines(DIFF)
    assert got == {
        "src/pager.py": {
            2: "    pages = [items[i : i + size] for i in range(1, len(items), size)]",
            3: "    return pages",
        },
        "notes.txt": {1: "++ looks like a header", 2: "-- looks like a removal"},
    }


def test_valid_finding_is_kept_numbered_and_drives_the_verdict() -> None:
    report = merged({"persona": "correctness", "findings": [finding()]})
    assert report["verdict"] == "Ready with fixes"
    assert report["counts"] == {"P0": 0, "P1": 1, "P2": 0, "P3": 0}
    assert [(f["id"], f["personas"], f["merged"]) for f in report["findings"]] == [("F1", ["correctness"], [])]
    assert report["rejected"] == []


@pytest.mark.parametrize(
    ("overrides", "reason"),
    [
        ({"title": ""}, "missing or empty text field 'title'"),
        ({"line": 0}, "line must be a positive integer"),
        ({"line": True}, "line must be a positive integer"),
        ({"severity": "P9"}, "severity must be one of P0, P1, P2, P3"),
        ({"confidence": "certain"}, "confidence must be one of high, medium, low"),
        ({"file": "src/other.py"}, "src/other.py is not changed by the diff"),
        ({"line": 1}, "line 1 is not an added line of src/pager.py"),
        ({"quote": "range(0, len(items), size)"}, "the quote does not match line 2 of src/pager.py"),
        ({"confidence": "low"}, "low confidence"),
    ],
)
def test_invalid_or_unevidenced_findings_are_rejected_with_a_reason(overrides: dict[str, Any], reason: str) -> None:
    report = merged({"persona": "testing", "findings": [finding(**overrides)]})
    assert report["findings"] == []
    assert [(r["persona"], r["reason"]) for r in report["rejected"]] == [("testing", reason)]
    assert report["verdict"] == "Ready to merge"


def test_non_object_finding_is_rejected() -> None:
    report = merged({"persona": "security", "findings": ["not an object"]})
    assert report["rejected"][0]["reason"] == "a finding must be an object"


def test_quote_matches_ignoring_whitespace_runs() -> None:
    report = merged({"persona": "correctness", "findings": [finding(quote="  range(1,   len(items), size)  ")]})
    assert len(report["findings"]) == 1


def test_same_line_findings_merge_keeping_the_most_severe() -> None:
    report = merged(
        {"persona": "testing", "findings": [finding(severity="P2", title="No test for the first page")]},
        {"persona": "correctness", "findings": [finding(severity="P0", confidence="medium")]},
        {"persona": "security", "findings": [finding(severity="P0", confidence="medium", title="Same title")]},
    )
    [only] = report["findings"]
    assert (only["severity"], only["title"]) == ("P0", "First page skips item zero")
    assert only["personas"] == ["correctness", "security", "testing"]
    assert only["merged"] == ["No test for the first page", "Same title"]
    assert report["verdict"] == "Not ready"


def test_confidence_breaks_a_severity_tie() -> None:
    report = merged(
        {"persona": "a", "findings": [finding(confidence="medium", title="Medium")]},
        {"persona": "b", "findings": [finding(confidence="high", title="High")]},
    )
    assert report["findings"][0]["title"] == "High"


def test_findings_sort_by_severity_then_location() -> None:
    report = merged(
        {
            "persona": "correctness",
            "findings": [
                finding(file="notes.txt", line=2, quote="-- looks", severity="P3", title="Nit"),
                finding(line=3, quote="return pages", severity="P1", title="Later line"),
                finding(severity="P1"),
            ],
        }
    )
    assert [(f["id"], f["file"], f["line"]) for f in report["findings"]] == [
        ("F1", "src/pager.py", 2),
        ("F2", "src/pager.py", 3),
        ("F3", "notes.txt", 2),
    ]


def test_only_p3_findings_are_ready_to_merge() -> None:
    report = merged({"persona": "a", "findings": [finding(severity="P3")]})
    assert report["verdict"] == "Ready to merge"


def test_missing_persona_name_is_reported_as_unknown() -> None:
    report = merged({"findings": [finding(line=1)]})
    assert report["rejected"][0]["persona"] == "unknown"


def test_markdown_lists_verdict_findings_merges_and_drop_count() -> None:
    report = merge_findings.merge(
        [
            {"persona": "correctness", "findings": [finding(severity="P0")]},
            {"persona": "testing", "findings": [finding(title="Untested"), finding(line=9)]},
        ],
        DIFF,
    )
    text = merge_findings.render_markdown(report)
    assert text.startswith("**Verdict:** Not ready\n")
    assert "### F1 [P0] First page skips item zero" in text
    assert "`src/pager.py:2` `range(1, len(items), size)`" in text
    assert "**Also raised:** Untested" in text
    assert text.endswith("Dropped 1 finding(s) that failed validation or evidence checks.\n")


def test_markdown_says_when_nothing_survived() -> None:
    text = merge_findings.render_markdown(merge_findings.merge([], DIFF))
    assert "No findings survived evidence checks." in text
    assert "Dropped" not in text


def write_inputs(tmp_path: Path, *payloads: object) -> list[str]:
    diff = tmp_path / "change.diff"
    diff.write_text(DIFF, encoding="utf-8")
    paths = []
    for i, payload in enumerate(payloads):
        path = tmp_path / f"persona{i}.json"
        path.write_text(json.dumps(payload), encoding="utf-8")
        paths.append(str(path))
    return ["--diff", str(diff), *paths]


def test_main_prints_json(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    argv = write_inputs(tmp_path, {"persona": "correctness", "findings": [finding()]})
    assert merge_findings.main(argv) == 0
    assert json.loads(capsys.readouterr().out)["findings"][0]["id"] == "F1"


def test_main_prints_markdown(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    argv = write_inputs(tmp_path, {"persona": "correctness", "findings": []})
    assert merge_findings.main([*argv, "--format", "markdown"]) == 0
    assert capsys.readouterr().out.startswith("**Verdict:** Ready to merge")


@pytest.mark.parametrize("payload", ["not json", json.dumps({"persona": "x"}), json.dumps([1])])
def test_main_exits_2_on_unreadable_input(tmp_path: Path, capsys: pytest.CaptureFixture[str], payload: str) -> None:
    argv = write_inputs(tmp_path)
    bad = tmp_path / "bad.json"
    bad.write_text(payload, encoding="utf-8")
    assert merge_findings.main([*argv, str(bad)]) == 2
    assert capsys.readouterr().err.startswith("merge_findings: ")


def test_main_exits_2_on_missing_diff(tmp_path: Path) -> None:
    payload = tmp_path / "p.json"
    payload.write_text(json.dumps({"findings": []}), encoding="utf-8")
    assert merge_findings.main(["--diff", str(tmp_path / "absent.diff"), str(payload)]) == 2


def test_script_runs_as_a_program(tmp_path: Path) -> None:
    argv = write_inputs(tmp_path, {"persona": "correctness", "findings": [finding()]})
    script = Path(merge_findings.__file__)
    done = subprocess.run([sys.executable, str(script), *argv], capture_output=True, text=True, check=True)
    assert json.loads(done.stdout)["verdict"] == "Ready with fixes"


if __name__ == "__main__":
    raise SystemExit(pytest.main([__file__, *sys.argv[1:]]))
