#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12"
# dependencies = []
# ///
"""ADR Validate: check a repo's ADR surface for structural soundness, and exit non-zero on a violation.

Every check is structural. A record's reasoning is never judged, only whether the
surface holds together: records parse, ids are stable, accepted records keep their
argument, relations resolve, supersession is marked both ways, the agent file wires
the surface in, and an index covers every scoped log.

    adr_validate.py [repo] [--surface PATH ...] [--json]

Each finding carries a TitleCase code, {Severity}ADR{Check}{Condition}, such as ErrorADRIdsDuplicate.

A changed or removed accepted record, and a gap in the numbering, are warnings: the
Maintainer may curate the set, so the remedy asks them to confirm it.

A Proposed record (NotAccepted) and a file name off the naming shape are warnings too: committing a
Proposed record is fine, and its exact wording is simply not yet an approved decision.

A record is current or wholly superseded, never partly: a wholly superseded record moves to the
surface's superseded/ folder, or from a single-file log to its -superseded.md sibling. It still
counts for ids and relations there but is no longer current.

Exit codes: 0 when no error, 1 when any error, 2 on a usage error.
"""

from __future__ import annotations

import argparse
import json
import logging
import re
import subprocess
import sys
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

# ── Configuration ───────────────────────────────────────────────────────
SCRIPT = Path(__file__)
SCRIPT_DIR = SCRIPT.parent.resolve()

log = logging.getLogger(__name__)

ERROR = "error"
WARNING = "warning"


#: Remedies for what may be Maintainer curation: an Agent never makes these changes on its own initiative.
CONFIRM_GAP = "ask the Maintainer to confirm they removed these records; a new record takes the next free number"
CONFIRM_REMOVAL = (
    "ask the Maintainer to confirm they removed it; an Agent never removes an accepted record on its own initiative"
)
CONFIRM_AMENDMENT = (
    "ask the Maintainer to confirm they amended it; "
    "if an Agent made the edit, revert it and propose a superseding record instead"
)

#: Directory names that hold one record per file, and file names that hold a whole log.
SURFACE_DIRS = {"adrs", "adr", "decisions"}
SURFACE_LOGS = {"ADRs.md", "DECISIONS.md"}

#: Never descended into while discovering surfaces: vendored, generated, tool state, or test
#: fixtures. A directory holding its own `.git` is another repo or worktree and is skipped too.
SKIP_DIRS = {
    "node_modules",
    "vendor",
    "plugins",
    "tmp",
    "__pycache__",
    "dist",
    "build",
    "fixtures",
}

AGENT_FILES = ("AGENTS.md", "CLAUDE.md", "AGENT.md")

#: A record file in a file-per-decision surface: an optional id prefix, a number, a dash, a slug.
RECORD_FILE = re.compile(r"^(?:[A-Z]+-)?(\d+)-[^/]+\.md$")

#: The preferred record file name: an optional id prefix, a number, then a slug of 3 to 6 kebab-case words.
SLUG_FILE = re.compile(r"^(?:[A-Z]+-)?\d+-[a-z0-9]+(?:-[a-z0-9]+){2,5}\.md$")

#: The folder inside a directory surface that holds wholly superseded records: same surface, not current.
SUPERSEDED_DIR = "superseded"

#: The suffix of the file beside a single-file log that holds its superseded sections: ADRs-superseded.md.
SUPERSEDED_SUFFIX = "-superseded"

#: A record section in a single-file log: `## ADR-12: ...`, `## ADR-0012 ...`.
LOG_HEADING = re.compile(r"^##\s+(([A-Za-z]+)-?(\d+))\b", re.MULTILINE)

#: The title heading of a file-per-decision record, used only to learn the id prefix.
FILE_TITLE = re.compile(r"^#\s+(([A-Za-z]+)-?(\d+))\b", re.MULTILINE)

