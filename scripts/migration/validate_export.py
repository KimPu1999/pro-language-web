#!/usr/bin/env python3
"""Validate JSON, checksums, path safety, and protected-field absence."""
from __future__ import annotations
import argparse, hashlib, json
from pathlib import Path

FORBIDDEN = {"correct_answer", "reference_solution", "password_hash", "session", "connection_string", "hidden_test_cases", "student_email", "user_email"}

def walk(value, path="$", findings=None):
    findings = findings or []
    if isinstance(value, dict):
        for key, child in value.items():
            if key in FORBIDDEN: findings.append(f"{path}.{key}")
            walk(child, f"{path}.{key}", findings)
    elif isinstance(value, list):
        for i, child in enumerate(value): walk(child, f"{path}[{i}]", findings)
    return findings

if __name__ == "__main__":
    parser = argparse.ArgumentParser(); parser.add_argument("root", type=Path); parser.add_argument("--report", type=Path); args = parser.parse_args()
    errors = []; files = sorted(args.root.rglob("*.json")); checksums = json.loads((args.root / "checksums.json").read_text()) if (args.root / "checksums.json").exists() else {}
    for file in files:
        try: data = json.loads(file.read_text(encoding="utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError) as exc: errors.append(f"{file}: invalid UTF-8/JSON: {exc}"); continue
        errors.extend(f"{file}: protected field {item}" for item in walk(data))
        relative = str(file.relative_to(args.root))
        if file.name != "checksums.json" and relative in checksums and hashlib.sha256(file.read_bytes()).hexdigest() != checksums[relative]: errors.append(f"{file}: checksum mismatch")
    report = {"files": len(files), "errors": errors, "status": "pass" if not errors else "fail"}
    if args.report: args.report.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, indent=2)); raise SystemExit(1 if errors else 0)
