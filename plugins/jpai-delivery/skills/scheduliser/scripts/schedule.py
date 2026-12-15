#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12"
# dependencies = ["pyyaml>=6.0.2", "tzdata>=2026.6"]
# ///
"""The schedule: reads the input file, converts timezones, judges proposals and writes the text version.

Every instant is held in UTC and shown through an IANA zone, so daylight saving is right on each date.
The drawing and the text both take their times and notes from here, so they cannot disagree.
"""

from __future__ import annotations

import re
import zoneinfo
from collections.abc import Iterable
from dataclasses import dataclass, field
from datetime import UTC, date, datetime, time, timedelta
from pathlib import Path
from typing import Any

import yaml

# Read zone rules from the tzdata package, never the operating system's copy, which can be months behind.
zoneinfo.reset_tzpath(())

# The file format this script reads. A change that breaks existing files takes the next schemaVersion.
FORMAT = {"schemaVersion": "1", "kind": "schedule"}
KINDS = ("fixed", "movable", "milestone", "proposed")
DEFAULT_HOURS = "09:00-17:00"
WEEK = 7
NOON = 12
SATURDAY = 5
STEP = timedelta(minutes=15)  # how finely a window is searched for a free slot
DAY = timedelta(days=1)

Span = tuple[datetime, datetime]


class ScheduleError(SystemExit):
    """Input that cannot be scheduled. Always names the entry and the fix."""


@dataclass(frozen=True)
class Zone:
    info: zoneinfo.ZoneInfo
    opens: time
    closes: time

    @property
    def city(self) -> str:
        return self.info.key.rsplit("/", 1)[-1].replace("_", " ")

    def local(self, instant: datetime) -> datetime:
        return instant.astimezone(self.info)


@dataclass
class Item:
    title: str
    kind: str
    start: datetime
    end: datetime
    zone: Zone
    all_day: bool = False
    duration: timedelta | None = None
    slot: Span | None = None  # where a proposal sits: its best free place when it has a duration
    verdict: str = ""  # "", "conflict" or "contention"
    notes: list[str] = field(default_factory=list)


@dataclass(frozen=True)
class Schedule:
    title: str
    zones: list[Zone]
    items: list[Item]


# ── Input ───────────────────────────────────────────────────────────────────
def _fields(raw: Any, where: str, required: set[str], optional: set[str]) -> dict[str, Any]:
    if not isinstance(raw, dict):
        raise ScheduleError(f"error: {where} must be a mapping")
    if missing := required - raw.keys():
        raise ScheduleError(f"error: {where} is missing {', '.join(sorted(missing))}")
    if unknown := raw.keys() - required - optional:
        raise ScheduleError(f"error: {where} has unknown {', '.join(sorted(unknown))}")
    return raw


def parse_zone(raw: Any) -> Zone:
    entry = {"zone": raw} if isinstance(raw, str) else _fields(raw, "a zones entry", {"zone"}, {"hours"})
    name, hours = entry["zone"], entry.get("hours", DEFAULT_HOURS)
    # "EST" is a tz database key, but a fixed abbreviation has no daylight saving rules.
    if name != "UTC" and ("/" not in name or name not in zoneinfo.available_timezones()):
        raise ScheduleError(f"error: unknown timezone '{name}'; use an IANA name such as Europe/London")
    try:
        opens, closes = (time.fromisoformat(t.strip()) for t in hours.split("-"))
    except ValueError as error:
        raise ScheduleError(f"error: hours '{hours}' for {name} must look like {DEFAULT_HOURS}") from error
    if closes <= opens:
        raise ScheduleError(f"error: hours '{hours}' for {name} must end after they start")
    return Zone(zoneinfo.ZoneInfo(name), opens, closes)


