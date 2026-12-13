#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12"
# dependencies = ["pytest>=8.0", "pytest-cov>=4.0", "pyyaml>=6.0.2", "tzdata>=2026.6"]
# ///
"""Tests for schedule.py: real files in tmp_path, with conversions checked against published clock changes."""

from __future__ import annotations

import sys
from datetime import date, timedelta
from pathlib import Path

import pytest

import schedule

LONDON_NY = ["Europe/London", "America/New_York"]


def load(tmp_path: Path, items: str, zones: list[str] | None = None) -> schedule.Schedule:
    path = tmp_path / "plan.yaml"
    listed = "\n".join(f"  - {z}" for z in zones or LONDON_NY)
    path.write_text(
        f"schemaVersion: 1\nkind: schedule\ntitle: Plan\nzones:\n{listed}\nitems:\n{items}", encoding="utf-8"
    )
    return schedule.load(path)


def entry(kind: str, start: str, end: str = "", title: str = "Call", **more: str) -> str:
    fields = {"title": title, "kind": kind, "start": start, **({"end": end} if end else {}), **more}
    return "  - {" + ", ".join(f'{k}: "{v}"' for k, v in fields.items()) + "}\n"


def lines(plan: schedule.Schedule) -> list[str]:
    return [line for line in schedule.as_text(plan).splitlines() if line.startswith("- ")]


@pytest.mark.parametrize(
    ("start", "end", "zones", "expected"),
    [
        ("2026-12-15T14:00", "2026-12-15T15:30", LONDON_NY, "Tuesday 2-3:30pm GMT // 9-10:30am EST"),
        # Between the UK change (25 October 2026) and the US change (1 November 2026) the gap is four hours.
        ("2026-10-27T14:00", "2026-10-27T15:00", LONDON_NY, "Tuesday 2-3pm GMT // 10-11am EDT"),
        ("2026-07-14T14:00", "2026-07-14T15:00", LONDON_NY, "Tuesday 2-3pm BST // 9-10am EDT"),
        (
            "2026-12-17T09:00", "2026-12-17T10:00", ["Asia/Tokyo", "America/New_York"],
            "Thursday 9-10am JST // Wednesday 7-8pm EST",
        ),
        ("2026-12-15T10:00", "2026-12-15T12:00", ["UTC"], "Tuesday 10am-12pm UTC"),
        ("2026-12-15T09:00", "2026-12-16T00:00", ["UTC"], "Tuesday 9am-12am UTC"),
        ("2026-12-15T00:00", "2026-12-15T09:00", ["UTC"], "Tuesday 12-9am UTC"),
        ("2026-12-15T22:00", "2026-12-16T01:00", ["UTC"], "Tuesday 10pm-Wednesday 1am UTC"),
        ("2026-12-15T09:00", "2026-12-15T10:00", ["Asia/Dubai"], "Tuesday 9-10am UTC+4"),
        ("2026-12-15T09:00", "2026-12-15T10:00", ["Asia/Kathmandu"], "Tuesday 9-10am UTC+5:45"),
        ("2026-10-25T00:30", "2026-10-25T03:00", ["Europe/London"], "Sunday 12:30am BST-3am GMT"),
        ("2026-12-15", "", ["UTC"], "Tuesday all day"),
        ("2026-12-15", "2026-12-17", LONDON_NY, "Tuesday to Thursday GMT"),
    ],
)  # fmt: skip
def test_text_line(tmp_path: Path, start: str, end: str, zones: list[str], expected: str) -> None:
    assert lines(load(tmp_path, entry("fixed", start, end), zones)) == [f"- {expected}"]


def test_each_item_keeps_its_own_zone(tmp_path: Path) -> None:
    plan = load(tmp_path, entry("fixed", "2026-12-15T09:00", "2026-12-15T10:00", zone="Asia/Tokyo"))
    assert lines(plan) == ["- Tuesday 12-1am GMT // Monday 7-8pm EST"]


