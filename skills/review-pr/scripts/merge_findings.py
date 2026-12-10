#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12"
# dependencies = []
# ///
"""Merge persona Findings into one numbered, deduplicated report with a verdict.

Judgment stays with the reviewing model; this script owns the mechanics it must not fudge.

    merge_findings.py --diff PATCH PERSONA.json [PERSONA.json ...] [--format json|markdown]

Each PERSONA.json is ``{"persona": NAME, "findings": [FINDING, ...]}``. A FINDING carries
``file``, ``line``, ``quote``, ``severity`` (P0 to P3), ``confidence`` (high, medium, low),
``title``, ``scenario`` and ``fix``. PATCH is the unified diff under review.

A Finding is kept only when it validates, cites an added line of the diff, quotes that line
and is not low confidence. Every dropped Finding is listed with its reason, never hidden.
Findings on the same file and line merge into one, keeping the most severe.

Exit codes: 0 on success, 2 when an input cannot be read or parsed.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from collections.abc import Iterable
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

SEVERITIES = ("P0", "P1", "P2", "P3")
CONFIDENCES = ("high", "medium", "low")
TEXT_FIELDS = ("file", "quote", "title", "scenario", "fix")
HUNK = re.compile(r"^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@")


@dataclass
class Finding:
    persona: str
    file: str
    line: int
    quote: str
    severity: str
    confidence: str
    title: str
    scenario: str
    fix: str
    personas: list[str] = field(default_factory=list)
    merged: list[str] = field(default_factory=list)

    def rank(self) -> tuple[int, int]:
        return SEVERITIES.index(self.severity), CONFIDENCES.index(self.confidence)


def added_lines(diff: str) -> dict[str, dict[int, str]]:
    """Every added line of a unified diff, as {new-side path: {new-side line number: text}}.

    Hunk headers carry line counts, so a content line that looks like a file header,
    such as an added ``++ x``, is still read as content.
    """
    out: dict[str, dict[int, str]] = {}
    hunk = _Hunk({})
    for raw in diff.splitlines():
        if hunk.open:
            hunk.read(raw)
        elif raw.startswith("+++ "):
            target = raw[4:].split("\t", maxsplit=1)[0]
            hunk = _Hunk({} if target == "/dev/null" else out.setdefault(target.removeprefix("b/"), {}))
        elif header := HUNK.match(raw):
            hunk.number = int(header[3])
            hunk.old_left, hunk.new_left = int(header[2] or 1), int(header[4] or 1)
    return out


@dataclass
class _Hunk:
    """The body of one hunk, recording each added line into one file's map."""

    lines: dict[int, str]
    number: int = 0
    old_left: int = 0
    new_left: int = 0

    @property
    def open(self) -> bool:
        return self.old_left > 0 or self.new_left > 0

    def read(self, raw: str) -> None:
        kind = raw[:1]
        if kind == "+":
            self.lines[self.number] = raw[1:]
            self.number, self.new_left = self.number + 1, self.new_left - 1
        elif kind == "-":
            self.old_left -= 1
        elif kind in (" ", ""):
            self.number, self.old_left, self.new_left = self.number + 1, self.old_left - 1, self.new_left - 1


def _normalise(text: str) -> str:
    return " ".join(text.split())


def problem(raw: Any) -> str | None:
    """Why a raw Finding fails the schema, or None when it is well formed."""
    if not isinstance(raw, dict):
        return "a finding must be an object"
    for key in TEXT_FIELDS:
        if not isinstance(raw.get(key), str) or not raw[key].strip():
            return f"missing or empty text field {key!r}"
    line = raw.get("line")
    if not isinstance(line, int) or isinstance(line, bool) or line < 1:
        return "line must be a positive integer"
    if raw.get("severity") not in SEVERITIES:
        return f"severity must be one of {', '.join(SEVERITIES)}"
    if raw.get("confidence") not in CONFIDENCES:
        return f"confidence must be one of {', '.join(CONFIDENCES)}"
    return None


def evidence_problem(finding: Finding, changed: dict[str, dict[int, str]]) -> str | None:
    """Why a Finding's evidence fails the quote-the-line check, or None when it holds."""
    lines = changed.get(finding.file)
    if lines is None:
        return f"{finding.file} is not changed by the diff"
    if finding.line not in lines:
        return f"line {finding.line} is not an added line of {finding.file}"
    if _normalise(finding.quote) not in _normalise(lines[finding.line]):
        return f"the quote does not match line {finding.line} of {finding.file}"
    if finding.confidence == "low":
        return "low confidence"
    return None


