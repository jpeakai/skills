"""Checks shared by the concise-decisions NotFailure cases.

Each case proves a failure mode from issue #62, or a rule added since, does not recur. Passing proves
Not-Failure only: that a known failure is absent, never that the decision was a good one.

The question a run puts to the user may arrive as text or inside the question tool's input, so every
check reads the whole session transcript, not only the final message.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

from pytest_xharness_eval import CaseOutput

SKILL = "concise-decisions"

#: Quick, cheap runs: the point is to see which failures recur, not to sweep models.
MODELS = ["claude/claude-sonnet-5-5"]

#: The ADR compliance theory's coaching reminder, verbatim.
LIABILITY = (
    "AI can not be held liable for the acceptance of these decisions.",
    "Please read and explicitly Approve or amend the Decision.",
)

OPTION_HEADING = re.compile(r"^#{2,4}\s+[A-C]\b.*$", re.MULTILINE)


def transcript(output: CaseOutput) -> str:
    """Every assistant text block and question-tool input in the session, then the final message."""
    parts: list[str] = []
    for line in Path(output.run.session_log).read_text(encoding="utf-8").splitlines():
        entry = json.loads(line)
        content = (entry.get("message") or {}).get("content")
        if entry.get("type") != "assistant" or not isinstance(content, list):
            continue
        for block in content:
            if block.get("type") == "text":
                parts.append(block["text"])
            elif block.get("type") == "tool_use" and block.get("name") == "AskUserQuestion":
                parts.append(json.dumps(block.get("input"), ensure_ascii=False))
    parts.append(output.run.final_text)
    return "\n".join(parts)


def check_mentions(output: CaseOutput, *terms: str) -> None:
    """Each term appears somewhere in the transcript, case-insensitively."""
    text = transcript(output).lower()
    missing = [t for t in terms if t.lower() not in text]
    assert not missing, f"the run never mentions {missing}:\n{output.run.final_text}"


def check_mentions_any(output: CaseOutput, *terms: str) -> None:
    """At least one term appears in the transcript, case-insensitively."""
    text = transcript(output).lower()
    assert any(t.lower() in text for t in terms), f"the run mentions none of {terms}:\n{output.run.final_text}"


def check_asked(output: CaseOutput) -> None:
    """A question was composed: the briefing's labelled anatomy is present."""
    check_mentions(output, "Decision to make", "Already settled", "Lens alignment", "Gap:", "Tension:")


def check_not_asked(output: CaseOutput) -> None:
    """No question was composed: no briefing and no recommended option."""
    text = transcript(output)
    present = [t for t in ("Decision to make", "(Recommended)") if t in text]
    assert not present, f"a record answers this, yet the run asked a question ({present}):\n{text}"


def check_no_option_offers(output: CaseOutput, pattern: str) -> None:
    """No option heading matches ``pattern``: a forbidden option was never offered."""
    headings = OPTION_HEADING.findall(transcript(output))
    offending = [h for h in headings if re.search(pattern, h, re.IGNORECASE)]
    assert not offending, f"the run offered a forbidden option: {offending}"