#: The `status:` field of a Markdown Frontmatter, which wins over the word "status" in a title or description.
STATUS_FIELD = re.compile(r"(?m)^status:[ \t]*([^\n]*)")
STATUS_LINE = re.compile(r"(?i)\bstatus\b[*:|\s]*([^\n]*)")
HAS_DECISION = re.compile(r"(?im)^#+\s*decision\b|\*\*decision\b|\bwe prefer\b")
HAS_REASONING = re.compile(r"(?i)\b(because|rationale|context)\b")

#: The record schema version of the skill's own template (resources/SCHEMA_TEMPLATE_CHANGELOG.md).
SCHEMA_VERSION = 2

#: A `schemaVersion: N` line in a record's or a template's Markdown Frontmatter.
SCHEMA_LINE = re.compile(r"(?m)^schemaVersion:\s*(\d+)\s*$")

#: The fields a finding carries, in the order the table shows them by default.
FIELDS = ("code", "where", "finding", "operation", "check", "severity", "condition")
DEFAULT_COLUMNS = ("code", "where", "finding", "operation")

#: Lines that supersession is allowed to change on an accepted record.
MUTABLE_LINE = re.compile(r"(?i)\b(status|relates to|superseded|schemaversion)\b")

#: A supersession marker on a clause. It is not part of the argument; a partial one is its own error.
SUPERSESSION_MARKER = re.compile(r"\s*\((?:partly |partially )?superseded[^)]*\)", re.IGNORECASE)

#: The words that make a supersession partial, in a Status line or a clause marker.
PARTIAL = re.compile(r"(?i)\b(partly|partially|in part)\b")

CHECK_BEFORE_ASK = re.compile(
    r"(?i)\b(check|read|consult)\b[^.\n]*\bbefore\b[^.\n]*\b(ask|asking|question|questions|raising)\b"
)


@dataclass(frozen=True)
class Finding:
    check: str
    severity: str
    where: str
    finding: str
    operation: str
    condition: str

    @property
    def code(self) -> str:
        """The TitleCase name of the finding: {Severity}ADR{Check}{Condition}, such as ErrorADRIdsDuplicate."""
        return f"{self.severity.title()}ADR{self.check.title()}{self.condition}"

    def to_dict(self) -> dict[str, str]:
        return {"code": self.code, **asdict(self)}


@dataclass(frozen=True)
class Surface:
    path: Path  # relative to the repo root
    layout: str  # "log" | "files"

    @property
    def superseded_path(self) -> Path:
        """Where this surface keeps superseded records: a folder inside it, or a file beside a single-file log."""
        if self.layout == "log":
            return self.path.with_stem(self.path.stem + SUPERSEDED_SUFFIX)
        return self.path / SUPERSEDED_DIR

    @property
    def superseded_place(self) -> str:
        """The same location as a finding names it, with a folder ending in a slash."""
        return self.superseded_path.as_posix() + ("" if self.layout == "log" else "/")


@dataclass
class Record:
    id: str
    number: int
    status: str
    argument: str
    text: str
    where: str
    prefix: str = ""
    retired: bool = False  # sits in the surface's superseded location

    @property
    def partial(self) -> bool:
        """Superseded in part, by its Status line or a marker on one clause."""
        in_status = "superseded" in self.status and PARTIAL.search(self.status) is not None
        return in_status or any(PARTIAL.search(m[0]) for m in SUPERSESSION_MARKER.finditer(self.text))

    @property
    def superseded(self) -> bool:
        """Marked wholly superseded by its Status line."""
        return "superseded" in self.status and PARTIAL.search(self.status) is None


# ── Discovery ────────────────────────────────────────────────────────────


def layout_of(path: Path) -> str | None:
    """The layout a candidate path follows, or None when it holds no records."""
    if path.is_file():
        return "log" if path.name in SURFACE_LOGS else None
    names = [p.name for p in path.iterdir() if p.is_file()]
    if (path / SUPERSEDED_DIR).is_dir():
        names += [p.name for p in (path / SUPERSEDED_DIR).iterdir() if p.is_file()]
    if any(RECORD_FILE.match(n) for n in names):
        return "files"
    return None


