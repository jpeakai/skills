#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12"
# dependencies = ["pyyaml>=6.0.2", "tzdata>=2026.6"]
# ///
"""Draw a schedule as month grids: one grid of whole weeks, or one grid per calendar month.

Days are the first timezone's. Each entry is a card across the days it covers, holding its times in
every timezone, and each week row grows to fit its cards.
"""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from datetime import date

from drawing import LINE, PAD, RAIL, Block, Canvas, draw_block, heading, label_lines, legend, text_height
from schedule import DAY, SATURDAY, WEEK, Item, Schedule, date_bounds, item_days

CELL = 178
DAY_HEAD = 24
ROW_MIN = 92.0
GAP = 4


@dataclass(frozen=True)
class Card:
    item: Item
    first: int  # weekday columns, Monday is 0
    last: int
    top: float
    lines: Block


def week_starts(first: date, last: date) -> list[date]:
    monday = first - first.weekday() * DAY
    return [monday + n * WEEK * DAY for n in range((last - monday).days // WEEK + 1)]


def months_between(first: date, last: date) -> list[date]:
    """The first day of every calendar month the span touches."""
    count = (last.year - first.year) * 12 + last.month - first.month + 1
    return [date(first.year + (first.month - 1 + n) // 12, (first.month - 1 + n) % 12 + 1, 1) for n in range(count)]


def month_end(start: date) -> date:
    return (start.replace(day=28) + 4 * DAY).replace(day=1) - DAY


def place_cards(schedule: Schedule, days: list[date]) -> list[Card]:
    """Stack one week's entries, each as high as the days it covers allow. `days` may be part of a week."""
    bottoms = [0.0] * WEEK
    cards = []
    for item in schedule.items:
        start, end = item_days(item, schedule.zones[0])
        covered = [d.weekday() for d in days if start <= d <= end]
        if not covered:
            continue
        first, last = covered[0], covered[-1]
        rail = RAIL if item.kind in ("movable", "milestone") or item.duration else 0
        width = (last - first + 1) * CELL - 2 * GAP - 16 - rail
        # A card that covers several days may continue into another row, so it names its dates.
        style = "%a" if start == end else "%a %d %b"
        block = Block(item, 0, 0, label_lines(item, schedule.zones, width, style))
        # A milestone's diamond sits on its top edge and needs room above.
        top = max(bottoms[first : last + 1]) + (8 if item.kind == "milestone" else 0)
        cards.append(Card(item, first, last, top, block))
        bottoms[first : last + 1] = [top + text_height(block) + GAP] * (last - first + 1)
    return cards


def draw_week_row(canvas: Canvas, schedule: Schedule, days: list[date], y: float) -> float:
    cards = place_cards(schedule, days)
    height = max([ROW_MIN] + [DAY_HEAD + c.top + text_height(c.lines) + 2 * GAP for c in cards])
    for day in days:
        x = PAD + day.weekday() * CELL
        canvas.rect((x, y, CELL, height), "primary-subtle" if day.weekday() >= SATURDAY else "card", "border")
        named = day.day == 1 or day == days[0]
        canvas.text((x + 8, y + LINE), f"{day.day} {day:%b}" if named else str(day.day), extra='font-weight="700"')
    for card in cards:
        x = PAD + card.first * CELL + GAP
        width = (card.last - card.first + 1) * CELL - 2 * GAP
        draw_block(canvas, card.lines, (x, y + DAY_HEAD + card.top, width, text_height(card.lines)), (0.0, 0.0))
    return y + height


def draw_grid(canvas: Canvas, schedule: Schedule, shown: tuple[date, date], y: float) -> float:
    """Weekday names, then one row per week. Days outside `shown` are left empty."""
    first, last = shown
    for column in range(WEEK):
        name = f"{week_starts(first, last)[0] + column * DAY:%a}"
        canvas.text((PAD + column * CELL + 8, y + LINE - 4), name, "muted-foreground")
    y += LINE + 4
    for monday in week_starts(first, last):
        days = [d for d in (monday + n * DAY for n in range(WEEK)) if first <= d <= last]
        y = draw_week_row(canvas, schedule, days, y)
    return y


def _page(canvas: Canvas, schedule: Schedule, body: Callable[[float], float]) -> str:
    width = PAD * 2 + WEEK * CELL
    y = heading(canvas, schedule, width)
    y = legend(canvas, schedule, (PAD, y), width - PAD, [("shade", "Weekend")]) + 12
    return canvas.document(width, body(y) + PAD, schedule.title)


def draw_month(canvas: Canvas, schedule: Schedule) -> str:
    """One unbroken grid of whole weeks, so a span that crosses into a new month stays together."""
    starts = week_starts(*date_bounds(schedule))
    shown = (starts[0], starts[-1] + (WEEK - 1) * DAY)
    return _page(canvas, schedule, lambda y: draw_grid(canvas, schedule, shown, y))


def draw_months(canvas: Canvas, schedule: Schedule) -> str:
    """One grid per calendar month, each under its own name."""

    def body(y: float) -> float:
        for start in months_between(*date_bounds(schedule)):
            canvas.text((PAD, y + LINE), f"{start:%B %Y}", extra='font-size="16" font-weight="700"')
            y = draw_grid(canvas, schedule, (start, month_end(start)), y + LINE + 12) + 24
        return y - 24

    return _page(canvas, schedule, body)
