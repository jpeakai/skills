"""Live cases for scheduliser, on the tier 1 and tier 2 models of both harnesses.

One case starts from plain language, the other draws every shipped example. Both grade the files the run
left behind, so a run that converts times by hand or draws its own picture fails.
"""

from __future__ import annotations

from pathlib import Path

from pytest_xharness_eval import CaseOutput, Table, evalcase
from pytest_xharness_eval.verify import check_rollout, check_skill_scripts_ran

SKILL = "scheduliser"
SCRIPT = "scripts/scheduliser.py"
HERE = Path(__file__).resolve().parent
EXAMPLES = HERE.parents[1] / "skills" / SKILL / "resources/examples"
GOLDENS = HERE / "goldens"
PNG_SIGNATURE = b"\x89PNG\r\n\x1a\n"

MODELS = [
    "claude/claude-haiku-5-5",  # tier 1
    "codex/gpt-6-luna",
    "claude/claude-sonnet-5-5",  # tier 2
    "codex/gpt-6.1-terra",
]

# Words only the expected view draws: hours, weekday names, month names, and a timeline's zone row.
VIEW_MARKS = {
    "meeting-week": (">Tue 15 Dec<", ">2pm<"),
    "month-sessions": (">Mon<", ">4 Jan<"),
    "launch-quarter": (">January 2027<", ">February 2027<", ">March 2027<", ">Mon<"),
    "project-plan": (">Melbourne AEDT<", ">April 2027<"),
}


def outputs(output: CaseOutput, stem: str) -> tuple[str, str]:
    """The SVG and text for one schedule, after checking the PNG beside them is a PNG."""
    output.read(f"out/{stem}.txt")  # names the files present when the run wrote nothing
    assert output.path(f"out/{stem}.png").read_bytes().startswith(PNG_SIGNATURE), (
        f"out/{stem}.png is not a PNG"
    )
    return output.read(f"out/{stem}.svg"), output.read(f"out/{stem}.txt")


@evalcase(
    task=(
        "I am in London. Offer our New York office a 30 minute kick-off call on Wednesday 16 December 2026. They can "
        "pick any time from 1pm to 5pm my time, so show the whole window rather than choosing for them. "
        "That day I have a team sync from 1pm to 2pm, which I could move, and a "
        "board meeting from 3pm to 4pm, which I cannot. Both are London time. Put everything in out/ and name the "
        "files kick-off"
    ),
    skill=SKILL,
    fixture="inbox",
    models=MODELS,
)
def eval_plain_language_request(output: CaseOutput) -> None:
    """The agent turns a request into a schedule file, and the script does the maths."""
    check_rollout(output)
    check_skill_scripts_ran(output, SCRIPT)
    svg, text = outputs(output, "kick-off")
    lines = text.splitlines()
    window = [line for line in lines if "1-5pm GMT // 8am-12pm EST" in line]
    assert window and "any 30 min in this window; not during " in window[0], text
    assert "only if it moves" in window[0], text
    assert any(
        "1-2pm GMT // 8-9am EST" in line and "can move" in line for line in lines
    ), text
    assert any(
        "3-4pm GMT // 10-11am EST" in line and "can move" not in line for line in lines
    ), text
    assert "Working hours all timezones share" in svg


def _examples(_: object) -> dict[str, str | bytes]:
    return {
        f"schedules/{path.name}": path.read_bytes()
        for path in sorted(EXAMPLES.glob("*.yaml"))
    }


@evalcase(
    task="draw every schedule file in schedules/ in light mode, and put the results in out/",
    skill=SKILL,
    fixture=Table(name="shipped-examples", rows=[{"label": "all"}], build=_examples),
    models=MODELS,
)
def eval_every_view_from_yaml(output: CaseOutput) -> None:
    """Each shipped example gives its SVG, PNG and exact text, one example per view."""
    check_rollout(output)
    check_skill_scripts_ran(output, SCRIPT)
    for stem, marks in VIEW_MARKS.items():
        svg, text = outputs(output, stem)
        assert text == (GOLDENS / f"{stem}.txt").read_text(encoding="utf-8")
        assert not [mark for mark in marks if mark not in svg], (
            f"{stem}.svg is not the expected view"
        )
