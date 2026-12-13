#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12"
# dependencies = ["pyyaml>=6.0.2", "tzdata>=2026.6"]
# ///
"""Draw a schedule as one static SVG: an hourly calendar up to a week, a timeline beyond it.

Colours and fonts come from a design profile's theme.css. Each kind also has its own outline,
pattern or shape, so nothing depends on colour alone. The output holds only plain attributes
and hex colours, because SVG renderers outside browsers ignore CSS variables and oklch().
"""

from __future__ import annotations

import math
import textwrap
import unicodedata
from collections.abc import Callable
from dataclasses import dataclass, field
from datetime import UTC, date, datetime, time, timedelta
from xml.sax.saxutils import escape, quoteattr

from schedule import (
    DAY,
    SATURDAY,
    WEEK,
    Item,
    Schedule,
    Span,
    Zone,
    abbreviation,
    clock,
    date_bounds,
    remarks,
    shared_hours,
    subtitle,
    times,
)

PAD = 28
LINE = 16
TEXT = 12
TITLE = 22
GUTTER = 80
LANE = 178
RAIL = 14
HOUR_MIN, HOUR_MAX = 46.0, 160.0
HOURS = 24
GRID_MAX = 1300.0  # a long day shrinks its hours to stay near this height
CHART = 1080  # the timeline's width before its labels
DAY_MIN = 2.0
MARK_MIN = 8.0
KIND_NAMES = {
    "fixed": "Committed, fixed",
    "movable": "Committed, can move",
    "milestone": "Milestone",
    "proposed": "Proposed",
}
VERDICT_ROLE = {"": "muted-foreground", "conflict": "destructive", "contention": "status-warning"}


@dataclass
class Canvas:
    """Collects SVG elements. `theme` maps theme.css role names to hex colours, and fonts to stacks."""

    theme: dict[str, str]
    parts: list[str] = field(default_factory=list)

    def colour(self, role: str) -> str:
        return role if role == "none" or role.startswith("url(") else self.theme[role]

    def rect(self, box: tuple[float, float, float, float], fill: str, stroke: str = "none", extra: str = "") -> None:
        x, y, w, h = box
        self.parts.append(
            f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{self.colour(fill)}" '
            f'stroke="{self.colour(stroke)}" {extra}/>'
        )

    def line(self, start: tuple[float, float], end: tuple[float, float], stroke: str, width: float = 1) -> None:
        self.parts.append(
            f'<line x1="{start[0]:.1f}" y1="{start[1]:.1f}" x2="{end[0]:.1f}" y2="{end[1]:.1f}" '
            f'stroke="{self.colour(stroke)}" stroke-width="{width}"/>'
        )

    def text(self, at: tuple[float, float], words: str, fill: str = "foreground", extra: str = "") -> None:
        self.parts.append(
            f'<text x="{at[0]:.1f}" y="{at[1]:.1f}" fill="{self.colour(fill)}" {extra}>{escape(words)}</text>'
        )

    def diamond(self, x: float, y: float) -> None:
        r = 7
        self.parts.append(
            f'<path d="M{x:.1f} {y - r:.1f}L{x + r:.1f} {y:.1f}L{x:.1f} {y + r:.1f}L{x - r:.1f} {y:.1f}Z" '
            f'fill="{self.colour("primary")}" stroke="{self.colour("foreground")}" stroke-width="1.5"/>'
        )

    def mark(self, kind: str, box: tuple[float, float, float, float], flagged: str = "") -> None:
        """One interval. Fixed is solid, movable is hatched, proposed is a dashed outline."""
        edge = VERDICT_ROLE[flagged] if flagged else {"proposed": "primary-border"}.get(kind, "foreground")
        width = 'stroke-width="3" rx="4"' if flagged else 'stroke-width="1.5" rx="4"'
        dash = ' stroke-dasharray="6 4"' if kind == "proposed" else ""
        fill = {"fixed": "foreground", "movable": "url(#hatch)", "proposed": "card"}[kind]
        self.rect(box, fill, edge, width + dash)

    def document(self, width: float, height: float, title: str) -> str:
        hatch = (
            '<defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" '
            'patternTransform="rotate(45)">'
            f'<rect width="8" height="8" fill="{self.theme["muted"]}"/>'
            f'<rect width="2.5" height="8" fill="{self.theme["muted-foreground"]}"/></pattern></defs>'
        )
        head = (
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{width:.0f}" height="{height:.0f}" '
            f'viewBox="0 0 {width:.0f} {height:.0f}" role="img" font-family={quoteattr(self.theme["font-sans"])} '
            f'font-size="{TEXT}"><title>{escape(title)}</title>'
        )
        ground = f'<rect width="100%" height="100%" fill="{self.theme["background"]}"/>'
        return "\n".join([head, hatch, ground, *self.parts, "</svg>"]) + "\n"


