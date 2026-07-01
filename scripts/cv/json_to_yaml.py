#!/usr/bin/env python3
"""Convert a JSON CV/profile file into a YAML 1.2 compatible subset.

This script intentionally uses only the Python standard library so it can run
in the current repo without adding a YAML dependency. The emitted YAML uses a
strict JSON-compatible subset:

- keys are double-quoted
- string values are double-quoted
- nested objects and arrays are indented with two spaces

That keeps the output easy to parse with any normal YAML parser later.
"""

from __future__ import annotations

import argparse
import json
import pathlib
import sys
from typing import Any


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", help="Path to the source JSON file.")
    parser.add_argument(
        "-o",
        "--output",
        help="Path to write the YAML output. Defaults to stdout.",
    )
    return parser.parse_args()


def is_scalar(value: Any) -> bool:
    return not isinstance(value, (dict, list))


def is_inline(value: Any) -> bool:
    return is_scalar(value) or value == {} or value == []


def format_scalar(value: Any) -> str:
    if value is None:
        return "null"
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        return str(value)
    return json.dumps(str(value), ensure_ascii=False)


def emit_yaml(value: Any, indent: int = 0) -> str:
    pad = "  " * indent

    if isinstance(value, dict):
        if not value:
            return "{}"

        lines: list[str] = []
        for key, item in value.items():
            rendered_key = json.dumps(str(key), ensure_ascii=False)
            if is_inline(item):
                lines.append(f"{pad}{rendered_key}: {format_scalar(item)}")
            else:
                lines.append(f"{pad}{rendered_key}:")
                lines.append(emit_yaml(item, indent + 1))
        return "\n".join(lines)

    if isinstance(value, list):
        if not value:
            return "[]"

        lines = []
        for item in value:
            if is_inline(item):
                lines.append(f"{pad}- {format_scalar(item)}")
            else:
                lines.append(f"{pad}-")
                lines.append(emit_yaml(item, indent + 1))
        return "\n".join(lines)

    return f"{pad}{format_scalar(value)}"


def main() -> int:
    args = parse_args()
    input_path = pathlib.Path(args.input).expanduser().resolve()
    if not input_path.exists():
        raise SystemExit(f"input file not found: {input_path}")

    try:
        payload = json.loads(input_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        raise SystemExit(f"invalid JSON in {input_path}: {exc}") from exc

    yaml_text = emit_yaml(payload).rstrip() + "\n"

    if args.output:
        output_path = pathlib.Path(args.output).expanduser().resolve()
        output_path.parent.mkdir(parents=True, exist_ok=True)
        output_path.write_text(yaml_text, encoding="utf-8")
    else:
        sys.stdout.write(yaml_text)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
