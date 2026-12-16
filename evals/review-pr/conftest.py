"""Make ``_review.py`` and the skill's merge script importable, and keep fixtures out of collection.

The eval plugin imports each ``eval_*.py`` without making its directory importable.
A fixture holds a seeded repository whose own tests are review material, not this suite's tests.
"""

from __future__ import annotations

import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(HERE.parents[1] / "skills" / "review-pr" / "scripts"))

collect_ignore_glob = ["fixtures/*"]