# ── Text fitting ────────────────────────────────────────────────────────────
def text_width(words: str, size: float = TEXT) -> float:
    """A generous estimate, since the profile's font may be replaced by a wider one on another machine."""

    def advance(char: str) -> float:
        if unicodedata.east_asian_width(char) in "WF":
            return 1.05
        if char in "iljtfrI.,:;'|!()[]/- ":
            return 0.38
        return 0.86 if char.isupper() or char in "mw@%&" else 0.63

    return sum(map(advance, words)) * size


def wrap(words: str, width: float) -> list[str]:
    """Lines no wider than `width`, by the estimate above."""
    columns = len(words)
    while columns > 1:
        lines = textwrap.wrap(words, columns)
        if all(text_width(line) <= width for line in lines):
            return lines
        columns -= 1
    return list(words)


@dataclass(frozen=True)
class Label:
    words: str
    role: str = "foreground"
    bold: bool = False


def label_lines(
    item: Item, zones: list[Zone], width: float, style: str = "%a", always_day: bool = False
) -> list[Label]:
    title = [Label(t, bold=True) for t in wrap(item.title, width / 1.08)]
    when = [Label(t) for each in times(item, zones, style, always_day) for t in wrap(each, width)]
    role = VERDICT_ROLE[item.verdict]
    return title + when + [Label(t, role) for each in remarks(item) for t in wrap(each, width)]


def write(canvas: Canvas, at: tuple[float, float], lines: list[Label], role: str = "") -> None:
    for n, line in enumerate(lines):
        weight = 'font-weight="700"' if line.bold else ""
        canvas.text((at[0], at[1] + TEXT + n * LINE), line.words, role or line.role, weight)


# ── Header and legend ───────────────────────────────────────────────────────
def heading(canvas: Canvas, schedule: Schedule, width: float) -> float:
    font = f'font-family={quoteattr(canvas.theme["font-heading"])} font-size="{TITLE}" font-weight="700"'
    y = PAD
    for line in wrap(schedule.title, (width - 2 * PAD) * TEXT / TITLE):
        canvas.text((PAD, y + TITLE), line, "foreground", font)
        y += TITLE + 6
    zones = ", ".join(z.info.key for z in schedule.zones)
    for line in wrap(f"{subtitle(schedule)}. Times in {zones}.", width - 2 * PAD):
        canvas.text((PAD, y + LINE), line, "muted-foreground")
        y += LINE
    return y + 18


