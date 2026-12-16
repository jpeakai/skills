"""Reload the modules under test after coverage tracing starts.

A PEP-723 test file imports its target before ``pytest.main()`` activates
coverage, so module-level statements (imports, constants, decorators) are
already executed and show as uncovered. Reloading here re-executes them under
the tracer.
"""

from __future__ import annotations

import importlib
from pathlib import Path

import pytest

import adr_validate


@pytest.fixture(scope="session", autouse=True)
def _reload_for_coverage() -> None:
    importlib.reload(adr_validate)


@pytest.fixture(autouse=True)
def _git_stops_at_tmp_path(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    """Keep git inside each test's tmp_path, wherever TMPDIR points.

    A tmp_path under a git work tree would otherwise let git climb to that
    repo and report that repository as the test's own.
    """
    monkeypatch.setenv("GIT_CEILING_DIRECTORIES", str(tmp_path.parent))
