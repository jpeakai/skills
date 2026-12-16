"""Shared test configuration for richdocs skill scripts.

When tests run via __main__ (PEP-723 entry point), modules under test are
imported before pytest.main() starts coverage tracing. This conftest reloads
all modules after coverage activates so module-level statements are traced.
"""

from __future__ import annotations

import importlib
import sys
from pathlib import Path

import pytest

import md2html
import profile_resolver
import serve
import showcase
import stencil


@pytest.fixture(autouse=True, scope="session")
def _reload_for_coverage() -> None:
    """Reload modules under test so pytest-cov captures module-level code."""
    if "legends" in sys.modules:
        importlib.reload(sys.modules["legends"])
    if "structure" in sys.modules:
        importlib.reload(sys.modules["structure"])
    importlib.reload(serve)
    importlib.reload(stencil)
    importlib.reload(profile_resolver)
    importlib.reload(md2html)
    importlib.reload(showcase)


@pytest.fixture(autouse=True)
def _git_stops_at_tmp_path(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    """Keep git inside each test's tmp_path, wherever TMPDIR points.

    A tmp_path under a git work tree would otherwise let git climb to that
    repo and report that repository as the test's own.
    """
    monkeypatch.setenv("GIT_CEILING_DIRECTORIES", str(tmp_path.parent))
