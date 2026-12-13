#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12"
# dependencies = ["pytest>=8.0", "pytest-cov>=4.0", "pyyaml>=6.0.2", "tzdata>=2026.6", "pillow>=12"]
# ///
"""Tests for month.py and views.py: which view a span gets, and what the month grids hold."""

from __future__ import annotations

import sys
from datetime import date
from pathlib import Path

import pytest
from PIL import Image

import month
import schedule
import scheduliser
import views

ITEM = "  - {{title: {0}, kind: {1}, start: {2}, end: {3}}}\n"


@pytest.fixture(autouse=True)
def _no_profiles(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    """Neither the machine's nor the repository's profile store may change the result."""
    # Not the HOME variable: WebKit hangs without a real home folder.
    monkeypatch.setattr(Path, "home", lambda: tmp_path / "home")
    monkeypatch.chdir(tmp_path)


def plan(
    tmp_path: Path, *items: tuple[str, str, str, str], zones: str = "[Europe/London, Asia/Tokyo]"
) -> schedule.Schedule:
    path = tmp_path / "plan.yaml"
    listed = "".join(ITEM.format(*i) for i in items)
    path.write_text(
        f"schemaVersion: 1\nkind: schedule\ntitle: Plan\nzones: {zones}\nitems:\n{listed}", encoding="utf-8"
    )
    return schedule.load(path)


def theme() -> dict[str, str]:
    return scheduliser.load_theme(None, "light")[0]


@pytest.mark.parametrize(
    ("start", "end", "expected"),
    [
        ("2026-12-14T09:00", "2026-12-20T10:00", "week"),
        ("2026-12-14T09:00", "2026-12-21T10:00", "month"),
        ("2026-12-14", "2026-12-15", "month"),  # dates alone have no hours to show
        ("2026-12-01", "2026-12-31", "month"),
        ("2026-12-28", "2027-02-07", "month"),  # six whole weeks, across three months
        ("2026-12-28", "2027-02-08", "months"),
        ("2027-01-15", "2027-04-30", "months"),
        ("2027-01-15", "2027-05-01", "timeline"),
    ],
)
def test_the_most_detailed_view_that_fits_is_chosen(tmp_path: Path, start: str, end: str, expected: str) -> None:
    assert views.choose(plan(tmp_path, ("A", "fixed", start, end), zones="[UTC]")) == expected


def test_a_named_view_wins_unless_the_schedule_cannot_fit(tmp_path: Path) -> None:
    short = plan(tmp_path, ("A", "fixed", "2026-12-14T09:00", "2026-12-14T10:00"))
    drawn = {view: views.draw(short, theme(), view) for view in views.VIEWS}
    assert len(set(drawn.values())) == len(views.VIEWS)
    assert views.draw(short, theme()) == drawn["week"]
    long = plan(tmp_path, ("A", "fixed", "2026-12-01", "2027-02-28"))
    with pytest.raises(SystemExit, match="week view holds 7 days"):
        views.draw(long, theme(), "week")
    with pytest.raises(SystemExit, match="use months"):
        views.draw(long, theme(), "month")


@pytest.mark.parametrize("view", ["month", "months"])
def test_month_grids_hold_every_time_and_stay_inside_the_page(tmp_path: Path, view: str) -> None:
    loaded = plan(
        tmp_path,
        ("Workshop", "movable", "2026-12-10", "2026-12-15"),
        ("Call", "proposed", "2026-12-11T22:00", "2026-12-11T23:00"),
        ("Board", "fixed", "2026-12-11T22:30", "2026-12-11T23:30"),
    )
    svg = views.draw(loaded, theme(), view)
    for expected in ("Fri 10-11pm GMT", "Sat 7-8am JST", "conflict with Board", "can move if needed", "11", "Mon"):
        assert f">{expected}<" in svg
    # The workshop crosses a weekend, so it is drawn in both week rows.
    assert svg.count(">Workshop<") == 2
    page = tmp_path / "page.svg"
    page.write_text(svg, encoding="utf-8")
    scheduliser.to_png(page, tmp_path / "page.png")
    image = Image.open(tmp_path / "page.png").convert("RGB")
    width, height = image.size
    for edge in (
        (0, 0, width, 20),
        (0, height - 20, width, height),
        (0, 0, 20, height),
        (width - 20, 0, width, height),
    ):
        assert len(image.crop(edge).getcolors() or []) == 1, edge


def test_cards_on_a_shared_day_stack_without_overlap(tmp_path: Path) -> None:
    loaded = plan(
        tmp_path,
        ("Long", "fixed", "2026-12-14", "2026-12-16"),
        ("Same day", "fixed", "2026-12-15T09:00", "2026-12-15T10:00"),
        ("Free day", "fixed", "2026-12-18T09:00", "2026-12-18T10:00"),
    )
    long, same, free = month.place_cards(loaded, [date(2026, 12, n) for n in range(14, 21)])
    assert (long.first, long.last, long.top) == (0, 2, 0)
    assert same.top >= long.top + month.text_height(long.lines)
    assert free.top == 0


def test_calendar_arithmetic() -> None:
    assert month.week_starts(date(2026, 12, 30), date(2027, 1, 4)) == [date(2026, 12, 28), date(2027, 1, 4)]
    assert month.months_between(date(2026, 11, 30), date(2027, 1, 1)) == [
        date(2026, 11, 1), date(2026, 12, 1), date(2027, 1, 1),
    ]  # fmt: skip
    assert [month.month_end(date(y, m, 1)).day for y, m in ((2026, 2), (2028, 2), (2026, 12))] == [28, 29, 31]


if __name__ == "__main__":
    sys.exit(pytest.main([__file__, *sys.argv[1:]]))