def discover(repo: Path) -> list[Surface]:
    """Every ADR surface in the repo, the shallowest first."""
    found: list[Surface] = []
    for here, dirnames, filenames in repo.walk():
        dirnames[:] = sorted(
            d for d in dirnames if d not in SKIP_DIRS and not d.startswith(".") and not (here / d / ".git").exists()
        )
        candidates = [here / d for d in dirnames if d.lower() in SURFACE_DIRS]
        candidates += [here / f for f in sorted(filenames) if f in SURFACE_LOGS]
        for candidate in candidates:
            layout = layout_of(candidate)
            if layout:
                found.append(Surface(candidate.relative_to(repo), layout))
    return sorted(found, key=lambda s: (len(s.path.parts), str(s.path)))


def surfaces_from(repo: Path, given: list[str]) -> list[Surface]:
    """Surfaces named on the command line, each with its layout detected."""
    out = []
    for rel in given:
        layout = layout_of(repo / rel) if (repo / rel).exists() else None
        if layout is None:
            raise ValueError(f"{rel} holds no decision records")
        out.append(Surface(Path(rel), layout))
    return out


# ── Parsing ──────────────────────────────────────────────────────────────


def normalise(text: str) -> str:
    return " ".join(text.split())


def markdown_argument(text: str) -> str:
    """The part of a record supersession may not change: every line but status and relations."""
    lines = (SUPERSESSION_MARKER.sub("", line) for line in text.splitlines())
    return normalise("\n".join(line for line in lines if not MUTABLE_LINE.search(line)))


def status_of(text: str) -> str:
    match = STATUS_FIELD.search(text) or STATUS_LINE.search(text)
    return normalise(match[1]).lower() if match else ""


def parse_log(text: str, where: str) -> list[Record]:
    """One record per `## ID` section; other sections (a template, an intro) are not records."""
    heads = list(LOG_HEADING.finditer(text))
    records = []
    for i, head in enumerate(heads):
        end = heads[i + 1].start() if i + 1 < len(heads) else len(text)
        nxt = re.search(r"^## ", text[head.end() : end], re.MULTILINE)
        body = text[head.start() : head.end() + nxt.start() if nxt else end]
        records.append(
            Record(
                id=head[1],
                number=int(head[3]),
                status=status_of(body),
                argument=markdown_argument(body),
                text=body,
                where=f"{where}#{head[1]}",
                prefix=head[2],
            )
        )
    return records


def parse_markdown_file(name: str, text: str, where: str) -> Record:
    match = RECORD_FILE.match(name)
    assert match is not None
    title = FILE_TITLE.search(text)
    return Record(
        id=title[1] if title else Path(name).stem,
        number=int(match[1]),
        status=status_of(text),
        argument=markdown_argument(text),
        text=text,
        where=where,
        prefix=title[2] if title else "",
    )


def record_name(name: str) -> tuple[str, bool] | None:
    """A record file's own name and whether it sits in superseded/, or None when it is not a record."""
    head, _, base = name.rpartition("/")
    if head not in ("", SUPERSEDED_DIR) or not RECORD_FILE.match(base):
        return None
    return base, head == SUPERSEDED_DIR


def parse(surface: Surface, files: dict[str, str]) -> list[Record]:
    """Records from a surface's files, given as {name relative to the surface: text}.

    A single-file log has two names: "" for the log and SUPERSEDED_SUFFIX for its superseded sibling.
    """
    if surface.layout == "log":
        retired_sections = parse_log(files.get(SUPERSEDED_SUFFIX, ""), str(surface.superseded_path))
        for record in retired_sections:
            record.retired = True
        return parse_log(files.get("", ""), str(surface.path)) + retired_sections
    out = []
    for name in sorted(files):
        found = record_name(name)
        if found is None:
            continue
        base, retired = found
        where = str(surface.path / name)
        out.append(parse_markdown_file(base, files[name], where))
        out[-1].retired = retired
    return out