def to_instant(text: str, zone: Zone, where: str) -> datetime:
    """A local date and time as UTC, refusing a time that daylight saving skips or repeats."""
    try:
        moment = datetime.fromisoformat(text)
    except ValueError as error:
        raise ScheduleError(f"error: {where}: '{text}' must look like 2026-12-15T14:00 or 2026-12-15") from error
    if moment.tzinfo:
        return moment.astimezone(UTC)
    early, late = (moment.replace(tzinfo=zone.info, fold=fold) for fold in (0, 1))
    if early.utcoffset() != late.utcoffset():
        exists = early.astimezone(UTC).astimezone(zone.info).replace(tzinfo=None) == moment
        problem = "happens twice" if exists else "does not exist"
        raise ScheduleError(
            f"error: {where}: {text} {problem} in {zone.info.key} because clocks change; "
            "add a UTC offset such as +01:00, or choose another time"
        )
    return early.astimezone(UTC)


def parse_duration(text: str, where: str) -> timedelta:
    match = re.fullmatch(r"(?:(\d+)h)?(?:(\d+)m)?", text.strip())
    length = timedelta(hours=int(match[1] or 0), minutes=int(match[2] or 0)) if match else timedelta()
    if not length:
        raise ScheduleError(f"error: {where}: duration '{text}' must look like 30m, 1h or 1h30m")
    return length


def _is_date(text: str) -> bool:
    return re.fullmatch(r"\d{4}-\d{2}-\d{2}", text) is not None


def _day_after(text: str, where: str) -> str:
    try:
        return (date.fromisoformat(text) + DAY).isoformat()
    except ValueError as error:
        raise ScheduleError(f"error: {where}: '{text}' is not a date") from error


def parse_item(raw: Any, zones: list[Zone]) -> Item:
    entry = _fields(raw, "an items entry", {"title", "kind", "start"}, {"end", "duration", "zone"})
    where, kind, start_text = f"'{entry['title']}'", entry["kind"], entry["start"]
    if kind not in KINDS:
        raise ScheduleError(f"error: {where}: kind '{kind}' must be one of {', '.join(KINDS)}")
    zone = parse_zone(entry["zone"]) if "zone" in entry else zones[0]
    all_day = _is_date(start_text)
    end_text = entry.get("end", start_text)
    if _is_date(end_text) != all_day:
        raise ScheduleError(f"error: {where}: start and end must both be dates or both have times")
    if kind == "milestone" and ("end" in entry or "duration" in entry):
        raise ScheduleError(f"error: {where}: a milestone is one point in time; give only start")
    start = to_instant(start_text, zone, where)
    # A date-only end is inclusive, so it runs to the following midnight.
    end = to_instant(_day_after(end_text, where) if all_day else end_text, zone, where)
    if end <= start and kind != "milestone":
        raise ScheduleError(f"error: {where}: end must be after start")
    length = parse_duration(entry["duration"], where) if "duration" in entry else None
    if length and (kind != "proposed" or length > end - start):
        raise ScheduleError(f"error: {where}: duration is for a proposed window at least that long")
    return Item(entry["title"], kind, start, end, zone, all_day, length)


def load(path: Path) -> Schedule:
    """Read a YAML or JSON schedule file. Every scalar stays text, because YAML reads 14:30 as 870."""
    try:
        raw = yaml.load(path.read_text(encoding="utf-8"), Loader=yaml.BaseLoader)
    except (OSError, yaml.YAMLError) as error:
        raise ScheduleError(f"error: cannot read {path}: {error}") from error
    for key, expected in FORMAT.items() if isinstance(raw, dict) else ():
        if raw.get(key, expected) != expected:
            raise ScheduleError(f"error: {path}: {key} '{raw[key]}' must be {expected}")
    top = _fields(raw, str(path), {*FORMAT, "title", "zones", "items"}, set())
    if not all(isinstance(top[key], list) and top[key] for key in ("zones", "items")):
        raise ScheduleError(f"error: {path}: zones and items must each list at least one entry")
    zones = [parse_zone(z) for z in top["zones"]]
    items = sorted((parse_item(i, zones) for i in top["items"]), key=lambda i: (i.start, i.end, i.title))
    judge(items)
    return Schedule(top["title"], zones, items)


