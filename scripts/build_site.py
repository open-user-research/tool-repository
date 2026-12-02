#!/usr/bin/env python3
"""Build the researcher-facing site's data file from tool cards and listing records.

Prototype. Reads each listing record in prototype/listings/, opens the tool card it
points to, and writes docs/data/catalog.json, which docs/app.js renders.

  Tool card       (written by the author)   -> what the tool is and how to use it
  Listing record  (written by WG-19)        -> tier, pinned release, scorecard

Run from the repository root:  python3 scripts/build_site.py
"""
import html
import json
import re
import subprocess
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LISTINGS = ROOT / "prototype" / "listings"
PIPELINE = ROOT / "prototype" / "pipeline.json"
OUT = ROOT / "docs" / "data" / "catalog.json"

EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+")


def inline(text):
    """Minimal inline Markdown to HTML: code, bold, italics, links."""
    text = EMAIL.sub("[email removed]", text)
    text = html.escape(text, quote=False)
    text = re.sub(r"`([^`]+)`", r"<code>\1</code>", text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<!\*)\*([^*]+)\*(?!\*)", r"<em>\1</em>", text)
    text = re.sub(r"\[([^\]]+)\]\((https?://[^)\s]+)\)",
                  r'<a href="\2" rel="noopener">\1</a>', text)
    return text


def block(md):
    """Paragraphs and bulleted or numbered lists to HTML."""
    out, items, kind = [], [], None

    def flush():
        nonlocal items, kind
        if items:
            out.append(f"<{kind}>" + "".join(f"<li>{i}</li>" for i in items) + f"</{kind}>")
        items, kind = [], None

    for line in md.strip().splitlines():
        s = line.strip()
        m_ul = re.match(r"^[-*]\s+(.*)", s)
        m_ol = re.match(r"^\d+\.\s+(.*)", s)
        if m_ul or m_ol:
            k = "ul" if m_ul else "ol"
            if kind and kind != k:
                flush()
            kind = k
            items.append(inline((m_ul or m_ol).group(1)))
        elif not s or s == "---":
            flush()
        else:
            flush()
            out.append(f"<p>{inline(s)}</p>")
    flush()
    return "".join(out)


def strip_md(text):
    text = EMAIL.sub("", text)
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)
    text = text.replace("**", "").replace("`", "")
    return re.sub(r"\s*\(\s*\)", "", text).strip()


def parse_card(path):
    raw = path.read_text(encoding="utf-8")
    # Author content stops where the reviewer section begins.
    raw = raw.split("<!-- TOOL CONTRIBUTORS, DO NOT EDIT BELOW THIS LINE. -->")[0]
    raw = raw.split("\n## Reviewer notes")[0]

    note = ""
    m = re.match(r"\s*\*(.+?)\*\s*\n", raw)
    if m:
        note = m.group(1).strip()

    title = re.search(r"^# (.+)$", raw, re.M).group(1).strip()
    after_title = raw.split(f"# {title}", 1)[1]
    summary = after_title.strip().split("\n\n")[0].strip()

    fields = {}
    for row in re.finditer(r"^\|\s*(★?)\s*\|\s*\*\*(.+?)\*\*\s*\|\s*(.*?)\s*\|\s*$", raw, re.M):
        fields[row.group(2).strip()] = strip_md(row.group(3))

    sections = {}
    parts = re.split(r"^## (.+)$", raw, flags=re.M)
    for name, body in zip(parts[1::2], parts[2::2]):
        name = name.replace("★", "").strip()
        if name == "At a glance":
            continue
        sections[name] = block(body)

    return {"title": title, "summary": strip_md(summary), "card_note": note,
            "fields": fields, "sections": sections}


def git(*args):
    try:
        return subprocess.check_output(["git", *args], cwd=ROOT, text=True).strip()
    except Exception:
        return None


def main():
    pipeline = json.loads(PIPELINE.read_text())
    tools = []
    for listing_path in sorted(LISTINGS.glob("*.json")):
        listing = json.loads(listing_path.read_text())
        card_path = ROOT / listing["card"]
        tool = parse_card(card_path)
        tool.update(listing)
        tool["slug"] = listing_path.stem
        tool["listing_path"] = str(listing_path.relative_to(ROOT))
        tools.append(tool)

    order = {"Scored": 0, "Screened": 1}
    tools.sort(key=lambda t: (order.get(t["tier"], 9), t["title"]))

    catalog = {
        "built_at": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
        "commit": git("rev-parse", "--short", "HEAD"),
        "branch": git("rev-parse", "--abbrev-ref", "HEAD"),
        "tools": tools,
        **pipeline,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(catalog, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {OUT.relative_to(ROOT)}: {len(tools)} tools, "
          f"{len(pipeline['coming'])} coming soon, {len(pipeline['guides'])} guides")


if __name__ == "__main__":
    main()
