#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12"
# dependencies = ["pyyaml>=6.0.2", "tzdata>=2026.6"]
# ///
"""Choose how a schedule is drawn: the view the user named, else the most detailed one its span fits."""

from __future__ import annotations

from drawing import Canvas, draw_calendar, draw_timeline
from month import draw_month, draw_months, months_between, week_starts
from schedule import WEEK, Schedule, ScheduleError, date_bounds

VIEWS = {"week": draw_calendar, "month": draw_month, "months": draw_months, "timeline": draw_timeline}
MONTH_ROWS = 6  # the most week rows any calendar month needs
MONTHS_MAX = 4  # a quarter can touch four calendar months


def choose(schedule: Schedule) -> str:
    """Week, month, months, then timeline. A week is drawn by the hour, so it needs an entry with a time."""
    first, last = date_bounds(schedule)
    if (last - first).days < WEEK and any(not i.all_day for i in schedule.items):
        return "week"
    if len(week_starts(first, last)) <= MONTH_ROWS:
        return "month"
    return "months" if len(months_between(first, last)) <= MONTHS_MAX else "timeline"


def draw(schedule: Schedule, theme: dict[str, str], view: str | None = None) -> str:
    """The whole SVG, in the named view or the one `choose` picks."""
    first, last = date_bounds(schedule)
    days = (last - first).days + 1
    if view == "week" and days > WEEK:
        raise ScheduleError(f"error: the week view holds {WEEK} days and this schedule covers {days}; use month")
    if view == "month" and len(week_starts(first, last)) > MONTH_ROWS:
        raise ScheduleError(f"error: the month view holds {MONTH_ROWS} weeks and this schedule is longer; use months")
    return VIEWS[view or choose(schedule)](Canvas(theme), schedule)