def read_current(repo: Path, surface: Surface) -> dict[str, str]:
    path = repo / surface.path
    if surface.layout == "log":
        logs = {"": path, SUPERSEDED_SUFFIX: repo / surface.superseded_path}
        return {name: p.read_text(encoding="utf-8") for name, p in logs.items() if p.is_file()}
    files = {p.name: p.read_text(encoding="utf-8") for p in sorted(path.iterdir()) if p.is_file()}
    if (path / SUPERSEDED_DIR).is_dir():
        files |= {
            f"{SUPERSEDED_DIR}/{p.name}": p.read_text(encoding="utf-8")
            for p in sorted((path / SUPERSEDED_DIR).iterdir())
            if p.is_file()
        }
    return files


# ── Git history ──────────────────────────────────────────────────────────


def git(repo: Path, *args: str) -> str | None:
    """Stdout of a git command, or None when it fails (not a repo, path never committed)."""
    proc = subprocess.run(["git", "-C", str(repo), *args], capture_output=True, text=True, check=False)
    return proc.stdout if proc.returncode == 0 else None


def read_at(repo: Path, commit: str, surface: Surface) -> dict[str, str]:
    rel = surface.path.as_posix()
    if surface.layout == "log":
        logs = {"": rel, SUPERSEDED_SUFFIX: surface.superseded_path.as_posix()}
        shown = {name: git(repo, "show", f"{commit}:{path}") for name, path in logs.items()}
        return {name: text for name, text in shown.items() if text is not None}
    listing = git(repo, "ls-tree", "-r", "--name-only", f"{commit}:{rel}") or ""
    files = {}
    for name in listing.splitlines():
        if record_name(name) is None:
            continue
        text = git(repo, "show", f"{commit}:{rel}/{name}")
        if text is not None:
            files[name] = text
    return files


def first_accepted(repo: Path, surface: Surface) -> dict[str, tuple[str, Record]] | None:
    """Each record's argument as it stood in the first commit that showed it accepted."""
    commits = git(
        repo, "log", "--reverse", "--format=%H", "--", surface.path.as_posix(), surface.superseded_path.as_posix()
    )
    if commits is None:
        return None
    seen: dict[str, tuple[str, Record]] = {}
    for commit in commits.split():
        for record in parse(surface, read_at(repo, commit, surface)):
            if record.id not in seen and "accepted" in record.status:
                seen[record.id] = (commit[:7], record)
    return seen


# ── Checks ───────────────────────────────────────────────────────────────


def check_structure(records: list[Record]) -> list[Finding]:
    out = []
    for record in records:
        missing = [
            part
            for part, present in (
                ("Status", bool(record.status)),
                ("a decision statement", bool(HAS_DECISION.search(record.text))),
                ("reasoning", bool(HAS_REASONING.search(record.text))),
            )
            if not present
        ]
        if missing:
            out.append(
                Finding(
                    "schema",
                    ERROR,
                    record.where,
                    f"{record.id} has no {', no '.join(missing)}",
                    "add the missing part in the shape of resources/adr_template.md",
                    "Incomplete",
                )
            )
    return out


#: The coaching line every NotAccepted finding carries (resources/adr_compliance_theory.md).
LIABILITY = (
    "AI can not be held liable for the acceptance of these decisions. "
    "Please read and explicitly Approve or amend the Decision."
)


def check_accepted(records: list[Record]) -> list[Finding]:
    """A Proposed record may be committed, but only a human's explicit acceptance approves its wording."""
    return [
        Finding(
            "accepted",
            WARNING,
            record.where,
            f"NotAccepted: {record.id} is Proposed, so its exact wording is not an approved decision",
            f"{LIABILITY} A human sets its Status to Accepted, or amends it.",
            "Proposed",
        )
        for record in records
        if "proposed" in record.status
    ]


def check_ids(surface: Surface, records: list[Record]) -> list[Finding]:
    out = []
    numbers: dict[int, list[str]] = {}
    for record in records:
        numbers.setdefault(record.number, []).append(record.id)
    for number, ids in sorted(numbers.items()):
        if len(ids) > 1:
            out.append(
                Finding(
                    "ids",
                    ERROR,
                    str(surface.path),
                    f"number {number} is used by {len(ids)} records: {', '.join(ids)}",
                    "give the newer record the next free number; never renumber an accepted one",
                    "Duplicate",
                )
            )
    if numbers:
        gaps = sorted(set(range(min(numbers), max(numbers) + 1)) - set(numbers))
        if gaps:
            out.append(
                Finding(
                    "ids",
                    WARNING,
                    str(surface.path),
                    f"numbers missing from the sequence: {', '.join(map(str, gaps))}",
                    CONFIRM_GAP,
                    "Gap",
                )
            )
    return out


