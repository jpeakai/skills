#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12"
# dependencies = ["pytest>=8.0", "pytest-cov>=4.0", "pyyaml>=6.0.2", "tzdata>=2026.6", "pillow>=12"]
# ///
"""Tests for scheduliser.py: the real command line, theme lookup and PNG renderer."""

from __future__ import annotations

import sys
from pathlib import Path

import pytest
from PIL import Image

import scheduliser

SKILL = Path(__file__).resolve().parent.parent
MEETINGS = SKILL / "resources/examples/meeting-week.yaml"


@pytest.fixture(autouse=True)
def _no_profiles(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    """Neither the machine's nor the repository's profile store may change the result."""
    # Not the HOME variable: WebKit hangs without a real home folder.
    monkeypatch.setattr(Path, "home", lambda: tmp_path / "home")
    monkeypatch.chdir(tmp_path)


def theme(mode: str = "light") -> dict[str, str]:
    return scheduliser.load_theme(None, mode)[0]


def test_cli_writes_three_files_in_the_named_profile(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    store = tmp_path / ".design-profiles/acme"
    store.mkdir(parents=True)
    css = scheduliser.FALLBACK.read_text(encoding="utf-8")
    (store / "theme.css").write_text(css.replace("--background: #faf8f9", "--background: #123456"), encoding="utf-8")
    out = tmp_path / "out"
    scheduliser.main([str(MEETINGS), "--out", str(out), "--profile", "acme", "--mode", "light"])
    assert sorted(p.name for p in out.iterdir()) == ["meeting-week.png", "meeting-week.svg", "meeting-week.txt"]
    assert "#123456" in (out / "meeting-week.svg").read_text(encoding="utf-8")
    assert Image.open(out / "meeting-week.png").convert("RGB").getpixel((0, 0)) == (0x12, 0x34, 0x56)
    printed = capsys.readouterr().out
    assert (out / "meeting-week.txt").read_text(encoding="utf-8") in printed
    assert "acme" in printed


def test_modes_restyle_and_default_comes_from_the_profile() -> None:
    assert theme("light") != theme("dark")
    assert scheduliser.load_theme(None, None)[0] == theme("dark")  # OsakaNights states --default-mode: dark


THEMES = sorted((SKILL.parent / "richdocs/resources/themes").glob("*/theme.css"))


@pytest.mark.parametrize("css", THEMES, ids=lambda p: p.parent.name)
@pytest.mark.parametrize("mode", ["light", "dark"])
def test_every_shipped_brand_draws_in_both_modes(tmp_path: Path, css: Path, mode: str) -> None:
    store = tmp_path / ".design-profiles/brand"
    store.mkdir(parents=True)
    (store / "theme.css").write_bytes(css.read_bytes())
    scheduliser.main([str(MEETINGS), "--out", str(tmp_path / "out"), "--profile", "brand", "--mode", mode])
    svg = (tmp_path / "out/meeting-week.svg").read_text(encoding="utf-8")
    assert scheduliser.load_theme("brand", mode)[0]["background"] in svg


def test_unknown_or_incomplete_profiles_fail(tmp_path: Path) -> None:
    with pytest.raises(SystemExit, match="'ghost'"):
        scheduliser.load_theme("ghost", None)
    (tmp_path / ".design-profiles/thin").mkdir(parents=True)
    (tmp_path / ".design-profiles/thin/theme.css").write_text(":root { --background: #fff; }", encoding="utf-8")
    with pytest.raises(SystemExit, match="does not define foreground"):
        scheduliser.load_theme("thin", None)


@pytest.mark.parametrize(
    ("colour", "expected"),
    [
        ("#FAF8F9", "#faf8f9"),
        ("#ffffff24", "#ffffff24"),
        ("rgb(92, 66, 149)", "#5c4295"),
        ("rgba(92, 66, 149, 0.5)", "#5c429580"),
        ("oklch(100% 6.4e-9 89.8 / 1)", "#ffffff"),
        ("oklch(1 0 0)", "#ffffff"),
        ("oklch(0 0 0)", "#000000"),
        ("oklch(0.627955 0.257683 29.2339)", "#ff0000"),  # CSS Color 4's value for sRGB red
    ],
)
def test_colours_become_hex(colour: str, expected: str) -> None:
    assert scheduliser.css_hex(colour) == expected


def test_unknown_colour_syntax_fails() -> None:
    with pytest.raises(SystemExit, match="rebeccapurple"):
        scheduliser.css_hex("rebeccapurple")


def test_a_missing_failing_or_hanging_browser_stops_with_the_reason(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    svg, png = tmp_path / "in.svg", tmp_path / "out.png"
    svg.write_text("<svg/>", encoding="utf-8")
    with pytest.raises(SystemExit, match=r"(?s)outside it.*no whole-number viewBox"):
        scheduliser.to_png(svg, png)
    stalled = tmp_path / "stall.ts"
    stalled.write_text("await Bun.sleep(60_000);", encoding="utf-8")
    monkeypatch.setattr(scheduliser, "RENDERER", stalled)
    monkeypatch.setattr(scheduliser, "PATIENCE", 0.5)
    with pytest.raises(SystemExit, match="did not answer"):
        scheduliser.to_png(svg, png)
    monkeypatch.setenv("PATH", str(tmp_path))
    with pytest.raises(SystemExit, match="needs Bun"):
        scheduliser.to_png(svg, png)
    assert not png.exists()


if __name__ == "__main__":
    sys.exit(pytest.main([__file__, *sys.argv[1:]]))
