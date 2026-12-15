"""Reload the modules under test after coverage tracing starts.

A PEP-723 test file imports its target before ``pytest.main()`` activates
coverage, so module-level statements show as uncovered. Reloading here
re-executes them under the tracer.
"""

from __future__ import annotations

import importlib
import sys

import pytest


@pytest.fixture(scope="session", autouse=True)
def _reload_for_coverage() -> None:
    for name in ("profile_resolver", "schedule", "drawing", "month", "views", "scheduliser"):
        if name in sys.modules:
            importlib.reload(sys.modules[name])