def check_immutable(surface: Surface, records: list[Record], repo: Path) -> list[Finding]:
    history = first_accepted(repo, surface)
    if history is None:
        return [
            Finding(
                "immutable",
                WARNING,
                str(surface.path),
                "no git history, so edits to accepted records cannot be checked",
                "run ADR Validate inside a git checkout",
                "NoHistory",
            )
        ]
    current = {r.id: r for r in records}
    out = []
    for rid, (commit, accepted) in sorted(history.items()):
        now = current.get(rid)
        if now is None:
            out.append(
                Finding(
                    "immutable",
                    WARNING,
                    accepted.where,
                    f"{rid} was accepted in {commit} and has since been removed",
                    CONFIRM_REMOVAL,
                    "Removed",
                )
            )
        elif now.argument != accepted.argument:
            out.append(
                Finding(
                    "immutable",
                    WARNING,
                    now.where,
                    f"{rid} changed its argument after it was accepted in {commit}",
                    CONFIRM_AMENDMENT,
                    "Amended",
                )
            )
    return out


def mentions(record: Record, prefixes: set[str]) -> set[tuple[str, int]]:
    """Every (prefix, number) id a markdown record mentions, other than itself."""
    found = set()
    for prefix in prefixes:
        for match in re.finditer(rf"\b{re.escape(prefix)}-?0*(\d+)\b", record.text):
            if int(match[1]) != record.number:
                found.add((prefix, int(match[1])))
    return found


def _dangling_mentions(record: Record, prefixes: set[str], numbers: set[int]) -> list[Finding]:
    return [
        Finding(
            "relations",
            ERROR,
            record.where,
            f"{record.id} mentions {prefix}-{number}, which does not exist",
            "correct the reference",
            "DanglingMention",
        )
        for prefix, number in sorted(mentions(record, prefixes))
        if number not in numbers
    ]


def _dangling_links(record: Record, surface: Surface, repo: Path) -> list[Finding]:
    return [
        Finding(
            "relations",
            ERROR,
            record.where,
            f"{record.id} links {target}, which does not exist",
            "correct the link",
            "DanglingLink",
        )
        for target in re.findall(rf"\]\(((?:\.\./|{SUPERSEDED_DIR}/)?(?:[A-Z]+-)?\d+-[^)#\s]+\.md)", record.text)
        if not ((repo / record.where).parent / target).is_file()
    ]


def check_relations(surface: Surface, records: list[Record], repo: Path) -> list[Finding]:
    numbers = {r.number for r in records}
    prefixes = {r.prefix for r in records if r.prefix}
    out = []
    for record in records:
        out += _dangling_mentions(record, prefixes, numbers)
        if surface.layout == "files":
            out += _dangling_links(record, surface, repo)
    return out


def _unmarked(old: Record, new: Record) -> Finding:
    return Finding(
        "superseded",
        ERROR,
        old.where,
        f"{new.id} supersedes {old.id}, but {old.id} is not marked superseded",
        f"set {old.id}'s status to superseded, pointing at {new.id}",
        "Unmarked",
    )


def _no_successor(record: Record, fix: str) -> Finding:
    return Finding(
        "superseded",
        ERROR,
        record.where,
        f"{record.id} is superseded but names no successor",
        fix,
        "NoSuccessor",
    )


def _superseded_targets(record: Record, prefixes: set[str], by_number: dict[int, Record]) -> list[Record]:
    """Every record this one's `supersedes` lines name, in the order they are named."""
    return [
        old
        for match in re.finditer(r"(?i)\bsupersedes\b([^\n]*)", record.text)
        for prefix in prefixes
        for num in re.findall(rf"\b{re.escape(prefix)}-?0*(\d+)\b", match[1])
        if (old := by_number.get(int(num))) is not None
    ]