def test_text_groups_confirmed_before_options_and_dates_long_spans(tmp_path: Path) -> None:
    items = (
        entry("proposed", "2026-12-15T09:00", "2026-12-15T10:00")
        + entry("milestone", "2026-12-18", title="Draft")
        + entry("fixed", "2027-01-05T09:00", "2027-01-05T10:00", "Review")
        + entry("movable", "2026-12-16T09:00", "2026-12-16T10:00", "Sync")
    )
    assert schedule.as_text(load(tmp_path, items, ["UTC"])) == (
        "Plan (Tue 15 December 2026 to Tue 5 January 2027)\n\n"
        "Confirmed times:\n"
        "- Wednesday 16 Dec 2026 9-10am UTC: Sync (can move if needed)\n"
        "- Tuesday 5 Jan 2027 9-10am UTC: Review\n\n"
        "Milestones: Draft\n- Friday 18 Dec 2026\n\n"
        "Options: Call\n- Tuesday 15 Dec 2026 9-10am UTC\n"
    )


def judged(tmp_path: Path, proposal: str, *others: str) -> schedule.Item:
    plan = load(tmp_path, proposal + "".join(others), ["UTC"])
    return next(i for i in plan.items if i.kind == "proposed")


def test_verdicts(tmp_path: Path) -> None:
    call = entry("proposed", "2026-12-15T10:00", "2026-12-15T11:00")
    half_past = ("2026-12-15T10:30", "2026-12-15T11:30")
    fixed, movable = entry("fixed", *half_past, "Board"), entry("movable", *half_past, "Sync")
    assert judged(tmp_path, call).verdict == ""
    conflict = judged(tmp_path, call, fixed, movable)
    assert (conflict.verdict, conflict.notes) == ("conflict", ["conflict with Board"])
    contention = judged(tmp_path, call, movable)
    assert (contention.verdict, contention.notes) == ("contention", ["contention: Sync would have to move"])
    neighbour = judged(tmp_path, call, entry("fixed", "2026-12-15T11:00", "2026-12-15T12:00", "Board"))
    assert (neighbour.verdict, neighbour.notes) == ("", ["back-to-back with Board"])


def test_a_window_finds_the_place_that_disturbs_least(tmp_path: Path) -> None:
    window = entry("proposed", "2026-12-15T13:00", "2026-12-15T17:00", duration="30m")
    fixed = entry("fixed", "2026-12-15T13:00", "2026-12-15T15:00", "Board")
    item = judged(tmp_path, window, fixed, entry("movable", "2026-12-15T15:30", "2026-12-15T17:00", "Sync"))
    assert item.slot and item.verdict == ""
    # 3pm to 3:30pm is the only free half hour, and it has no buffer on either side.
    assert (item.slot[0].hour, item.slot[1].minute) == (15, 30)
    assert item.notes[-1] == "back-to-back with Board, Sync"
    roomy = judged(tmp_path, window, fixed)
    assert roomy.slot and (roomy.slot[0].hour, roomy.slot[0].minute, roomy.notes) == (15, 15, ["not during Board"])
    full = judged(tmp_path, window, entry("fixed", "2026-12-15T12:00", "2026-12-15T18:00", "Board"))
    assert (full.verdict, full.slot) == ("conflict", None)


def test_a_window_names_the_commitments_inside_it(tmp_path: Path) -> None:
    window = entry("proposed", "2026-12-15T13:00", "2026-12-15T17:00", duration="30m")
    sync = entry("movable", "2026-12-15T13:00", "2026-12-15T14:00", "Sync")
    board = entry("fixed", "2026-12-15T15:00", "2026-12-15T16:00", "Board")
    option = lines(load(tmp_path, window + sync + board))[-1]
    assert option.endswith("(any 30 min in this window; not during Board; during Sync only if it moves)")


def test_shared_hours_follow_each_zones_clock() -> None:
    zones = [schedule.parse_zone(z) for z in LONDON_NY]
    friday = date(2026, 12, 18)
    spans = schedule.shared_hours(zones, friday, friday + timedelta(days=2))
    assert [(s.hour, e.hour) for s, e in spans if friday <= s.date() <= friday + timedelta(days=2)] == [(14, 17)]
    early = schedule.parse_zone({"zone": "America/New_York", "hours": "07:00-15:00"})
    assert [s.hour for s, _ in schedule.shared_hours([zones[0], early], friday, friday)][-1] == 12


