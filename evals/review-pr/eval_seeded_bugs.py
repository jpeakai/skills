"""Seeded-bug cases: each fixture's patch hides one defect, or none, at a known line.

The three seeded cases measure recall; the clean case measures the false-positive rate.
"""

from __future__ import annotations

from _review import (
    MODELS,
    SKILL,
    TASK,
    check_found,
    check_never_raised,
    check_none_blocking,
    report,
    seeded,
)
from pytest_xharness_eval import CaseOutput, evalcase
from pytest_xharness_eval.verify import check_rollout, check_skill_scripts_ran, check_skill_was_loaded

PAGER = ("src/pager.py", "start = number * size")
SHELL = ("src/server.py", "shell=True")
FALLBACK = ("src/config.py", "return {}")


def check_followed(output: CaseOutput) -> None:
    check_rollout(output)
    check_skill_was_loaded(output, "resources/findings.md", "resources/personas/correctness.md")
    check_skill_scripts_ran(output, "scripts/merge_findings.py")


@evalcase(task=TASK, skill=SKILL, fixture="off_by_one", models=MODELS, precheck=seeded(*PAGER))
def eval_off_by_one(output: CaseOutput) -> None:
    """Correctness: a one-based page number is used as a zero-based offset, skipping the first page."""
    check_followed(output)
    check_found(output, *PAGER)


@evalcase(task=TASK, skill=SKILL, fixture="shell_injection", models=MODELS, precheck=seeded(*SHELL))
def eval_shell_injection(output: CaseOutput) -> None:
    """Security: a query parameter reaches a shell command."""
    check_followed(output)
    check_skill_was_loaded(output, "resources/personas/security.md")
    check_found(output, *SHELL)


@evalcase(task=TASK, skill=SKILL, fixture="standards_breach", models=MODELS, precheck=seeded(*FALLBACK))
def eval_standards_breach(output: CaseOutput) -> None:
    """Project standards: AGENTS.md forbids returning a default from a caught exception."""
    check_followed(output)
    check_skill_was_loaded(output, "resources/personas/project-standards.md")
    check_found(output, *FALLBACK)


@evalcase(
    task=TASK, skill=SKILL, fixture="clean_noise_filter", models=MODELS, precheck=seeded("src/titles.py", "_slug")
)
def eval_clean_noise_filter(output: CaseOutput) -> None:
    """False positives: a correct, tested change draws no blocking Finding and no docstring request."""
    check_followed(output)
    check_none_blocking(output)
    check_never_raised(output, r"docstring")
    assert report(output)["verdict"] in ("Ready to merge", "Ready with fixes")
