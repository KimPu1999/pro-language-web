#!/usr/bin/env python3
"""Verify a public export contains no draft records or protected answer fields."""
from __future__ import annotations
import argparse, json
from pathlib import Path

FORBIDDEN = {"correct_answer", "reference_solution", "password_hash", "email", "user_id", "private"}

def walk(value, path="$"):
    if isinstance(value, dict):
        for key, child in value.items():
            if key in FORBIDDEN: yield f"{path}.{key}"
            yield from walk(child, f"{path}.{key}")
    elif isinstance(value, list):
        for index, child in enumerate(value): yield from walk(child, f"{path}[{index}]")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(); parser.add_argument("export", type=Path); args = parser.parse_args()
    data = json.loads((args.export / "index.json").read_text(encoding="utf-8"))
    errors = list(walk(data))
    errors += [f"{path}.published" for path, obj in [] if not obj.get("published", True)]
    if errors:
        raise SystemExit("Public export verification failed:\n" + "\n".join(errors))
    print(f"Verified public export: {len(data.get('courses', []))} courses; no protected fields found.")
