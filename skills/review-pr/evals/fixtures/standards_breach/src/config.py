"""Load the tool's configuration."""

import json
from pathlib import Path


def load(root: Path) -> dict[str, object]:
    """Return the parsed config.json from the repository root."""
    try:
        return json.loads((root / "config.json").read_text(encoding="utf-8"))
    except FileNotFoundError:
        return {}
