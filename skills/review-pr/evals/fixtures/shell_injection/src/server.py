"""A small HTTP endpoint for exporting user data."""

import subprocess
from urllib.parse import parse_qs


def handle(query_string: str) -> str:
    params = parse_qs(query_string)
    name = params.get("name", ["export"])[0]
    subprocess.run(f"tar -czf exports/{name}.tgz data/", shell=True, check=True)
    return f"exported {name}"
