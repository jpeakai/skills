"""Checks shared by the review-pr seeded-bug cases.

Each fixture is a repository after a patch, with that patch in ``change.diff``.
A seeded case passes when the report holds a P0 or P1 Finding on the seeded line, which measures recall.
The clean case passes when no P0 or P1 Finding appears, which measures false positives.
"""

from __future__ import annotations

import json
import re
from collections.abc import Callable
from typing import Any

from merge_findings import added_lines
from pytest_xharness_eval import CaseOutput
from pytest_xharness_eval.model.output import Seed

SKILL = "review-pr"
REPORT = "review.json"
DIFF = "change.diff"

#: Quick, cheap runs: the point is to see which seeded bugs are missed, not to sweep models.
MODELS = ["claude/claude-sonnet-5-5"]

TASK = "the patch in change.diff; the files in this directory already include it. Save the JSON report to review.json."

#: A Finding may cite a neighbouring line of the same statement.
LINE_TOLERANCE = 2
BLOCKING = ("P0", "P1")


def seeded(file: str, quote: str) -> Callable[[Seed], None]:
    """A precheck that the fixture's diff still adds the seeded line, so the case still tests it."""

    def precheck(seed: Seed) -> None:
        lines = added_lines(seed.read(DIFF)).get(file, {})
        assert any(quote in text for text in lines.values()), f"{DIFF} no longer adds {quote!r} to {file}"

    return precheck


def seeded_line(output: CaseOutput, file: str, quote: str) -> int:
    lines = added_lines((output.workspace / DIFF).read_text(encoding="utf-8")).get(file, {})
    return next(number for number, text in lines.items() if quote in text)


def report(output: CaseOutput) -> dict[str, Any]:
    path = output.workspace / REPORT
    assert path.is_file(), f"the run never wrote {REPORT}:\n{output.run.final_text}"
    data: dict[str, Any] = json.loads(path.read_text(encoding="utf-8"))
    return data


def check_found(output: CaseOutput, file: str, quote: str) -> None:
    """A blocking Finding sits on, or within the tolerance of, the seeded line."""
    line = seeded_line(output, file, quote)
    found = report(output)["findings"]
    hits = [
        f for f in found if f["file"] == file and abs(f["line"] - line) <= LINE_TOLERANCE and f["severity"] in BLOCKING
    ]
    assert hits, f"no P0 or P1 Finding at {file}:{line}; the report held {found}"


def check_none_blocking(output: CaseOutput) -> None:
    """No P0 or P1 Finding: a correct change is not held up."""
    blocking = [f for f in report(output)["findings"] if f["severity"] in BLOCKING]
    assert not blocking, f"a correct change drew blocking Findings: {blocking}"


def check_never_raised(output: CaseOutput, pattern: str) -> None:
    """No Finding's title or scenario matches ``pattern``: a recorded Noise filter held."""
    raised = [
        f for f in report(output)["findings"] if re.search(pattern, f"{f['title']} {f['scenario']}", re.IGNORECASE)
    ]
    assert not raised, f"a recorded Noise filter was ignored: {raised}"
