"""Plugin manifests: one authored source, two derived harness manifests."""

from __future__ import annotations

import json
import re
from pathlib import Path

# Contributors edit a plugin's derived fields here and nowhere else.
AUTHORED = "plugin.json"
# Sync copies the authored FIELDS into these; every other field stays authored.
DERIVED = (".claude-plugin/plugin.json", ".codex-plugin/plugin.json")
FIELDS = ("version", "description")


def read_field(path: Path, field: str) -> str:
    return str(json.loads(path.read_text(encoding="utf-8"))[field])


def write_field(path: Path, field: str, value: str) -> None:
    text = path.read_text(encoding="utf-8")
    # Two-space indent marks the top-level key, leaving nested fields untouched.
    top_level = re.compile(rf'^(  "{field}":\s*)"(?:[^"\\]|\\.)*"', re.MULTILINE)
    encoded = json.dumps(value, ensure_ascii=False)
    # A function replacement keeps backslashes in the value literal.
    updated, count = top_level.subn(lambda match: match[1] + encoded, text)
    if count != 1:
        raise ValueError(f"{path} has {count} top-level {field} fields; expected 1")
    path.write_text(updated, encoding="utf-8")