def legend(canvas: Canvas, schedule: Schedule, at: tuple[float, float], limit: float, shaded: str) -> float:
    """Names every kind in use, and the shading. Returns the y below it."""
    x, y = at
    used = [k for k in KIND_NAMES if any(i.kind == k for i in schedule.items)]
    entries = [(k, KIND_NAMES[k]) for k in used]
    entries += [("chip", "Its real length, where it fits best")] if any(i.duration for i in schedule.items) else []
    entries += [("shade", shaded)] if shaded else []
    for kind, name in entries:
        span = 34 + text_width(name) + 18
        if x > at[0] and x + span > limit:
            x, y = at[0], y + 24
        if kind == "milestone":
            canvas.diamond(x + 12, y + 8)
        elif kind == "chip":
            canvas.rect((x + 14, y, RAIL - 4, 16), "primary", extra='rx="2"')
        elif kind == "shade":
            canvas.rect((x, y, 24, 16), "primary-subtle", "border")
        else:
            canvas.mark(kind, (x, y, 24, 16))
        canvas.text((x + 32, y + 12), name)
        x += span
    return y + 24


# ── Calendar ────────────────────────────────────────────────────────────────
@dataclass
class Block:
    item: Item
    top: float  # hours since midnight on this column's day
    bottom: float
    lines: list[Label]
    lane: int = 0
    lanes: int = 1


@dataclass
class Column:
    day: date
    blocks: list[Block]
    shade: list[tuple[float, float]]
    axes: list[Zone] = field(default_factory=list)  # zones whose axis is drawn just before this day
    x: float = 0
    width: float = LANE


def hours_on(day: date, span: Span, zone: Zone) -> tuple[float, float] | None:
    """The part of a span on one local day, as wall clock hours, or None."""
    midnight = datetime.combine(day, time())
    start, end = ((zone.local(t).replace(tzinfo=None) - midnight) / timedelta(hours=1) for t in span)
    if start >= HOURS or end < 0 or (end == 0 and start < 0):
        return None
    return max(0.0, start), min(float(HOURS), max(start, end))


def axis_labels(day: date, axis: Zone, home: Zone) -> list[str]:
    """What an axis reads at each home hour. Converted hour by hour, so a clock change lands in the right place."""
    labels = []
    for hour in range(HOURS):
        local = axis.local(datetime.combine(day, time(hour), home.info))
        shift = (local.date() - day).days
        labels.append(clock(local) + (f" {shift:+d}d" if shift else ""))
    return labels


def build_columns(schedule: Schedule) -> list[Column]:
    home = schedule.zones[0]
    first, last = date_bounds(schedule)
    shared = shared_hours(schedule.zones, first, last)
    columns: list[Column] = []
    previous: dict[str, list[str]] = {}
    for day in (first + n * DAY for n in range((last - first).days + 1)):
        blocks = []
        for item in (i for i in schedule.items if not i.all_day):
            if part := hours_on(day, (item.start, item.end), home):
                width = LANE - 16 - (RAIL if item.kind in ("movable", "milestone") or item.duration else 0)
                blocks.append(Block(item, *part, label_lines(item, schedule.zones, width)))
        shade = [part for span in shared if (part := hours_on(day, span, home))]
        axes = [z for z in schedule.zones if axis_labels(day, z, home) != previous.get(z.info.key)]
        previous |= {z.info.key: axis_labels(day, z, home) for z in axes}
        columns.append(Column(day, blocks, shade, axes))
    return columns


def assign_lanes(blocks: list[Block], scale: float) -> int:
    """Side-by-side lanes for blocks whose drawn boxes, text included, would overlap."""

    def foot(block: Block) -> float:
        return drawn_height(block, scale) / scale + block.top

    widest = 1
    cluster: list[Block] = []
    for block in sorted(blocks, key=lambda b: (b.top, -b.bottom)):
        if cluster and block.top >= max(foot(b) for b in cluster):
            cluster = []
        taken = {b.lane for b in cluster if foot(b) > block.top}
        block.lane = next(n for n in range(len(cluster) + 1) if n not in taken)
        cluster.append(block)
        lanes = max(b.lane for b in cluster) + 1
        for member in cluster:
            member.lanes = lanes
        widest = max(widest, lanes)
    return widest


def text_height(block: Block) -> float:
    return len(block.lines) * LINE + 10


def drawn_height(block: Block, scale: float) -> float:
    """The block's true height, plus its text below when the text does not fit inside."""
    true = (block.bottom - block.top) * scale
    return true if true >= text_height(block) else true + text_height(block)


