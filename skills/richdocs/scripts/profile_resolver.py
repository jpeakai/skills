#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12"
# dependencies = []
# ///
"""Find a design profile and read its theme.css. Stdlib only.

A port of design-profiles' canonical profile_resolver.ts. This skill never imports
another skill's code, so it carries its own copy; the repository tests hold the two
to the same answers on the same theme.css (design-profiles DT-001).

A profile name resolves through five tiers, first hit wins:

    1  <project>/.design-profiles/<name>/theme.css
    2  ~/.design-profiles/<name>/theme.css
    3  <project>/.{codex,claude}/skills/<skill>/resources/profile/<name>/theme.css
    4  ~/.{codex,claude}/skills/<skill>/resources/profile/<name>/theme.css
    5  the consumer's own compiled fallback (resolve_profile returns None)

With no name, `.default-profile` (one line, in a `.design-profiles/` store) names
the profile, and that name resolves through the same tiers. A name that resolves
nowhere fails loudly.

The reader returns theme.css custom properties per mode: light is `:root`, dark is
`:root` then `.dark`, with `var()` references resolved. It computes nothing.
"""

from __future__ import annotations

import re
from pathlib import Path

STORE = ".design-profiles"
DEFAULT_FILE = ".default-profile"
THEME_FILE = "theme.css"
HARNESSES = (".codex", ".claude")

Vars = dict[str, str]


class ProfileError(SystemExit):
    """A profile that was asked for and cannot be used. Never a silent fallback."""


def candidate_dirs(name: str, skill: str, project: Path, home: Path) -> list[Path]:
    """Every directory tiers 1 to 4 would try for `name`, in precedence order."""
    tail = Path("skills") / skill / "resources" / "profile" / name
    return [
        project / STORE / name,
        home / STORE / name,
        *(project / h / tail for h in HARNESSES),
        *(home / h / tail for h in HARNESSES),
    ]


def default_profile_name(project: Path, home: Path) -> str | None:
    """The name a `.default-profile` file states, project store first. None when neither exists."""
    for root in (project, home):
        marker = root / STORE / DEFAULT_FILE
        if not marker.is_file():
            continue
        name = marker.read_text(encoding="utf-8").strip()
        if not name:
            raise ProfileError(f"error: {marker} is empty; it must name one profile")
        return name
    return None


def resolve_profile(
    name: str | None,
    skill: str,
    project: Path | None = None,
    home: Path | None = None,
) -> Path | None:
    """The theme.css for `name` (or the default profile), or None for tier 5."""
    project = Path.cwd() if project is None else project
    home = Path.home() if home is None else home
    source = DEFAULT_FILE if name is None else "--profile"
    chosen = default_profile_name(project, home) if name is None else name
    if chosen is None:
        return None
    tried = [d / THEME_FILE for d in candidate_dirs(chosen, skill, project, home)]
    for path in tried:
        if path.is_file():
            return path
    listing = "\n".join(f"  {p}" for p in tried)
    raise ProfileError(
        f"error: design profile '{chosen}' (from {source}) resolves nowhere. Tried:\n{listing}"
    )


# ── theme.css reader ────────────────────────────────────────────────────────
def _next(text: str, sep: str, start: int) -> int:
    """Index of the next separator outside parentheses and quotes, or -1."""
    depth = 0
    quote = ""
    for i in range(start, len(text)):
        ch = text[i]
        if quote:
            quote = "" if ch == quote else quote
        elif ch in "\"'":
            quote = ch
        elif ch == "(":
            depth += 1
        elif ch == ")":
            depth -= 1
        elif ch == sep and depth == 0:
            return i
    return -1


_DECL = re.compile(r"^--([\w-]+)\s*:\s*(.*)$", re.DOTALL)


def _block(css: str, selector: str) -> Vars:
    out: Vars = {}
    escaped = re.sub(r"([.:])", r"\\\1", selector)
    start = re.search(rf"(^|[}}\s;]){escaped}\s*\{{", css)
    if not start:
        return out
    i = start.end()
    end = _next(css, "}", i)
    body = css[i:] if end < 0 else css[i:end]
    i = 0
    while i < len(body):
        stop = _next(body, ";", i)
        decl = (body[i:] if stop < 0 else body[i:stop]).strip()
        m = _DECL.match(decl)
        if m:
            out[m.group(1)] = m.group(2).strip()
        if stop < 0:
            break
        i = stop + 1
    return out


_VAR = re.compile(r"var\(\s*--([\w-]+)\s*(?:,\s*([^()]*))?\)")


def _resolve_vars(vars_: Vars) -> Vars:
    def value(name: str, seen: tuple[str, ...]) -> str:
        if name in seen:
            raise ProfileError(f"error: var() cycle: {' -> '.join((*seen, name))}")
        if name not in vars_:
            raise ProfileError(f"error: var(--{name}) is not defined in theme.css")

        def sub(m: re.Match[str]) -> str:
            ref, fallback = m.group(1), m.group(2)
            if ref in vars_ or fallback is None:
                return value(ref, (*seen, name))
            return fallback.strip()

        return _VAR.sub(sub, vars_[name])

    return {name: value(name, ()) for name in vars_}


def read_theme(css: str, *, resolve: bool = True) -> dict[str, Vars]:
    """theme.css custom properties per mode: light is `:root`, dark is `:root` then `.dark`.

    With `resolve`, var() references are replaced by their values in that mode.
    """
    text = re.sub(r"/\*.*?\*/", "", css, flags=re.DOTALL)
    light = _block(text, ":root")
    dark = {**light, **_block(text, ".dark")}
    if resolve:
        return {"light": _resolve_vars(light), "dark": _resolve_vars(dark)}
    return {"light": light, "dark": dark}


def surface(vars_: Vars, name: str) -> Vars:
    """The variables of one canvas surface in one mode, without the `--<surface>-` prefix."""
    head = f"{name}-"
    return {k.removeprefix(head): v for k, v in vars_.items() if k.startswith(head)}
