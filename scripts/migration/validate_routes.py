#!/usr/bin/env python3
"""Inventory public App Router route patterns without starting the app."""
from __future__ import annotations
import argparse, json, re
from pathlib import Path

def route_from_file(root: Path, file: Path) -> str:
    relative = file.relative_to(root).parent.parts
    parts = []
    for part in relative:
        if part.startswith("[") and part.endswith("]"): parts.append("{" + part[1:-1] + "}")
        elif part != "(public)": parts.append(part)
    return "/" + "/".join(parts)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(); parser.add_argument("--app", type=Path, default=Path("apps/platform/app")); parser.add_argument("--output", type=Path, required=True); args = parser.parse_args()
    routes = sorted({route_from_file(args.app, p) for p in args.app.rglob("page.tsx")})
    payload = {"generated_from": str(args.app), "routes": routes, "canonical_examples": {"course": "/courses/{slug}", "lesson": "/courses/{slug}/learn/{lessonSlug}", "project": "/projects/{slug}", "syntax": "/courses/{slug}/syntax/{referenceSlug}"}}
    args.output.parent.mkdir(parents=True, exist_ok=True); args.output.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    print(f"Inventoried {len(routes)} public App Router routes.")