def hour_scale(columns: list[Column]) -> float:
    """Pixels per hour: enough for the shortest block to hold its own text, within limits."""
    blocks = [b for c in columns for b in c.blocks if b.bottom > b.top]
    needed = max((text_height(b) / (b.bottom - b.top) for b in blocks), default=HOUR_MIN)
    shown = max((b.bottom for b in blocks), default=HOURS) - min((b.top for b in blocks), default=0)
    return max(HOUR_MIN, min(HOUR_MAX, needed, GRID_MAX / shown))


def draw_block(canvas: Canvas, block: Block, box: tuple[float, float, float, float], slot: tuple[float, float]) -> None:
    x, y, w, h = box
    item, inside = block.item, h >= text_height(block)
    text_x, role = x + 8, ""
    if item.kind == "milestone":
        canvas.line((x, y), (x + w, y), "primary", 2.5)
        canvas.diamond(x + 8, y)
        text_x += RAIL
    elif item.kind == "movable":
        canvas.rect(box, "muted", "foreground", 'stroke-width="1.5" rx="4"')
        canvas.rect((x, y, RAIL, h), "url(#hatch)", "foreground", 'stroke-width="1.5" rx="4"')
        text_x += RAIL
    else:
        canvas.mark(item.kind, box, item.verdict)
        role = "background" if item.kind == "fixed" and inside else ""
    if item.duration:
        # The chip is the booking's real length; the dashed outline is only the window around it.
        if slot[1] > slot[0]:
            canvas.rect((x + 4, slot[0], RAIL - 4, slot[1] - slot[0]), "primary", "primary-border", 'rx="2"')
        text_x += RAIL
    if not inside:
        # Keeps hour lines from striking through text that sits below its block.
        widest = max(text_width(line.words) for line in block.lines)
        canvas.rect((text_x - 2, y + h + 5, min(widest, x + w - text_x), len(block.lines) * LINE), "card")
    write(canvas, (text_x, y + 5 if inside else y + h + 5), block.lines, role)


@dataclass(frozen=True)
class Grid:
    """Where hours land on the page."""

    head: float  # top of the day names
    top: float  # top of the hours
    scale: float
    first: int
    last: int

    def y(self, hour: float) -> float:
        return self.top + (hour - self.first) * self.scale


def draw_calendar(canvas: Canvas, schedule: Schedule) -> str:
    columns = build_columns(schedule)
    scale = hour_scale(columns)
    x = float(PAD)
    for column in columns:
        column.x = x + GUTTER * len(column.axes)
        column.width = LANE * assign_lanes(column.blocks, scale)
        x = column.x + column.width
    width = x + PAD
    y = heading(canvas, schedule, width)
    head = legend(canvas, schedule, (PAD, y), width - PAD, legend_shade(schedule, columns)) + 12
    blocks = [b for c in columns for b in c.blocks]
    shade = [s for c in columns for s in c.shade]
    starts = [b.top for b in blocks] + [s[0] for s in shade]
    ends = [b.top + drawn_height(b, scale) / scale for b in blocks] + [s[1] for s in shade]
    grid = Grid(
        head,
        draw_all_day(canvas, schedule, columns, head + 24),
        scale,
        max(0, math.floor(min(starts)) - 1),
        min(HOURS, math.ceil(max(ends)) + 1),
    )
    for column in columns:
        draw_column(canvas, column, schedule.zones[0], grid)
    # Text under a block near midnight may pass the last hour line.
    return canvas.document(width, max(grid.y(grid.last), grid.y(max(ends))) + PAD, schedule.title)