@dataclass
class Report:
    findings: list[Finding]
    rejected: list[dict[str, Any]]

    @property
    def verdict(self) -> str:
        severities = {f.severity for f in self.findings}
        if "P0" in severities:
            return "Not ready"
        if severities & {"P1", "P2"}:
            return "Ready with fixes"
        return "Ready to merge"

    def as_json(self) -> dict[str, Any]:
        counts = {s: sum(f.severity == s for f in self.findings) for s in SEVERITIES}
        return {
            "verdict": self.verdict,
            "counts": counts,
            "findings": [
                {"id": f"F{i}", **{k: v for k, v in vars(f).items() if k != "persona"}}
                for i, f in enumerate(self.findings, start=1)
            ],
            "rejected": self.rejected,
        }


def merge(inputs: Iterable[dict[str, Any]], diff: str) -> Report:
    """Validate, check evidence, deduplicate, sort and number the Findings of every persona."""
    changed = added_lines(diff)
    kept: dict[tuple[str, int], Finding] = {}
    rejected: list[dict[str, Any]] = []
    for payload in inputs:
        persona = str(payload.get("persona", "unknown"))
        for raw in payload.get("findings", []):
            reason = problem(raw)
            if reason is None:
                finding = Finding(
                    persona=persona,
                    personas=[persona],
                    **{k: raw[k] for k in (*TEXT_FIELDS, "line", "severity", "confidence")},
                )
                reason = evidence_problem(finding, changed)
            if reason is not None:
                rejected.append({"persona": persona, "reason": reason, "finding": raw})
                continue
            _keep(kept, finding)
    ordered = sorted(kept.values(), key=lambda f: (f.rank(), f.file, f.line))
    return Report(ordered, rejected)


def _keep(kept: dict[tuple[str, int], Finding], finding: Finding) -> None:
    """Add a Finding, merging it into an existing one on the same file and line."""
    key = (finding.file, finding.line)
    existing = kept.get(key)
    if existing is None:
        kept[key] = finding
        return
    winner, loser = (finding, existing) if finding.rank() < existing.rank() else (existing, finding)
    winner.personas = sorted({*winner.personas, *loser.personas})
    winner.merged = sorted({*winner.merged, *loser.merged, loser.title} - {winner.title})
    kept[key] = winner


def render_markdown(report: Report) -> str:
    """The chat report: verdict, counts, then one block per Finding."""
    data = report.as_json()
    counts = ", ".join(f"{s}: {n}" for s, n in data["counts"].items())
    lines = [f"**Verdict:** {data['verdict']}", "", f"Findings by severity: {counts}.", ""]
    for f in data["findings"]:
        lines += [
            f"### {f['id']} [{f['severity']}] {f['title']}",
            "",
            f"- **Where:** `{f['file']}:{f['line']}` `{f['quote'].strip()}`",
            f"- **Failure:** {f['scenario']}",
            f"- **Fix:** {f['fix']}",
            f"- **Confidence:** {f['confidence']}; **Personas:** {', '.join(f['personas'])}",
        ]
        if f["merged"]:
            lines.append(f"- **Also raised:** {'; '.join(f['merged'])}")
        lines.append("")
    if not data["findings"]:
        lines += ["No findings survived evidence checks.", ""]
    if data["rejected"]:
        lines.append(f"Dropped {len(data['rejected'])} finding(s) that failed validation or evidence checks.")
    return "\n".join(lines).rstrip() + "\n"


def _load(path: Path) -> dict[str, Any]:
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, dict) or not isinstance(data.get("findings"), list):
        raise ValueError(f"{path}: expected an object with a findings list")
    return data


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--diff", required=True, type=Path, help="PATCH: the unified diff under review")
    parser.add_argument("inputs", nargs="+", type=Path, help="PERSONA.json: one persona's findings")
    parser.add_argument("--format", choices=("json", "markdown"), default="json", help="output format")
    args = parser.parse_args(argv)
    try:
        diff = args.diff.read_text(encoding="utf-8")
        payloads = [_load(p) for p in args.inputs]
    except (OSError, ValueError) as error:
        print(f"merge_findings: {error}", file=sys.stderr)
        return 2
    report = merge(payloads, diff)
    if args.format == "json":
        print(json.dumps(report.as_json(), indent=2))
    else:
        print(render_markdown(report), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
