# OUR.ai Tool Repository

This repository is the home for **Open User Research (OUR.ai)** tools for UX research, maintained by **WG-19 (Open-Source Tool Development & Maintenance)** in collaboration with the OUR.ai standards and evaluation groups.

Tools include Claude/Agent skills (`SKILL.md`), prompt packs, agents, scripts, notebooks, and MCP servers that perform part of a research task when someone else runs them.

---

## Using a Tool

1. Browse the tool cards in [`tools/`](tools/).
2. Check the **Data handling** section (`Data it touches` and `Where data goes`) before running any tool on real participant data.
3. Check **Model tested** and **Last checked** on the card. Tools can change behavior when underlying models change.
4. Found a problem? Report it where the card's **Reporting problems** field specifies, or open an issue in this repository.

## Contributing a Tool

See **[CONTRIBUTING.md](CONTRIBUTING.md)** for the full guide on what counts as a tool, how to complete a tool card, licensing and attribution requirements, and how the review checklist works.

Quick steps:
1. Read the two baseline rules: **no company IP** and **no real participant data** (use only fictional or synthetic examples).
2. Copy [`TOOL_CARD_TEMPLATE.md`](TOOL_CARD_TEMPLATE.md) to `tools/your-tool-name.md`.
3. Fill in all 16 required fields (marked `★`).
4. Open a Pull Request (or submit via the [Tool Card Submission issue template](.github/ISSUE_TEMPLATE/submit-tool-card.yml)). An automated check verifies that all required `★` fields are present before reviewer sign-off.

## Proposed Research Workflow Categories (MVP)

Tool cards will be organised by the research stage they support:

- `01-study-planning-design` — Research framing, method selection, and study design.
- `02-data-collection` — Gathering research data.
- `03-synthesis-analysis` — Analysing and synthesising research data.
- `04-reporting-storytelling` — Communicating findings and insights.
- `09-cross-stage` — Tools supporting two or more research stages.

Research methods (e.g. surveys, interviews, usability testing) will be used as searchable tags rather than separate folders.

These are proposed categories for the MVP. Existing tool cards remain in their current locations until the structure is implemented.

## Repository Structure

```text
tool-repository/
├── README.md                 # Overview and how to use tools in the repository
├── CONTRIBUTING.md           # WG-19 contribution guide (v0.2) and 12-item reviewer checklist
├── TOOL_CARD_TEMPLATE.md     # Blank 27-field tool card template (16 required ★ fields)
├── LICENSE                   # MIT License (code/scripts) + CC BY 4.0 notice (cards/docs)
├── .github/
│   └── workflows/
│       └── validate-tool-card.yml # Runs the validator on PRs that touch tool cards
├── tools/                    # Published and example tool cards
│   ├── uxr-synthesis-skills.md
│   └── survey-suitability-gate.md
└── scripts/
    └── validate_tool_card.py # Automated validator for required ★ fields
```

## License and Credit

- **Documentation, tool cards, prompts, and text skills:** © 2026 Open User Research (OUR.ai) contributors. Developed through Open User Research (OUR.ai), WG-19. Licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Code and scripts in this repository:** Licensed under the [MIT License](LICENSE).

Created by Kurt McCulloch, Dermina Vasc, and Gustavo Berumen, with contributions from Carl Pearson, through Open User Research Working Group 19.