def draw_column(canvas: Canvas, column: Column, home: Zone, grid: Grid) -> None:
    left, right = column.x, column.x + column.width
    foot = grid.y(grid.last)
    canvas.rect((left, grid.top, column.width, foot - grid.top), "card")
    for start, end in column.shade:
        canvas.rect((left, grid.y(start), column.width, (end - start) * grid.scale), "primary-subtle")
    day = f"{column.day:%a} {column.day.day} {column.day:%b}"
    canvas.text((left + 8, grid.head + 14), day, extra='font-weight="700"')
    for hour in range(grid.first, grid.last + 1):
        canvas.line((left, grid.y(hour)), (right, grid.y(hour)), "border")
    for edge in (left, right):
        canvas.line((edge, grid.head), (edge, foot), "border-strong")
    draw_axes(canvas, column, home, grid)
    for block in column.blocks:
        lane = column.width / block.lanes
        box = (left + block.lane * lane + 4, grid.y(block.top), lane - 8, (block.bottom - block.top) * grid.scale)
        part = hours_on(column.day, block.item.slot, home) if block.item.slot else None
        draw_block(canvas, block, box, (grid.y(part[0]), grid.y(part[1])) if part else (0.0, 0.0))


def legend_shade(schedule: Schedule, columns: list[Column]) -> str:
    if not any(c.shade for c in columns):
        return ""
    return "Working hours all timezones share" if len(schedule.zones) > 1 else "Working hours"


def draw_axes(canvas: Canvas, column: Column, home: Zone, grid: Grid) -> None:
    for n, zone in enumerate(column.axes):
        right = column.x - GUTTER * (len(column.axes) - n - 1) - 6
        local = zone.local(datetime.combine(column.day, time(12), home.info))
        canvas.text((right, grid.head + 14), abbreviation(local), extra='text-anchor="end" font-weight="700"')
        labels = axis_labels(column.day, zone, home)
        for hour in range(grid.first, grid.last):
            at = (right, grid.y(hour) + 4)
            canvas.text(at, labels[hour], "muted-foreground", 'text-anchor="end" font-size="11"')


def draw_all_day(canvas: Canvas, schedule: Schedule, columns: list[Column], y: float) -> float:
    """Date-only entries as bars above the hours, each from its first to its last day in the first zone."""
    home = schedule.zones[0]
    for item in (i for i in schedule.items if i.all_day):
        days = [c for c in columns if hours_on(c.day, (item.start, item.end), home)]
        left, right = days[0].x, days[-1].x + days[-1].width
        lines = label_lines(item, schedule.zones, right - left - 16 - 2 * RAIL)
        box = (left + 4, y, right - left - 8, text_height(Block(item, 0, 0, lines)))
        draw_block(canvas, Block(item, 0, 0, lines), box, (0.0, 0.0))
        y += box[3] + 6
    return y + 6


# ── Timeline ────────────────────────────────────────────────────────────────
# Tick units from fine to coarse: the first whose ticks leave room for a label is used.
UNITS = (("day", 1, 26), ("week", 7, 40), ("month", 30, 40), ("year", 365, 0))


def ticks(first: date, last: date, unit: str) -> list[date]:
    days = [first + n * DAY for n in range((last - first).days + 1)]
    starts = {
        "day": days,
        "week": [d for d in days if d.weekday() == 0],
        "month": [d for d in days if d.day == 1],
        "year": [d for d in days if d.month == 1 and d.day == 1],
    }
    return starts[unit]


