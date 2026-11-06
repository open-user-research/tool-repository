# How to Contribute a Tool to the OUR.ai Tool Repository

*Draft v0.2, WG-19.*

Thanks for sharing your work. This page explains what a tool needs before it is listed in the repository, how to fill in a tool card, and what happens during review.

## What counts as a tool

A tool is something reusable that does part of a research task when someone else runs it. That covers code (scripts, packages, notebooks) and AI configuration (skills, prompt packs, custom GPTs, agent definitions, MCP servers). Templates and playbooks that a person follows by hand go to WG-01 (Workflow templates) instead.

## How a tool moves through the repository

Tools travel left to right, as the [collaboration map](https://www.figma.com/board/77potS4DfwDSaHFjfMDLJu) shows. A builder submits a tool card through the WG-19 contribution process. The tool then goes through the repository review process, which WG-19 facilitates. Once it passes, it is published to the OUR.ai open repository, and the groups that help people find and use tools, starting with WG-07 (Tool directory), take it from there.

Review checks the card against standards set by WG-05 (Output evaluation), WG-06 (Reproducibility), WG-14 (Data privacy), WG-15 (Bias and fairness), WG-16 (Disclosure and consent), and WG-21 (Human in the loop). When a tool claims a formal evaluation, it is tested against WG-20's gold-standard datasets.

## How to contribute

1. Read the two short rules below: no company IP, and no real participant data.
2. Copy [`TOOL_CARD_TEMPLATE.md`](TOOL_CARD_TEMPLATE.md) and save it as `tools/your-tool-name.md`. See [`tools/uxr-synthesis-skills.md`](tools/uxr-synthesis-skills.md) and [`tools/survey-suitability-gate.md`](tools/survey-suitability-gate.md) for filled-in examples.
3. Fill in every required field (marked `★`). Short answers are fine. You can link to your own README instead of repeating it.
4. Add the license and credit lines described under "License and credit" below.
5. Submit the card by opening a Pull Request against this repository (or using the [Submit a Tool Card issue form](.github/ISSUE_TEMPLATE/submit-tool-card.yml)).
6. An automated check confirms all 16 required `★` fields are present, and a reviewer works through the reviewer checklist at the bottom of your card, including one check for each standards group, and may ask you questions.
7. Once the card is approved, the Pull Request is merged and the tool is published to the repository.

Two rules apply to every tool. These come from [How We Collaborate, Credit and Publish](https://docs.google.com/document/d/1DclwGyNjw0HTBs5ZGUxnzYTub4fUEM4b_yWAuzDMWKs/edit):

- **Keep company IP out.** That means no employer code, templates, confidential research, or internal data. If your tool started at work, contribute a generic version or rebuild it from scratch.
- **Use only fictional or synthetic data in samples and examples.** Real participant data never goes in a card or the repository.

## Template guide

The tool card has 27 fields, 16 of them required (`★`). The guide follows the card from top to bottom, in three parts: the header (2 fields), the "At a glance" table (13 fields), and the detail sections (12 fields). Two of the detail fields, bias risks and checking the output, share one heading on the card.

### Header

| Req. | Field | Guidance |
| --- | --- | --- |
| ★ | Name | The tool's name as people will search for it. Replaces `[Tool name]`. |
| ★ | Summary | One sentence in plain words: what it does and for whom. |

### At a glance

| Req. | Field | Guidance |
| --- | --- | --- |
| ★ | Research task | The step in the research process it supports, e.g. "coding interview transcripts," "drafting a screener," "cleaning survey exports." |
| ★ | Tool type | Claude skill, prompt pack, custom GPT, agent, script, notebook, MCP server, or other. |
| ★ | Author(s) | Name and a contact or profile link for each author. List everyone who materially contributed (see "License and credit"). |
|  | Link | Where the tool lives, plus any write-up, demo, or paper. |
| ★ | Model tested | The AI model and version the tool was built and checked on, e.g. "Claude Opus 5.5." Write "None" for tools that don't use a model. |
| ★ | Last checked | The date someone last confirmed it still works. |
| ★ | Evaluation | One of: Not evaluated / Informally tested by author / Evaluated against the WG-20 gold-standard datasets. For the last two, add a link or a note on what was tested. |
| ★ | Data it touches | None / researcher notes only / participant data (transcripts, recordings, survey responses). |
| ★ | Where data goes | Stays on your computer / sent to an AI model provider (name it) / sent to a third-party service (name it). |
| ★ | License | MIT for code; CC BY 4.0 for prompts, skills, and documentation. See "License and credit." |
| ★ | Permission to share | Confirm you have the right to contribute it, including when you built it at work. |
| ★ | Maintainer | The person responsible for keeping it working, plus a backup if possible. |
|  | Status | Active / Looking for a maintainer / Deprecated. |

### Detail sections

| Req. | Field | Guidance |
| --- | --- | --- |
| ★ | Intended use | Who it's for and the situation it was built for. |
| ★ | How to start | Setup steps and a first example to try. Someone new should be able to run it in under 15 minutes. Linking to your README is fine. |
| ★ | Known failure modes | Where it goes wrong, e.g. "invents quotes on long transcripts," "misses sarcasm." "None known" is a red flag for reviewers. |
|  | Out of scope | What it shouldn't be used for, e.g. "not for clinical interviews," "not a replacement for a second coder." |
|  | Sample input and output | A short example, using fictional or synthetic data only. |
|  | Bias risks | Participant groups, languages, or contexts where results may be skewed. Shares a heading with "Checking the output." |
|  | Checking the output | What a researcher should verify before trusting the results. |
|  | Sensitive data guidance | Steps to take before using it with real participants, e.g. "remove names first." |
|  | Also works with | Other models or tools it's known to work with. |
|  | How to credit | The credit line others should use when they reuse or adapt the tool (see below). |
|  | Reporting problems | Where to report a bug: a GitHub issue, a Circle thread, or an email. |
|  | Change log | Short notes on each version. |

## License and credit

Every tool needs a license and a visible credit line. The rules come from OUR.ai's [How We Collaborate, Credit and Publish](https://docs.google.com/document/d/1DclwGyNjw0HTBs5ZGUxnzYTub4fUEM4b_yWAuzDMWKs/edit) (short version) and the full [Collaboration, Attribution & Publication Framework](https://docs.google.com/document/d/1Yk6tkDeJM2MtuspWppPNANIbZV9MJYVyFj6SeQK2gS4/edit). The rule of thumb is CC BY 4.0 for content and MIT for code.

| What you're contributing | License | What to add |
| --- | --- | --- |
| Code, scripts, executable agents, MCP servers | [MIT](https://opensource.org/license/mit) (Apache 2.0 also accepted) | A `LICENSE` file with the MIT text, year, and copyright holders, plus this README line: "This project is licensed under the MIT License. See LICENSE for details." |
| Prompts, prompt packs, skills written as text, documentation | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | This license line: "© 2026 [names]. Developed through Open User Research (OUR.ai), WG-XX. Licensed under CC BY 4.0." For cross-WG work, leave out the WG number or name the groups. |
| A skill that bundles scripts | MIT for the scripts, CC BY 4.0 for the text | Both of the above. |
| Datasets and benchmarks | Case by case | Talk to WG-20 before submitting. |

Write the credit line in this form: `"Created by [names], with contributions from [names], through Open User Research Working Group XX."` Credit everyone who materially contributed to this tool, whether or not they are on the WG roster.

## Reviewer notes and checklist

Contributors leave the reviewer section at the bottom of the card blank. Reviewers fill it in using the 12 checks in [`TOOL_CARD_TEMPLATE.md`](TOOL_CARD_TEMPLATE.md).
