"""Build the plugin preview: generated plugins checked outside the working tree."""

from __future__ import annotations

import io
import shutil
from contextlib import redirect_stdout
from pathlib import Path

from .sync_plugins import IGNORED, remove, sync

PREVIEW = Path("tmp/plugin-preview")
# Canonical sources are copied without what sync never publishes, such as node_modules.
SOURCES = ("skills", "hooks")
# Generated plugins and marketplaces are copied whole, so validation sees stale or symlinked entries.
PUBLISHED = ("plugins", ".claude-plugin", ".agents/plugins")


def build_preview(repo: Path) -> Path:
    """Copy the repository's plugin inputs into tmp/, rebuilt from scratch, then sync the copy."""
    preview = repo / PREVIEW
    remove(preview)
    for name in SOURCES:
        shutil.copytree(repo / name, preview / name, symlinks=True, ignore=shutil.ignore_patterns(*IGNORED))
    for name in PUBLISHED:
        shutil.copytree(repo / name, preview / name, symlinks=True)
    output = io.StringIO()
    with redirect_stdout(output):
        status = sync(False, preview)
    if status:
        raise RuntimeError(f"Plugin sync failed in {PREVIEW}:\n{output.getvalue().strip()}")
    print(f"Built the plugin preview in {PREVIEW}; the working tree is unchanged.")
    return preview