def draw_timeline(canvas: Canvas, schedule: Schedule) -> str:
    home = schedule.zones[0]
    first, last = date_bounds(schedule)
    last += DAY
    per_day = max(DAY_MIN, CHART / (last - first).days)
    rows = [label_lines(i, schedule.zones, 270, "%a %d %b", always_day=True) for i in schedule.items]
    left = PAD + 24 + max(text_width(line.words) * (1.08 if line.bold else 1) for row in rows for line in row)
    left = max(left, PAD + 24 + max(text_width(z.city) for z in schedule.zones))
    right = left + (last - first).days * per_day
    origin = datetime.combine(first, time(), home.info).astimezone(UTC)

    def at(moment: datetime) -> float:
        return left + (moment.astimezone(UTC) - origin) / DAY * per_day

    width = right + PAD
    y = heading(canvas, schedule, width)
    unit = next(u for u, days, room in UNITS if days * per_day >= room)
    y = legend(canvas, schedule, (PAD, y), width - PAD, "Weekend" if unit == "day" else "") + 12
    marks = ticks(first, last - DAY, unit)
    head = y
    y = draw_date_axes(canvas, schedule, (left, right, y), (marks, unit, at))
    heights = [max(len(row) * LINE + 14, 40) for row in rows]
    foot = y + sum(heights)
    canvas.rect((left, y, right - left, foot - y), "card")
    for day in marks:
        x = at(datetime.combine(day, time(), home.info))
        if unit == "day" and day.weekday() >= SATURDAY:
            canvas.rect((x, y, per_day, foot - y), "primary-subtle")
        canvas.line((x, y), (x, foot), "border")
    for item, lines, height in zip(schedule.items, rows, heights, strict=True):
        canvas.line((PAD, y), (right, y), "border")
        write(canvas, (PAD, y + 5), lines)
        middle = y + height / 2
        start, end = at(item.start), at(item.end)
        if item.kind == "milestone":
            canvas.diamond(min(max(start, left + 7), right - 7), middle)
        else:
            canvas.mark(item.kind, (start, middle - 10, max(MARK_MIN, end - start), 20), item.verdict)
        if item.duration and item.slot:
            chip = (at(item.slot[0]), middle - 6, max(2.0, at(item.slot[1]) - at(item.slot[0])), 12)
            canvas.rect(chip, "primary")
        y += height
    for x in (left, right):
        canvas.line((x, head), (x, foot), "border-strong")
    canvas.line((PAD, foot), (right, foot), "border-strong")
    return canvas.document(width, foot + PAD, schedule.title)


def draw_date_axes(
    canvas: Canvas,
    schedule: Schedule,
    frame: tuple[float, float, float],
    scale: tuple[list[date], str, Callable[[datetime], float]],
) -> float:
    """A row of months or years, then one row of dates per zone, each tick at that zone's own midnight."""
    left, right, y = frame
    marks, unit, at = scale
    home = schedule.zones[0].info

    def labels(days: list[tuple[float, str]], row: float, extra: str) -> None:
        stops = [x for x, _ in days[1:]] + [right]
        for (x, words), stop in zip(days, stops, strict=True):
            if x >= left and x + 3 + text_width(words) <= stop:
                canvas.text((x + 3, row), words, "foreground" if extra else "muted-foreground", extra)

    first, last = date_bounds(schedule)
    major = "year" if unit == "month" else "month"
    if unit != "year":
        style = "%Y" if major == "year" else "%B %Y"
        heads = sorted({first, *ticks(first, last, major)})
        labels(
            [(at(datetime.combine(d, time(), home)), d.strftime(style)) for d in heads],
            y + TEXT,
            'font-weight="700"',
        )
        y += LINE + 4
    style = {"day": "%d", "week": "%d", "month": "%b", "year": "%Y"}[unit]
    for zone in schedule.zones:
        name = abbreviation(zone.local(datetime.combine(first, time(12), home)))
        canvas.text((PAD, y + TEXT), f"{zone.city} {name}", "muted-foreground")
        labels(
            [(at(datetime.combine(d, time(), zone.info)), d.strftime(style).lstrip("0")) for d in marks], y + TEXT, ""
        )
        y += LINE + 2
    return y + 6


def draw(schedule: Schedule, theme: dict[str, str]) -> str:
    """The whole SVG. Hours stay readable for up to seven columns; longer or date-only schedules need dates."""
    first, last = date_bounds(schedule)
    hourly = (last - first).days < WEEK and any(not i.all_day for i in schedule.items)
    return (draw_calendar if hourly else draw_timeline)(Canvas(theme), schedule)