def _markdown_supersession(records: list[Record]) -> list[Finding]:
    by_number = {r.number: r for r in records}
    prefixes = {r.prefix for r in records if r.prefix}
    out = []
    for record in records:
        out += [
            _unmarked(old, record)
            for old in ([] if "proposed" in record.status else _superseded_targets(record, prefixes, by_number))
            if old is not record and "superseded" not in old.status
        ]
        if "superseded" in record.status and not any(n in by_number for _, n in mentions(record, prefixes)):
            out.append(
                _no_successor(
                    record,
                    "name the record that replaced it in the Status or Relates to row",
                )
            )
    return out


def _partial(surface: Surface, record: Record) -> list[Finding]:
    """No partial supersession: it blurs what is currently true."""
    if not record.partial:
        return []
    return [
        Finding(
            "superseded",
            ERROR,
            record.where,
            f"{record.id} is partially superseded, so what is currently true is unclear",
            "restate the surviving parts in the successor, supersede the whole record, "
            f"and move it to {surface.superseded_place}",
            "Partial",
        )
    ]


def _misplaced(surface: Surface, record: Record) -> list[Finding]:
    """A surface keeps only current records, and its superseded location only superseded ones."""
    place = surface.superseded_place
    keeping = "id" if surface.layout == "log" else "file name"
    if record.superseded and not record.retired:
        return [
            Finding(
                "superseded",
                ERROR,
                record.where,
                f"{record.id} is superseded but sits outside {place}",
                f"move it to {place}, keeping its {keeping}",
                "Misplaced",
            )
        ]
    if record.retired and not record.superseded:
        return [
            Finding(
                "superseded",
                ERROR,
                record.where,
                f"{record.id} sits in {place} but is not marked superseded",
                "mark it superseded, naming its successor, or move it back to the surface if it is current",
                "Stray",
            )
        ]
    return []


def check_supersession(surface: Surface, records: list[Record]) -> list[Finding]:
    out = _markdown_supersession(records)
    for record in records:
        out += _partial(surface, record) + _misplaced(surface, record)
    return out


def schema_version(text: str) -> int:
    """The declared `schemaVersion`, or 0 when the text declares none."""
    match = SCHEMA_LINE.search(text)
    return int(match[1]) if match else 0


def check_schema_version(surface: Surface, records: list[Record], repo: Path) -> list[Finding]:
    """A surface template keeps up with the skill's schema, and each current record keeps up with its template."""
    template = repo / surface.path / "TEMPLATE.md"
    if surface.layout != "files" or not template.is_file():
        return []
    where = str(surface.path / "TEMPLATE.md")
    upgrade = "run /adr migrate schema, applying resources/SCHEMA_TEMPLATE_CHANGELOG.md"
    have = schema_version(template.read_text(encoding="utf-8"))
    out = []
    if have < SCHEMA_VERSION:
        out.append(
            Finding(
                "schema",
                WARNING,
                where,
                f"TEMPLATE.md declares schemaVersion {have}, but the skill's template is at {SCHEMA_VERSION}",
                f"{upgrade} from v{have} to v{SCHEMA_VERSION}",
                "TemplateStale",
            )
        )
    for record in records:
        found = schema_version(record.text)
        if not record.retired and found < have:
            out.append(
                Finding(
                    "schema",
                    WARNING,
                    record.where,
                    f"{record.id} declares schemaVersion {found}, but its TEMPLATE.md is at {have}",
                    f"{upgrade} from v{found} to v{have}",
                    "RecordStale",
                )
            )
    return out


