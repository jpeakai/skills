"""Plugin manifests: one authored version source, two derived harness manifests."""

from __future__ import annotations

import json
import re
from pathlib import Path

# Contributors bump a plugin's version here and nowhere else.
AUTHORED = "plugin.json"
# Sync copies the authored version into these; every other field stays authored.
DERIVED = (".claude-plugin/plugin.json", ".codex-plugin/plugin.json")
# Two-space indent marks the top-level key, leaving nested "version" fields untouched.
TOP_LEVEL_VERSION = re.compile(r'^(  "version":\s*")([^"]*)(")', re.MULTILINE)


def read_version(path: Path) -> str:
    return str(json.loads(path.read_text(encoding="utf-8"))["version"])


def write_version(path: Path, version: str) -> None:
    text = path.read_text(encoding="utf-8")
    updated, count = TOP_LEVEL_VERSION.subn(rf"\g<1>{version}\g<3>", text)
    if count != 1:
        raise ValueError(f"{path} has {count} top-level version fields; expected 1")
    path.write_text(updated, encoding="utf-8")
