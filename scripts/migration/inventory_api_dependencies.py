#!/usr/bin/env python3
"""Inventory frontend API paths and classify static/browser/backend dependencies."""
from __future__ import annotations
import argparse, json, re
from pathlib import Path

PATH = re.compile(r'[`\"](/api/v1/[^`\"]+)')

def classify(path: str) -> str:
    if any(x in path for x in ("/me/", "/auth", "/admin", "/submissions", "/progress", "/enroll")): return "C: retain backend security"
    if any(x in path for x in ("/courses", "/languages", "/course-categories", "/projects", "/careers", "/learning-paths", "/syntax")): return "A: replace with static data"
    return "B: browser-local or review"

if __name__ == "__main__":
    parser = argparse.ArgumentParser(); parser.add_argument("--root", type=Path, default=Path("apps/platform")); parser.add_argument("--legacy", type=Path, default=Path("frontend")); parser.add_argument("--output", type=Path, required=True); args = parser.parse_args()
    rows = {}
    for root in (args.root, args.legacy):
        for file in (*root.rglob("*.ts"), *root.rglob("*.tsx")):
            text = file.read_text(encoding="utf-8", errors="ignore")
            for path in PATH.findall(text): rows.setdefault(path, {"path": path, "classification": classify(path), "sources": []})["sources"].append(str(file))
    payload = {"generated_at": "runtime", "dependencies": sorted(rows.values(), key=lambda row: row["path"])}
    args.output.parent.mkdir(parents=True, exist_ok=True); args.output.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    print(f"Inventoried {len(rows)} API path patterns.")