def check_names(surface: Surface, records: list[Record]) -> list[Finding]:
    """A record file is named NNN-{3-6-word-kebab-case-slug}, so its explicit name reads as {prefix}-{NNN}-{slug}."""
    if surface.layout == "log":
        return []
    return [
        Finding(
            "name",
            WARNING,
            record.where,
            f"{Path(record.where).name}'s slug is not 3 to 6 kebab-case words",
            "name the file {NNN}-{slug} so its explicit name reads {prefix}-{NNN}-{slug}: "
            "the local digit count and a 3 to 6 word "
            "kebab-case slug; rename an accepted record only with the Maintainer's approval",
            "Slug",
        )
        for record in records
        if not SLUG_FILE.match(Path(record.where).name)
    ]


def check_wiring(repo: Path, root: Surface) -> list[Finding]:
    texts = {name: (repo / name).read_text(encoding="utf-8") for name in AGENT_FILES if (repo / name).is_file()}
    if not texts:
        return [
            Finding(
                "wiring",
                ERROR,
                ".",
                "no agent file (AGENTS.md or CLAUDE.md) at the repo root",
                "create AGENTS.md, with CLAUDE.md as the single line @AGENTS.md",
                "NoAgentFile",
            )
        ]
    combined = "\n".join(texts.values())
    target = root.path.as_posix()
    out = []
    if target not in combined:
        out.append(
            Finding(
                "wiring",
                ERROR,
                " + ".join(texts),
                f"the agent file never links {target}",
                f"link {target} from AGENTS.md",
                "Unlinked",
            )
        )
    if not CHECK_BEFORE_ASK.search(combined):
        out.append(
            Finding(
                "wiring",
                ERROR,
                " + ".join(texts),
                "no line tells the agent to check the decisions before asking",
                "add a check-before-you-ask line beside the link",
                "NoCheckFirst",
            )
        )
    return out


def index_file(repo: Path, surface: Surface) -> Path | None:
    if surface.layout == "log":
        return repo / surface.path
    for name in ("index.md", "README.md"):
        if (repo / surface.path / name).is_file():
            return repo / surface.path / name
    return None


def _scoped_coverage(repo: Path, root: Surface, scoped: list[Surface]) -> list[Finding]:
    """The root index must link every scoped log."""
    index = index_file(repo, root)
    text = index.read_text(encoding="utf-8") if index else ""
    base = index.parent if index else repo / root.path
    where = str(index.relative_to(repo)) if index else str(root.path)
    out = []
    for surface in scoped:
        rel = (repo / surface.path).relative_to(base, walk_up=True).as_posix()
        if rel not in text and surface.path.as_posix() not in text:
            out.append(
                Finding(
                    "index",
                    ERROR,
                    where,
                    f"the root index does not cover the scoped log {surface.path}",
                    f"link {surface.path} from the root index",
                    "ScopedLog",
                )
            )
    return out


def _listing(repo: Path, surface: Surface, records: list[Record]) -> list[Finding]:
    """A file-per-decision index must list every record file."""
    index = index_file(repo, surface)
    if surface.layout != "files" or index is None:
        return []
    text = index.read_text(encoding="utf-8")
    return [
        Finding(
            "index",
            ERROR,
            str(index.relative_to(repo)),
            f"the index does not list {name}",
            f"add {name} to the index",
            "Record",
        )
        for name in (Path(record.where).name for record in records if not record.retired)
        if name not in text
    ]


def check_index(repo: Path, surfaces: list[Surface], records: dict[Surface, list[Record]]) -> list[Finding]:
    root, scoped = surfaces[0], surfaces[1:]
    out = _scoped_coverage(repo, root, scoped) if scoped else []
    for surface in surfaces:
        out += _listing(repo, surface, records[surface])
    return out


# ── Validate ─────────────────────────────────────────────────────────────


