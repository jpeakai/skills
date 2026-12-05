"""Put this directory on ``sys.path`` so the cases can share ``_concise.py``.

The eval plugin imports each ``eval_*.py`` without making its directory importable.
"""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
