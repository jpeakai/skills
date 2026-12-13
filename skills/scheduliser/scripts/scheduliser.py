#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12"
# dependencies = ["pyyaml>=6.0.2", "tzdata>=2026.6"]
# ///
"""Turn one schedule file into an SVG, a PNG of that SVG and a text version to paste into a message.

    scheduliser.py SCHEDULE.yaml [--out DIR] [--profile NAME] [--mode light|dark]
                   [--view week|month|months|timeline]

Writes SCHEDULE.svg, SCHEDULE.png and SCHEDULE.txt beside the input, or into DIR, and prints the text.
"""

from __future__ import annotations

import argparse
import math
import re
import shutil
import subprocess
from collections.abc import Sequence
from pathlib import Path

import profile_resolver
import schedule
import views

SKILL = "scheduliser"
FALLBACK = Path(__file__).resolve().parent.parent / "resources/themes/osakanights/theme.css"
RENDERER = Path(__file__).resolve().parent / "svg_to_png.ts"
PATIENCE = 30  # seconds; a sandboxed browser can hang instead of failing
SANDBOX = "a sandbox may be blocking the browser, so run this command again outside it"
FONTS = ("font-sans", "font-heading")
ROLES = (
    "background", "foreground", "card", "muted", "muted-foreground", "primary", "primary-subtle", "primary-border",
    "border", "border-strong", "destructive", "status-warning",
)  # fmt: skip


# ── Theme ───────────────────────────────────────────────────────────────────
def _byte(value: float) -> str:
    return f"{round(min(1.0, max(0.0, value)) * 255):02x}"


def _srgb(linear: float) -> float:
    linear = min(1.0, max(0.0, linear))
    return linear * 12.92 if linear <= 0.0031308 else 1.055 * linear ** (1 / 2.4) - 0.055  # noqa: PLR2004 - sRGB


def _number(text: str, scale: float = 1) -> float:
    return float(text[:-1]) / 100 if text.endswith("%") else float(text) / scale


def css_hex(text: str) -> str:
    """A theme.css colour as #rrggbb or #rrggbbaa, the forms the richdocs reader also accepts.

    Most SVG editors draw oklch() as black, without an error.
    """
    value = text.strip().lower()
    if re.fullmatch(r"#[\da-f]{6}([\da-f]{2})?", value):
        return value
    match = re.fullmatch(r"(oklch|rgba?)\(([^()]+)\)", value)
    if not match:
        raise SystemExit(f"error: theme.css colour '{text}' is not #rrggbb, rgb() or oklch()")
    first, second, third, *alpha = re.split(r"[\s,/]+", match[2].strip())
    if match[1] == "oklch":
        solid = _oklch(_number(first), _number(second), _number(third))
    else:
        solid = "#" + "".join(_byte(_number(part, 255)) for part in (first, second, third))
    return solid + (_byte(_number(alpha[0])) if alpha and _number(alpha[0]) < 1 else "")


def _oklch(light: float, chroma: float, hue: float) -> str:
    a, b = chroma * math.cos(math.radians(hue)), chroma * math.sin(math.radians(hue))
    l_ = (light + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m_ = (light - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s_ = (light - 0.0894841775 * a - 1.291485548 * b) ** 3
    channels = (
        4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
        -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
        -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
    )
    return "#" + "".join(_byte(_srgb(c)) for c in channels)


def load_theme(profile: str | None, mode: str | None) -> tuple[dict[str, str], str]:
    """The colours and fonts to draw with, and a line saying where they came from."""
    path = profile_resolver.resolve_profile(profile, SKILL) or FALLBACK
    modes = profile_resolver.read_theme(path.read_text(encoding="utf-8"))
    mode = mode or modes["light"].get("default-mode", "light")
    values = modes[mode]
    if missing := [role for role in (*ROLES, *FONTS) if role not in values]:
        raise SystemExit(f"error: {path} does not define {', '.join(missing)}; rebuild it with design-profiles")
    colours = {role: css_hex(values[role]) for role in ROLES}
    return colours | {font: values[font] for font in FONTS}, f"{path} ({mode})"


# ── PNG ─────────────────────────────────────────────────────────────────────
def to_png(svg: Path, png: Path) -> None:
    """Screenshot the SVG with the headless browser built into Bun."""
    if not (bun := shutil.which("bun")):
        raise SystemExit("error: the PNG needs Bun 1.3.12 or newer on the PATH; see https://bun.com")
    try:
        done = subprocess.run(
            [bun, str(RENDERER), str(svg), str(png)], capture_output=True, text=True, check=False, timeout=PATIENCE
        )
    except subprocess.TimeoutExpired:
        raise SystemExit(f"error: the browser did not answer within {PATIENCE} seconds; {SANDBOX}") from None
    if done.returncode:
        raise SystemExit(f"error: Bun could not draw the PNG; {SANDBOX}\n{done.stderr.strip()}")


def main(argv: Sequence[str] | None = None) -> None:
    parser = argparse.ArgumentParser(prog="scheduliser.py", description=(__doc__ or "").split("\n\n", 1)[0])
    parser.add_argument("schedule", metavar="SCHEDULE.yaml", type=Path, help="The schedule file, in YAML or JSON.")
    parser.add_argument("--out", metavar="DIR", type=Path, help="Where to write; beside the schedule file by default.")
    parser.add_argument("--profile", metavar="NAME", help="Design profile to draw with; unknown names fail.")
    parser.add_argument("--mode", choices=("light", "dark"), help="Colour mode; the profile's own default if omitted.")
    parser.add_argument("--view", choices=tuple(views.VIEWS), help="Layout; the most detailed that fits if omitted.")
    args = parser.parse_args(argv)

    plan = schedule.load(args.schedule)
    theme, source = load_theme(args.profile, args.mode)
    svg = views.draw(plan, theme, args.view)
    text = schedule.as_text(plan)

    out: Path = args.out or args.schedule.parent
    out.mkdir(parents=True, exist_ok=True)
    stem = out / args.schedule.stem
    written = [stem.with_name(f"{stem.name}.{kind}") for kind in ("svg", "png", "txt")]
    written[0].write_text(svg, encoding="utf-8")
    written[2].write_text(text, encoding="utf-8")
    to_png(written[0], written[1])
    print(text)
    print(f"Theme: {source}")
    print("\n".join(f"Wrote {path}" for path in written))


if __name__ == "__main__":
    main()