@pytest.mark.parametrize(
    ("items", "zones", "message"),
    [
        (entry("fixed", "2026-12-15"), ["Europe/Nowhere"], "unknown timezone 'Europe/Nowhere'"),
        (entry("fixed", "2026-12-15"), ["EST"], "unknown timezone 'EST'"),
        (entry("fixed", "2026-12-15", zone="Mars/Base"), None, "unknown timezone"),
        (entry("fixed", "2026-12-15"), ["{zone: UTC, hours: all}"], "must look like"),
        (entry("fixed", "2026-12-15"), ["{zone: UTC, hours: '17:00-09:00'}"], "end after they start"),
        (entry("fixed", "2026-12-15"), ["[UTC]"], "must be a mapping"),
        (entry("maybe", "2026-12-15"), None, "kind 'maybe'"),
        (entry("fixed", "2026-12-15", colour="red"), None, "unknown colour"),
        ("  - {title: Call, kind: fixed}\n", None, "missing start"),
        (entry("fixed", "tomorrow", "later"), None, "must look like"),
        (entry("fixed", "2026-02-27", "2026-02-30"), None, "not a date"),
        (entry("fixed", "2026-12-15T10:00"), None, "end must be after start"),
        (entry("fixed", "2026-12-15T10:00", "2026-12-15"), None, "both be dates"),
        (entry("milestone", "2026-12-15", "2026-12-16"), None, "only start"),
        (entry("fixed", "2026-12-15", duration="30m"), None, "duration is for"),
        (entry("proposed", "2026-12-15T10:00", "2026-12-15T11:00", duration="2h"), None, "at least that long"),
        (entry("proposed", "2026-12-15", duration="soon"), None, "must look like 30m"),
        (entry("fixed", "2027-03-28T01:30", "2027-03-28T03:00"), None, "does not exist"),
        (entry("fixed", "2026-10-25T01:30", "2026-10-25T03:00"), None, "happens twice"),
    ],
)
def test_bad_input_fails_with_the_reason(tmp_path: Path, items: str, zones: list[str] | None, message: str) -> None:
    with pytest.raises(SystemExit, match=message):
        load(tmp_path, items, zones)


def test_an_offset_settles_a_repeated_hour(tmp_path: Path) -> None:
    plan = load(tmp_path, entry("fixed", "2026-10-25T01:30+01:00", "2026-10-25T01:30+00:00"))
    assert plan.items[0].end - plan.items[0].start == timedelta(hours=1)


def test_unreadable_files_fail(tmp_path: Path) -> None:
    with pytest.raises(SystemExit, match="cannot read"):
        schedule.load(tmp_path / "missing.yaml")
    empty = tmp_path / "empty.json"
    empty.write_text(
        '{"schemaVersion": 1, "kind": "schedule", "title": "Plan", "zones": ["UTC"], "items": []}', encoding="utf-8"
    )
    with pytest.raises(SystemExit, match="at least one entry"):
        schedule.load(empty)


@pytest.mark.parametrize(
    ("header", "message"),
    [
        ("", "missing kind, schemaVersion"),
        ("kind: schedule\n", "missing schemaVersion"),
        ("schemaVersion: 1\n", "missing kind"),
        # A later format may add fields; the version is the useful thing to name, not the field.
        ("schemaVersion: 2\nkind: schedule\nowner: me\n", "schemaVersion '2' must be 1"),
        ("schemaVersion: 1\nkind: calendar\n", "kind 'calendar' must be schedule"),
    ],
)
def test_a_file_must_declare_the_format_this_script_reads(tmp_path: Path, header: str, message: str) -> None:
    path = tmp_path / "plan.yaml"
    items = entry("fixed", "2026-12-15")
    path.write_text(f"{header}title: Plan\nzones: [UTC]\nitems:\n{items}", encoding="utf-8")
    with pytest.raises(SystemExit, match=message):
        schedule.load(path)


def test_unquoted_times_are_text(tmp_path: Path) -> None:
    """YAML 1.1 reads an unquoted 14:30 as the number 870; hours and dates must survive unquoted."""
    path = tmp_path / "plan.yaml"
    path.write_text(
        "schemaVersion: 1\nkind: schedule\ntitle: Plan\nzones: [{zone: UTC, hours: 10:00-14:30}]\n"
        "items: [{title: Call, kind: fixed, start: 2026-12-15T14:30:00, end: 2026-12-15T15:00:00}]\n",
        encoding="utf-8",
    )
    assert lines(schedule.load(path)) == ["- Tuesday 2:30-3pm UTC"]


if __name__ == "__main__":
    sys.exit(pytest.main([__file__, *sys.argv[1:]]))
