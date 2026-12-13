#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12"
# dependencies = ["pytest>=8.0", "pytest-cov>=4.0", "pyyaml>=6.0.2", "tzdata>=2026.6", "pillow>=12", "resvg_py==0.5.0"]
# ///
"""Tests for drawing.py: every span and both shipped examples, drawn with the shipped theme and rendered to pixels."""

from __future__ import annotations

import re
import sys
import xml.etree.ElementTree as ET
from io import BytesIO
from pathlib import Path

import pytest
from PIL import Image

import drawing
import schedule
import scheduliser

SKILL = Path(__file__).resolve().parent.parent
MEETINGS = SKILL / "resources/examples/meeting-week.yaml"
PROJECT = SKILL / "resources/examples/project-plan.yaml"
CALL = "  - {title: Call & catch-up, kind: proposed, start: 2026-12-15T10:00, end: 2026-12-15T10:10}\n"


@pytest.fixture(autouse=True)
def _no_profiles(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    """Neither the machine's nor the repository's profile store may change the result."""
    monkeypatch.setenv("HOME", str(tmp_path / "home"))
    monkeypatch.chdir(tmp_path)


def plan(tmp_path: Path, items: str, zones: str = "[Europe/London, America/New_York]") -> schedule.Schedule:
    path = tmp_path / "plan.yaml"
    path.write_text(f"title: Plan\nzones: {zones}\nitems:\n{items}", encoding="utf-8")
    return schedule.load(path)


def words(svg: str) -> list[str]:
    return [e.text or "" for e in ET.fromstring(svg).iter("{http://www.w3.org/2000/svg}text")]


def theme(mode: str = "light") -> dict[str, str]:
    return scheduliser.load_theme(None, mode)[0]


def assert_margin_is_clear(svg: str) -> None:
    """Nothing drawn reaches the outer margin, so nothing is clipped at the edge."""
    image = Image.open(BytesIO(scheduliser.to_png(svg, theme()))).convert("RGB")
    width, height = image.size
    for edge in (
        (0, 0, width, 20),
        (0, height - 20, width, height),
        (0, 0, 20, height),
        (width - 20, 0, width, height),
    ):
        assert len(image.crop(edge).getcolors() or []) == 1, edge


SPANS = {
    "day": "  - {title: Call, kind: fixed, start: 2026-12-15T23:00, end: 2026-12-15T23:30}\n",
    "week": "  - {title: A, kind: fixed, start: 2026-12-14T09:00, end: 2026-12-14T10:00}\n"
    "  - {title: B, kind: movable, start: 2026-12-20T09:00, end: 2026-12-20T10:00}\n",
    "month": "  - {title: A, kind: fixed, start: 2026-12-01T09:00, end: 2026-12-01T10:00}\n"
    "  - {title: B, kind: proposed, start: 2026-12-30T09:00, end: 2026-12-31T10:00, duration: 2h}\n",
    "two years": "  - {title: A, kind: fixed, start: 2026-01-01, end: 2026-12-31}\n"
    "  - {title: B, kind: milestone, start: 2027-12-31}\n",
    "ten years": "  - {title: A, kind: fixed, start: 2026-01-01, end: 2035-12-31}\n",
}


@pytest.mark.parametrize("span", SPANS)
@pytest.mark.parametrize("zones", ["[UTC]", "[Europe/London, America/New_York, Asia/Kolkata]"])
def test_every_span_draws_inside_its_margins(tmp_path: Path, span: str, zones: str) -> None:
    assert_margin_is_clear(drawing.draw(plan(tmp_path, SPANS[span], zones), theme()))


@pytest.mark.parametrize("example", [MEETINGS, PROJECT], ids=lambda p: p.stem)
def test_drawing_and_text_agree(example: Path) -> None:
    loaded = schedule.load(example)
    svg = drawing.draw(loaded, theme())
    assert_margin_is_clear(svg)
    drawn = " ".join(words(svg))
    for item in loaded.items:
        style = "%a" if example == MEETINGS else "%a %d %b"
        for expected in (item.title, *schedule.times(item, loaded.zones, style), *schedule.remarks(item)):
            assert expected in drawn


def test_layout_changes_after_seven_days(tmp_path: Path) -> None:
    item = "  - {{title: {}, kind: fixed, start: 2026-12-{}T09:00, end: 2026-12-{}T10:00}}\n"
    week = words(drawing.draw(plan(tmp_path, item.format("A", 14, 14) + item.format("B", 20, 20)), theme()))
    longer = words(drawing.draw(plan(tmp_path, item.format("A", 14, 14) + item.format("B", 21, 21)), theme()))
    assert "Sun 20 Dec" in week and "9am" in week
    assert "December 2026" in longer and "9am" not in longer
    dates_only = words(drawing.draw(plan(tmp_path, "  - {title: A, kind: fixed, start: 2026-12-14}\n"), theme()))
    assert "December 2026" in dates_only


def test_an_axis_is_redrawn_after_a_clock_change(tmp_path: Path) -> None:
    item = "  - {{title: {0}, kind: fixed, start: {0}T14:00, end: {0}T15:00}}\n"
    drawn = words(drawing.draw(plan(tmp_path, item.format("2026-10-30") + item.format("2026-11-02")), theme()))
    assert "EDT" in drawn and "EST" in drawn
    assert drawn.count("GMT") == 1


def test_kinds_differ_without_colour() -> None:
    svg = drawing.draw(schedule.load(MEETINGS), theme())
    assert 'stroke-dasharray="6 4"' in svg and 'fill="url(#hatch)"' in svg and "<path" in svg
    assert {"Committed, fixed", "Committed, can move", "Milestone", "Proposed"} <= set(words(svg))


def test_a_window_shows_the_real_length_to_scale() -> None:
    svg = drawing.draw(schedule.load(MEETINGS), theme())
    heights = [float(h) for h in re.findall(r'height="([\d.]+)" fill="[^"]+" stroke="[^"]+" rx="2"', svg)]
    window = [float(h) for h in re.findall(r'height="([\d.]+)"[^>]*stroke-dasharray', svg)]
    assert max(window) == pytest.approx(max(heights) * 8, abs=1)  # 4 hours against 30 minutes, past the legend key


def test_output_is_repeatable_and_escaped(tmp_path: Path) -> None:
    loaded = plan(tmp_path, CALL)
    svg = drawing.draw(loaded, theme())
    assert svg == drawing.draw(loaded, theme())
    assert "Call & catch-up" in words(svg)
    assert "oklch" not in svg and "var(" not in svg


def test_long_words_wrap_and_wide_characters_count_double() -> None:
    assert drawing.wrap("", 10) == []
    assert all(drawing.text_width(line) <= 60 for line in drawing.wrap("Unbreakablelongword", 60))
    assert drawing.text_width("会議") > 2 * drawing.text_width("a")


if __name__ == "__main__":
    sys.exit(pytest.main([__file__, *sys.argv[1:]]))
