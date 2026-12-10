from src.titles import path_for


def test_spaces_become_dashes() -> None:
    assert path_for("Hello World") == "/articles/hello-world"


def test_punctuation_collapses_to_one_dash() -> None:
    assert path_for("  What's New?  Part 2 ") == "/articles/what-s-new-part-2"