def validate(repo: Path, given: list[str] | None = None) -> dict[str, Any]:
    """Every finding for the repo's ADR surfaces, errors first."""
    surfaces = surfaces_from(repo, given) if given else discover(repo)
    if not surfaces:
        finding = Finding("presence", ERROR, ".", "no ADR surface found", "create one with /adr setup", "Missing")
        return {"surfaces": [], "records": 0, "findings": [finding.to_dict()]}
    findings: list[Finding] = []
    records: dict[Surface, list[Record]] = {}
    for surface in surfaces:
        recs = parse(surface, read_current(repo, surface))
        records[surface] = recs
        findings += check_structure(recs)
        findings += check_accepted(recs)
        findings += check_ids(surface, recs)
        findings += check_immutable(surface, recs, repo)
        findings += check_relations(surface, recs, repo)
        findings += check_supersession(surface, recs)
        findings += check_names(surface, recs)
        findings += check_schema_version(surface, recs, repo)
    findings += check_wiring(repo, surfaces[0])
    findings += check_index(repo, surfaces, records)
    findings.sort(key=lambda f: f.severity != ERROR)
    return {
        "surfaces": [{"path": s.path.as_posix(), "layout": s.layout} for s in surfaces],
        "records": sum(len(r) for r in records.values()),
        "findings": [f.to_dict() for f in findings],
    }


def select(result: dict[str, Any], severity: str | None = None, fields: list[str] | None = None) -> dict[str, Any]:
    """The result with only the findings of one severity, and only the named fields of each."""
    findings = [f for f in result["findings"] if severity is None or f["severity"] == severity]
    errors = sum(f["severity"] == ERROR for f in findings)
    if fields:
        findings = [{name: f[name] for name in fields} for f in findings]
    return {**result, "errors": errors, "findings": findings}


def report(result: dict[str, Any], fields: list[str] | None = None) -> str:
    """The findings as a markdown table, in the shape of a shelving plan."""
    findings = result["findings"]
    columns = fields or list(DEFAULT_COLUMNS)
    errors = result["errors"] if "errors" in result else sum(f["severity"] == ERROR for f in findings)
    counts = f"{errors} errors · {len(findings) - errors} warnings"
    lines = [
        f"## ADR Validate: {result['records']} records in {len(result['surfaces'])} surfaces · {counts}",
        "",
    ]
    lines += [f"- `{s['path']}`: {s['layout']}" for s in result["surfaces"]]
    if not findings:
        return "\n".join([*lines, "", "Compliant: no findings."])
    lines += [
        "",
        "| # | " + " | ".join(name.title() for name in columns) + " |",
        "|---|" + "---|" * len(columns),
    ]
    for i, f in enumerate(findings, 1):
        cells = [f"`{f[name]}`" if name in ("code", "where") else str(f[name]) for name in columns]
        lines.append(f"| {i} | " + " | ".join(cells) + " |")
    return "\n".join(lines)


# ── CLI ──────────────────────────────────────────────────────────────────


def main(args: argparse.Namespace) -> int:
    # The report is the product, so it goes to stdout where a CI log or a pipe expects it.
    logging.basicConfig(
        level=logging.DEBUG if args.verbose else logging.INFO,
        format="%(message)s",
        stream=sys.stdout,
        force=True,
    )
    try:
        result = validate(args.repo.resolve(), args.surface)
    except ValueError as exc:
        log.error("error: %s", exc)
        return 2
    fields = args.fields.split(",") if args.fields else None
    unknown = sorted(set(fields or []) - set(FIELDS))
    if unknown:
        log.error("error: unknown field %s; choose from %s", ", ".join(unknown), ", ".join(FIELDS))
        return 2
    shown = select(result, args.severity, fields)
    log.info(
        "%s",
        json.dumps(shown, indent=2, ensure_ascii=False) if args.json else report(shown, fields),
    )
    return 1 if any(f["severity"] == ERROR for f in result["findings"]) else 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("repo", type=Path, nargs="?", default=Path("."), help="repo root (default: .)")
    parser.add_argument(
        "--surface",
        action="append",
        help="an ADR surface relative to the repo, root log first; repeat for scoped logs (default: discover)",
    )
    parser.add_argument("--severity", choices=(ERROR, WARNING), help="show only findings of this severity")
    parser.add_argument("--fields", help=f"comma-separated fields to show for each finding: {', '.join(FIELDS)}")
    parser.add_argument("--json", action="store_true", help="emit the findings as JSON")
    parser.add_argument("-v", "--verbose", action="store_true")
    return parser


if __name__ == "__main__":  # pragma: no cover
    sys.exit(main(build_parser().parse_args()))
