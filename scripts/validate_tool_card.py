#!/usr/bin/env python3
"""
Automated check for WG-19 Tool Cards in tools/*.md.
Verifies that all 16 required (★) fields are present and non-empty.
"""

import re
import sys
from pathlib import Path

REQUIRED_TABLE_FIELDS = [
    "Research task",
    "Tool type",
    "Author(s)",
    "Model tested",
    "Last checked",
    "Evaluation",
    "Data it touches",
    "Where data goes",
    "License",
    "Permission to share",
    "Maintainer",
]

REQUIRED_SECTIONS = [
    "Intended use",
    "How to start",
    "Known failure modes",
]


def is_empty_value(val: str) -> bool:
    cleaned = val.strip()
    if not cleaned:
        return True
    if re.fullmatch(r"\[\s*\]", cleaned) or re.fullmatch(r"\\\[\s*\\\]", cleaned):
        return True
    if cleaned.lower() in {"[tool name]", "[one sentence: what it does and for whom.]"}:
        return True
    return False


def validate_card(path: Path) -> list[str]:
    errors = []
    text = path.read_text(encoding="utf-8")
    lines = text.splitlines()

    # 1. Check H1 Name and Summary line
    h1_idx = None
    for i, line in enumerate(lines):
        if line.startswith("# "):
            h1_idx = i
            title = line[2:].strip()
            if is_empty_value(title):
                errors.append("Missing required header field ★ Name (H1 title is placeholder or empty).")
            break
    if h1_idx is None:
        errors.append("Missing required header field ★ Name (no `# Title` heading found).")
    else:
        summary_lines = []
        for line in lines[h1_idx + 1 :]:
            if line.startswith("## "):
                break
            if line.strip() and not line.strip().startswith("*"):
                summary_lines.append(line.strip())
        if not summary_lines or is_empty_value(" ".join(summary_lines)):
            errors.append("Missing required header field ★ Summary (one-sentence summary under H1).")

    # 2. Check 11 required table fields
    for field in REQUIRED_TABLE_FIELDS:
        pattern = re.compile(
            rf"\|\s*★\s*\|\s*\*\*{re.escape(field)}\*\*\s*\|\s*(.*?)\s*\|",
            re.IGNORECASE,
        )
        m = pattern.search(text)
        if not m:
            errors.append(f"Missing required table row for ★ {field}.")
        elif is_empty_value(m.group(1)):
            errors.append(f"Required table field ★ {field} is empty or still set to `[ ]`.")

    # 3. Check 3 required detail sections
    for sec in REQUIRED_SECTIONS:
        sec_pattern = re.compile(rf"^##\s+{re.escape(sec)}.*$", re.IGNORECASE | re.MULTILINE)
        m = sec_pattern.search(text)
        if not m:
            errors.append(f"Missing required detail section `## {sec} ★`.")
            continue
        rest = text[m.end() :]
        next_sec = re.search(r"^##\s+", rest, re.MULTILINE)
        body = rest[: next_sec.start()].strip() if next_sec else rest.strip()
        if is_empty_value(body):
            errors.append(f"Required detail section `## {sec} ★` is empty or still set to `[ ]`.")

    return errors


def main():
    targets = [Path(p) for p in sys.argv[1:]] if len(sys.argv) > 1 else sorted(Path("tools").glob("*.md"))
    if not targets:
        print("No tool cards found to validate.")
        return 0

    any_failed = False
    for card in targets:
        errs = validate_card(card)
        if errs:
            any_failed = True
            print(f"FAIL: {card}")
            for e in errs:
                print(f"  - {e}")
        else:
            print(f"PASS: {card} (all 16 required ★ fields complete)")

    return 1 if any_failed else 0


if __name__ == "__main__":
    sys.exit(main())
