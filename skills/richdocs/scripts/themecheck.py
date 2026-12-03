#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12"
# dependencies = []
# ///
"""Contrast gate for theme.css themes. Fails loudly; never "fixes" a theme silently.

This exists because a theme once shipped that was contrast-clean and completely
off-brand: V2 AI's accent is a bright yellow, but one token was used for BOTH
heading/link text AND button fills. Yellow is 1.64:1 on white, so it cannot be
text. Faced with an impossible token, the theme quietly substituted a cyan that
V2 does not own, and every check passed, because nothing was checking the thing
that mattered.

Two lessons are encoded here:

1. **The brand colour has three jobs** and they must be separate variables:
   - `--primary`            the FILL (buttons, active states, rules). No text-contrast duty.
   - `--primary-foreground` the text that sits ON that fill.
   - `--link`               the TEXT-SAFE brand colour (headings, links). Falls back to `--primary`.
2. **Check the pairings the CSS actually renders**, not a plausible-looking list.
   Each row below names the real rule it guards.

Each theme is a theme.css (ADR-042), read per mode. The gate checks the text this
skill renders. The chart palette (series, ramps, diverging poles) is the
producer's decision and its own gate (design-profiles DT-004, DT-014 to DT-016),
so it is not re-judged here.
"""

from __future__ import annotations

import argparse
import sys

import profile_resolver
from md2html import THEMES_DIR, Theme, available_themes, css_hex, load_theme

AA_TEXT = 4.5  # WCAG AA, normal-size text

Roles = dict[str, str]


def _lin(c: float) -> float:
    c /= 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def luminance(hex_colour: str) -> float:
    h = hex_colour.lstrip("#")
    r, g, b = (int(h[i : i + 2], 16) for i in (0, 2, 4))
    return 0.2126 * _lin(r) + 0.7152 * _lin(g) + 0.0722 * _lin(b)


def contrast(a: str, b: str) -> float:
    hi, lo = sorted((luminance(a), luminance(b)), reverse=True)
    return (hi + 0.05) / (lo + 0.05)


# (label, fg variable, bg variable, the CSS rule this guards)
CHECKS: list[tuple[str, str, str, str]] = [
    ("body text", "foreground", "background", "body { color: --foreground }"),
    ("body on card", "foreground", "card", "card/table/pre"),
    ("muted text", "muted-foreground", "background", "captions, .sc-eyebrow"),
    ("heading / link", "link", "background", "h2, main a { color: --link }"),
    ("link on card", "link", "card", "links inside a card"),
    ("text on primary fill", "primary-foreground", "primary", "buttons, active tab"),
    ("status good", "status-good", "background", "status text (never colour alone)"),
    (
        "status warning",
        "status-warning",
        "background",
        "status text (never colour alone)",
    ),
    ("status danger", "destructive", "background", "status text (never colour alone)"),
    (
        "graph node label",
        "cytoscape-node-color",
        "cytoscape-node-background-color",
        "viz/rich-cytoscape",
    ),
]


def roles(theme: Theme) -> dict[str, Roles]:
    """Each mode's checked variables as hex, `--link` falling back as the viewer does."""
    out: dict[str, Roles] = {}
    for mode, v in profile_resolver.read_theme(theme.css).items():
        v = {**v, "link": v.get("link", v["primary"])}
        out[mode] = {name: css_hex(v[name]) for check in CHECKS for name in check[1:3]}
    return out


def check_theme(name: str, modes: dict[str, Roles]) -> list[str]:
    """Return a list of failure lines. Empty means the theme is compliant."""
    failures: list[str] = []
    for mode, t in modes.items():
        for label, fg, bg, rule in CHECKS:
            got = contrast(t[fg], t[bg])
            if got < AA_TEXT:
                failures.append(
                    f"{name}/{mode}: {label}: {t[fg]} on {t[bg]} = {got:.2f}:1 "
                    f"(needs {AA_TEXT}) · guards `{rule}`"
                )
    return failures


def main(args: argparse.Namespace) -> None:
    names = [args.theme] if args.theme else available_themes()
    if not names:
        print(f"error: no themes installed under {THEMES_DIR}", file=sys.stderr)
        raise SystemExit(1)

    all_failures: list[str] = []
    for name in names:
        failures = check_theme(name, roles(load_theme(name)))
        print(f"[{'FAIL' if failures else 'pass'}] {name}")
        for line in failures:
            print(f"       {line}")
        all_failures += failures

    if all_failures:
        print(
            f"\n{len(all_failures)} contrast failure(s). "
            "Fix the seed.css and rebuild; do NOT loosen the check.",
            file=sys.stderr,
        )
        raise SystemExit(1)
    print(f"\nall {len(names)} theme(s) compliant")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="themecheck.py",
        description="Fail if any theme.css renders text that cannot be read.",
    )
    parser.add_argument("--theme", help="Check one theme (default: all installed)")
    return parser


if __name__ == "__main__":  # pragma: no cover
    main(build_parser().parse_args())
