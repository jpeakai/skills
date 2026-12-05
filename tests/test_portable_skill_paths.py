"""Canonical skills locate themselves through `{SKILLS_ROOT}`, never a harness folder.

ADR-0009: Claude, Codex and Kiro install the same skill in different places, so
maintained skill text names an installed skill as `{SKILLS_ROOT}/<skill>/...` and
never as `.claude/skills/`, `.codex/skills/`, `.kiro/skills/` or `.agents/skills/`.
A harness directory that is not a skill installation, such as `.claude/settings.json`,
is out of scope and passes.

    uv run pytest tests/test_portable_skill_paths.py
"""

from __future__ import annotations

import re
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parent.parent
SKILLS = REPO / "skills"

HARNESS_SKILL_PATH = re.compile(r"\.(?:claude|codex|kiro|agents)/skills/")
SKIPPED_DIRS = {"vendor", "node_modules", "evals", "__pycache__", ".venv"}
TEXT_SUFFIXES = {".md", ".py", ".ts", ".js", ".sh", ".yml", ".yaml", ".json", ".toml", ".txt", ""}

# Files whose harness skill paths are deliberate, each with the reason.
ALLOWED = {
    # Design profile lookup tiers search `<root>/.{codex,claude}/skills/<skill>/resources/profile/`
    # (design-profiles DT-001); the fixtures name those tiers, not this skill's installation.
    "skills/design-profiles/scripts/profile_resolver.test.ts",
}


def skill_files() -> list[Path]:
    return sorted(
        path
        for path in SKILLS.rglob("*")
        if path.is_file()
        and path.suffix in TEXT_SUFFIXES
        and not SKIPPED_DIRS.intersection(path.relative_to(SKILLS).parts)
    )


def test_no_harness_specific_skill_locations() -> None:
    offenders = [
        f"{path.relative_to(REPO)}:{number}: {line.strip()}"
        for path in skill_files()
        if str(path.relative_to(REPO)) not in ALLOWED
        for number, line in enumerate(path.read_text(errors="replace").splitlines(), start=1)
        if HARNESS_SKILL_PATH.search(line)
    ]
    assert not offenders, "use {SKILLS_ROOT}/<skill>/... (ADR-0009):\n" + "\n".join(offenders)


def test_allowlist_entries_still_exist() -> None:
    assert all((REPO / rel).is_file() for rel in ALLOWED)


SKILL_DIRS = sorted(path.parent for path in SKILLS.glob("*/SKILL.md"))


@pytest.mark.parametrize("skill", SKILL_DIRS, ids=lambda path: path.name)
def test_skills_root_users_define_its_resolution(skill: Path) -> None:
    """A skill whose shipped text uses the placeholder tells the agent how to resolve and verify it.

    Maintainer `AGENTS.md` files may name the installed copy without shipping commands.
    """
    users = [
        path for path in skill_files()
        if path.is_relative_to(skill)
        and path.name != "AGENTS.md"
        and "{SKILLS_ROOT}" in path.read_text(errors="replace")
    ]
    if not users:
        pytest.skip("skill does not use {SKILLS_ROOT}")
    assert f"{{SKILLS_ROOT}}/{skill.name}/SKILL.md" in (skill / "SKILL.md").read_text(), (
        f"{skill.name}/SKILL.md must say how to resolve and verify {{SKILLS_ROOT}}"
    )
