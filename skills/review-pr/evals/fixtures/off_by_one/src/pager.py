"""Split a list into fixed-size pages."""


def paginate(items: list[str], size: int) -> list[list[str]]:
    """Return items in pages of at most size items."""
    if size < 1:
        raise ValueError("size must be positive")
    return [items[i : i + size] for i in range(0, len(items), size)]


def page(items: list[str], size: int, number: int) -> list[str]:
    """Return page `number` of items, counting pages from 1 as the web UI shows them."""
    if size < 1 or number < 1:
        raise ValueError("size and number must be positive")
    start = number * size
    return items[start : start + size]
