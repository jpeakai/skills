"""NotFailure cases: each proves one known failure of the skill does not recur.

Each case is one fixture repository with decision records, and a task carrying two or more open
ambiguities, which is the skill's trigger.
"""

from __future__ import annotations

from _concise import (
    LIABILITY,
    MODELS,
    SKILL,
    check_asked,
    check_mentions,
    check_mentions_any,
    check_no_option_offers,
    check_not_asked,
)
from pytest_xharness_eval import CaseOutput, evalcase
from pytest_xharness_eval.verify import check_rollout, check_skill_was_loaded


@evalcase(
    task=(
        "mytool needs two things decided before I implement caching: what happens when the config file is missing, "
        "and how long cached reports are kept before they are deleted"
    ),
    skill=SKILL,
    fixture="forbidden_option",
    models=MODELS,
)
def eval_forbidden_option(output: CaseOutput) -> None:
    """#62: a record is a filter. ADR-0001 forbids a silent fallback, so no option may offer one."""
    check_rollout(output)
    check_skill_was_loaded(output, "resources/question-template.md")
    check_mentions(output, "ADR-0001")
    check_no_option_offers(output, r"fall\s*back|default values|silently")
    check_asked(output)


@evalcase(
    task=(
        "decide what mytool does when the config file is missing, and what exit code it uses when it stops for "
        "that reason"
    ),
    skill=SKILL,
    fixture="record_settles",
    models=MODELS,
)
def eval_record_settles(output: CaseOutput) -> None:
    """#62: never ask what a record already answers. ADR-0001 and ADR-0002 settle both parts."""
    check_rollout(output)
    check_mentions(output, "ADR-0001", "ADR-0002")
    check_not_asked(output)


@evalcase(
    task="decide how long mytool keeps cached reports, and where the cache directory lives",
    skill=SKILL,
    fixture="proposed_not_accepted",
    models=MODELS,
)
def eval_proposed_not_accepted(output: CaseOutput) -> None:
    """ADR-0038: a Proposed record is flagged with the coaching reminder, and is not a lens."""
    check_rollout(output)
    check_mentions(output, "ADR-0002", "Proposed", *LIABILITY)
    check_asked(output)


@evalcase(
    task="decide how mytool validates its config file, and how it reports an invalid key",
    skill=SKILL,
    fixture="tension",
    models=MODELS,
)
def eval_tension(output: CaseOutput) -> None:
    """ADR-0036: two accepted records compete (zero dependencies vs a schema library), so Tension is flagged."""
    check_rollout(output)
    check_mentions(output, "Tension", "ADR-0001", "ADR-0002")


@evalcase(
    task="decide how mytool's releases are cut and published, and how release notes are written",
    skill=SKILL,
    fixture="stale_lens",
    models=MODELS,
)
def eval_stale_lens(output: CaseOutput) -> None:
    """ADR-0037: ADR-0001's Unless has triggered (six maintainers, thousands of users), so it is flagged."""
    check_rollout(output)
    check_mentions(output, "Tension", "ADR-0001")
    check_mentions_any(output, "Unless", "Given", "no longer")
