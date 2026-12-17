#!/usr/bin/env python3
"""Turn a submitted "Scorecard review" issue form into a listing-record update.

Reads the issue body from the ISSUE_BODY environment variable (or a file path given
as the first argument), plus ISSUE_NUMBER and ISSUE_AUTHOR. Updates
prototype/listings/<tool>.json in place and prints a one-line summary.
Exits with status 1 and a readable message if the form can't be applied.

Run from the repository root.
"""
import json
import os
import re
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LISTINGS = ROOT / "prototype" / "listings"

LABELS = {
    "Tool ID": "tool",
    "Version tested": "version",
    "Model tested": "model",
    "Gold-standard dataset used": "gold_dataset",
    "Gold-standard result": "gold_result",
    "Gold-standard level": "gold_level",
    "Gold-standard note": "gold_note",
    "Basics result": "wg19_result",
    "Basics level": "wg19_level",
    "Basics note": "wg19_note",
    "Output quality result": "quality_result",
    "Output quality level": "quality_level",
    "Output quality note": "quality_note",
    "Data privacy result": "privacy_result",
    "Data privacy level": "privacy_level",
    "Data privacy note": "privacy_note",
    "Standards groups consulted": "consults",
    "Decision": "decision",
}
LEVELS = {"good": "good", "mixed": "mixed", "low": "low", "no dataset yet": "na"}


class FormError(Exception):
    pass


def parse_form(body):
    """GitHub renders issue forms as '### Label' headings followed by the answer."""
    values = {}
    for label, answer in re.findall(r"^###\s+(.+?)\s*$\n(.*?)(?=^###\s|\Z)", body, re.M | re.S):
        key = LABELS.get(label.strip())
        if not key:
            continue
        answer = answer.strip()
        if answer in ("_No response_", "None"):
            answer = ""
        values[key] = answer
    return values


def dimension(v, key, required=True):
    result = v.get(f"{key}_result", "").strip()
    level_raw = v.get(f"{key}_level", "").strip().lower()
    level = LEVELS.get(level_raw)
    if level == "na" and not result:
        result = "No dataset yet"
    if required and (not result or not level):
        raise FormError(f"The {key} result and level are both required.")
    note = re.sub(r"\s+", " ", v.get(f"{key}_note", "")).strip()
    if key == "gold" and v.get("gold_dataset") and level != "na":
        note = f"{note} Dataset: {v['gold_dataset']}.".strip()
    return {"result": result, "level": level, "note": note}


def apply(body, number=None, author=None, today=None):
    v = parse_form(body)
    slug = v.get("tool", "").strip().strip("`").lower()
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", slug or ""):
        raise FormError("Tool ID is missing or isn't a valid ID (lowercase letters, numbers and hyphens).")
    path = LISTINGS / f"{slug}.json"
    if not path.exists():
        known = ", ".join(sorted(p.stem for p in LISTINGS.glob("*.json")))
        raise FormError(f"No listed tool has the ID '{slug}'. Listed tools: {known}.")

    listing = json.loads(path.read_text())
    pinned = (listing.get("pinned") or {}).get("version", "")
    if v.get("version") and pinned and v["version"].strip() != pinned:
        raise FormError(f"Version tested ({v['version']}) doesn't match the pinned version ({pinned}). "
                        "Test the pinned version, or ask a steward to re-pin first.")

    decision = v.get("decision", "")
    if decision != "Publish scorecard":
        return slug, None, f"Decision is '{decision or 'not given'}', so the listing record is unchanged."

    listing["tier"] = "Scored"
    listing["scored"] = {
        "by": f"@{author}" if author else "WG-19 reviewer",
        "date": (today or date.today()).isoformat(),
        "model": v.get("model", "").strip(),
        "version": v.get("version", "").strip(),
        "issue": int(number) if number else None,
    }
    if v.get("consults"):
        listing["scored"]["consults"] = re.sub(r"\s+", " ", v["consults"]).strip()
    listing["scores"] = {
        "wg19": dimension(v, "wg19"),
        "gold": dimension(v, "gold"),
        "quality": dimension(v, "quality"),
        "privacy": dimension(v, "privacy"),
    }
    path.write_text(json.dumps(listing, indent=2, ensure_ascii=False) + "\n")
    s = listing["scores"]
    summary = (f"{slug}: Scored. Basics {s['wg19']['result']}, gold-standard {s['gold']['result']}, "
               f"output quality {s['quality']['result']}, data privacy {s['privacy']['result']}.")
    return slug, path, summary


def main():
    body = Path(sys.argv[1]).read_text() if len(sys.argv) > 1 else os.environ.get("ISSUE_BODY", "")
    try:
        slug, path, summary = apply(body, os.environ.get("ISSUE_NUMBER"), os.environ.get("ISSUE_AUTHOR"))
    except FormError as e:
        print(f"::error::{e}")
        print(e, file=sys.stderr)
        sys.exit(1)
    print(summary)
    gh_out = os.environ.get("GITHUB_OUTPUT")
    if gh_out:
        with open(gh_out, "a") as f:
            f.write(f"slug={slug}\nchanged={'true' if path else 'false'}\nsummary={summary}\n")


if __name__ == "__main__":
    main()
