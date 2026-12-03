#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12"
# dependencies = ["pytest>=8.0", "pytest-cov>=4.0"]
# ///
"""Tests for themecheck.py: the gate that stops an unreadable theme.css shipping."""

from __future__ import annotations

import re
import sys
from argparse import Namespace
from pathlib import Path

import pytest

import themecheck
from md2html import Theme, load_theme


def test_contrast_matches_known_wcag_values() -> None:
    assert round(themecheck.contrast("#000000", "#ffffff"), 2) == 21.0
    assert round(themecheck.contrast("#ffc000", "#ffffff"), 2) == 1.64  # the yellow
    assert round(themecheck.contrast("#000000", "#ffc000"), 2) == 12.79


def test_roles_read_both_modes_as_hex() -> None:
    modes = themecheck.roles(load_theme("v2ai"))
    assert set(modes) == {"light", "dark"}
    for t in modes.values():
        assert all(re.fullmatch(r"#[0-9a-f]{6}([0-9a-f]{2})?", v) for v in t.values())


def test_link_falls_back_to_primary_as_the_viewer_does() -> None:
    css = load_theme("v2ai").css.replace("--link:", "--was-link:")
    modes = themecheck.roles(Theme(name="x", css=css))
    assert modes["light"]["link"] == modes["light"]["primary"]


def test_every_installed_theme_is_compliant() -> None:
    """The gate itself. A failure here means a shipped brand renders unreadable text."""
    for name in themecheck.available_themes():
        assert themecheck.check_theme(name, themecheck.roles(load_theme(name))) == []


def test_the_original_bug_would_now_be_caught() -> None:
    """REGRESSION: one colour doing three jobs shipped a yellow that cannot be text."""
    modes = themecheck.roles(load_theme("v2ai"))
    for t in modes.values():
        t["primary"] = t["link"] = "#ffc000"  # collapse the three roles
        t["primary-foreground"] = t["background"] = "#ffffff"
    failures = themecheck.check_theme("naive", modes)
    assert any("heading / link" in f for f in failures)
    assert any("text on primary fill" in f for f in failures)


def test_unreadable_graph_node_label_is_caught() -> None:
    modes = themecheck.roles(load_theme("osakanights"))
    modes["dark"]["cytoscape-node-color"] = modes["dark"][
        "cytoscape-node-background-color"
    ]
    failures = themecheck.check_theme("x", modes)
    assert failures and "graph node label" in failures[0]


def test_main_reports_and_exits_on_a_failing_theme(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    monkeypatch.chdir(tmp_path)
    bad = tmp_path / "tmp/richdocs/theme/bad"
    bad.mkdir(parents=True)
    css = load_theme("v2ai").css.replace(
        "--foreground: #1a1818;", "--foreground: #ffffff;", 1
    )
    (bad / "theme.css").write_text(css, encoding="utf-8")
    with pytest.raises(SystemExit) as err:
        themecheck.main(Namespace(theme="bad"))
    assert err.value.code == 1
    captured = capsys.readouterr()
    assert "[FAIL] bad" in captured.out
    assert "body text" in captured.out
    assert "contrast failure(s)" in captured.err


def test_main_exits_nonzero_on_an_unknown_theme() -> None:
    with pytest.raises(SystemExit, match="unknown theme"):
        themecheck.main(Namespace(theme="nope"))


def test_main_fails_when_no_theme_is_installed(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    monkeypatch.setattr(themecheck, "available_themes", list)
    with pytest.raises(SystemExit) as err:
        themecheck.main(Namespace(theme=None))
    assert err.value.code == 1
    assert "no themes installed" in capsys.readouterr().err


def test_main_passes_for_installed_themes(capsys: pytest.CaptureFixture[str]) -> None:
    themecheck.main(Namespace(theme=None))
    assert "theme(s) compliant" in capsys.readouterr().out


def test_build_parser_defaults() -> None:
    assert themecheck.build_parser().parse_args([]).theme is None


if __name__ == "__main__":  # pragma: no cover
    script_dir = str(Path(__file__).parent.resolve())
    base_args = [__file__, "-v", "--rootdir", script_dir, "-o", "addopts="]
    sys.exit(pytest.main(base_args + sys.argv[1:]))