# ── Conflicts ───────────────────────────────────────────────────────────────
def overlapping(span: Span, items: Iterable[Item]) -> list[Item]:
    return [i for i in items if i.start < span[1] and span[0] < i.end]


def touching(span: Span, items: Iterable[Item]) -> list[Item]:
    return [i for i in items if not i.all_day and (i.end == span[0] or i.start == span[1])]


def _names(items: Iterable[Item]) -> str:
    return ", ".join(dict.fromkeys(i.title for i in items))


def _off_limits(window: Span, fixed: list[Item], movable: list[Item]) -> list[str]:
    """Name the commitments inside a window, so nobody picks a time that is already taken."""
    taken, might_move = _names(overlapping(window, fixed)), _names(overlapping(window, movable))
    return [f"not during {taken}"] * bool(taken) + [f"during {might_move} only if it moves"] * bool(might_move)


def judge(items: list[Item]) -> None:
    """Place each proposal where it disturbs least, then note what still stands in its way."""
    fixed = [i for i in items if i.kind == "fixed"]
    movable = [i for i in items if i.kind == "movable"]
    for item in (i for i in items if i.kind == "proposed"):
        length = item.duration or item.end - item.start
        steps = range((item.end - item.start - length) // STEP + 1)
        starts = {item.start + n * STEP for n in steps} | {i.end for i in fixed + movable}
        slots = [(s, s + length) for s in sorted(starts) if item.start <= s and s + length <= item.end]
        open_slots = [s for s in slots if not overlapping(s, fixed)]
        if not open_slots:
            item.verdict = "conflict"
            item.notes.append(f"conflict with {_names(overlapping((item.start, item.end), fixed))}")
            continue
        item.slot = min(
            open_slots, key=lambda s: (len(overlapping(s, movable)), len(touching(s, fixed + movable)), s[0])
        )
        to_move = overlapping(item.slot, movable)
        if item.duration:
            item.notes += _off_limits((item.start, item.end), fixed, [i for i in movable if i not in to_move])
        if to_move:
            item.verdict = "contention"
            item.notes.append(f"contention: {_names(to_move)} would have to move")
        if neighbours := touching(item.slot, fixed + movable):
            item.notes.append(f"back-to-back with {_names(neighbours)}")


def shared_hours(zones: list[Zone], first: date, last: date) -> list[Span]:
    """When every zone is inside its working hours, Monday to Friday, between two dates."""
    days = [first + n * DAY for n in range(-1, (last - first).days + 2)]
    shared: list[Span] = [(datetime.min.replace(tzinfo=UTC), datetime.max.replace(tzinfo=UTC))]
    for zone in zones:
        working = [(_wall(d, zone.opens, zone), _wall(d, zone.closes, zone)) for d in days if d.weekday() < SATURDAY]
        shared = [(max(a[0], b[0]), min(a[1], b[1])) for a in shared for b in working if a[0] < b[1] and b[0] < a[1]]
    return shared


def _wall(day: date, clock: time, zone: Zone) -> datetime:
    return datetime.combine(day, clock, zone.info).astimezone(UTC)


# ── Words ───────────────────────────────────────────────────────────────────
def abbreviation(local: datetime) -> str:
    """The zone's abbreviation on that date, or UTC+4 where the tz database has only an offset."""
    name = local.tzname() or ""
    if name[:1] not in "+-":
        return name
    return f"UTC{name[0]}{int(name[1:3])}{':' + name[3:] if name[3:] else ''}"


def clock(local: datetime, half: bool = True) -> str:
    minutes = f":{local.minute:02d}" if local.minute else ""
    return f"{(local.hour - 1) % NOON + 1}{minutes}{('pm' if local.hour >= NOON else 'am') if half else ''}"


def _day(local: datetime, style: str) -> str:
    return local.strftime(style).replace(" 0", " ")


def _last_moment(local: datetime) -> datetime:
    """An end at midnight belongs to the day before."""
    return local - timedelta(microseconds=1)


def _range(start: datetime, end: datetime, style: str) -> str:
    """One zone's times without the leading day, such as 2-3:30pm GMT."""
    if start == end:
        return f"{clock(start)} {abbreviation(start)}"
    crosses = _last_moment(end).date() != start.date()
    changes = abbreviation(start) != abbreviation(end)
    # An end at noon or midnight is checked both as written and as the moment before it.
    halves = {start.hour // NOON, end.hour // NOON, _last_moment(end).hour // NOON}
    same_half = len(halves) == 1 and not crosses and not changes
    left = clock(start, half=not same_half) + (f" {abbreviation(start)}" if changes else "")
    right = (f"{_day(end, style)} " if crosses else "") + clock(end)
    return f"{left}-{right} {abbreviation(end)}"


def times(item: Item, zones: list[Zone], style: str, always_day: bool = False) -> list[str]:
    """The item's times in every zone. The day is named once, or on every side when any side differs."""
    if item.all_day:
        first, last = item.zone.local(item.start), _last_moment(item.zone.local(item.end))
        one_day = "" if item.kind == "milestone" else " all day"
        days = _day(first, style) + (one_day if first.date() == last.date() else f" to {_day(last, style)}")
        return [f"{days} {abbreviation(first)}" if len(zones) > 1 else days]
    locals_ = [(z.local(item.start), z.local(item.end)) for z in zones]
    home = locals_[0][0].date()
    differs = any(s.date() != home or (e > s and _last_moment(e).date() != home) for s, e in locals_)
    return [
        (f"{_day(s, style)} " if n == 0 or differs or always_day else "") + _range(s, e, style)
        for n, (s, e) in enumerate(locals_)
    ]


def length_words(length: timedelta) -> str:
    hours, minutes = divmod(length // timedelta(minutes=1), 60)
    return " ".join(p for p in (f"{hours} hr" if hours else "", f"{minutes} min" if minutes else "") if p)


def remarks(item: Item) -> list[str]:
    """What a reader must know besides the times; shared by the drawing and the text."""
    window = [f"any {length_words(item.duration)} in this window"] if item.duration else []
    movable = ["can move if needed"] if item.kind == "movable" else []
    return window + movable + item.notes


def item_days(item: Item, home: Zone) -> tuple[date, date]:
    """The first and last day an item covers in one zone."""
    start, end = home.local(item.start), home.local(item.end)
    return start.date(), (_last_moment(end) if end > start else end).date()


def date_bounds(schedule: Schedule) -> tuple[date, date]:
    """The first and last date on show, in the first zone."""
    days = [item_days(i, schedule.zones[0]) for i in schedule.items]
    return min(first for first, _ in days), max(last for _, last in days)


def subtitle(schedule: Schedule) -> str:
    first, last = date_bounds(schedule)
    style = "%a %d %B %Y"
    ends = [_day(datetime.combine(d, time()), style) for d in (first, last)]
    return ends[0] if first == last else " to ".join(ends)


GROUPS = (("Confirmed times", ("fixed", "movable")), ("Milestones", ("milestone",)), ("Options", ("proposed",)))


def _group(heading: str, items: list[Item], zones: list[Zone], style: str) -> list[str]:
    # One shared title goes in the heading, which leaves the lines to the times alone.
    shared = len({i.title for i in items}) == 1
    out = ["", f"{heading}: {items[0].title}" if shared else f"{heading}:"]
    for item in items:
        title = "" if shared else f": {item.title}"
        notes = f" ({'; '.join(remarks(item))})" if remarks(item) else ""
        out.append(f"- {' // '.join(times(item, zones, style))}{title}{notes}")
    return out


def as_text(schedule: Schedule) -> str:
    """The version to paste into a message: one line per interval, confirmed times before options."""
    first, last = date_bounds(schedule)
    style = "%A" if (last - first).days < WEEK else "%A %d %b %Y" if first.year != last.year else "%A %d %b"
    out = [f"{schedule.title} ({subtitle(schedule)})"]
    for heading, kinds in GROUPS:
        if items := [i for i in schedule.items if i.kind in kinds]:
            out += _group(heading, items, schedule.zones, style)
    return "\n".join(out) + "\n"
