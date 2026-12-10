"""Turn article titles into URL paths."""

import re


def _slug(title: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")


def path_for(title: str) -> str:
    """Return the URL path for an article title."""
    return "/articles/" + _slug(title)
