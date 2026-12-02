*Draft card written by WG-19 from the WG-01 Playbook draft (Chapter III, step B4), for the site prototype. Not yet reviewed by the authors.*

# Claim Map and Deviant-Case Prompts

Prompts that turn coded data into findings a reader can check: every claim mapped to its evidence and case count, and a sweep for cases that contradict it.

## At a glance

| Req | Field | Answer |
| --- | --- | --- |
| ★ | **Research task** | Report findings: map claims to evidence and test them against counter-examples |
| ★ | **Tool type** | Prompt pack (two prompts, works in any assistant) |
| ★ | **Author(s)** | OUR.ai WG-01 (Playbook, Chapter III) |
|  | **Link** | WG-01 Playbook draft (not yet public) |
| ★ | **Model tested** | Not stated |
| ★ | **Last checked** | 2026-11-02 |
| ★ | **Evaluation** | Written from working-group practice; not yet tested as a tool. |
| ★ | **Data it touches** | Participant data (coded excerpts and quotes) |
| ★ | **Where data goes** | Sent to whichever AI model you paste the prompts into. |
| ★ | **License** | Not stated |
| ★ | **Permission to share** | Not stated |
| ★ | **Maintainer** | OUR.ai WG-01 |
|  | **Status** | Draft |

## Intended use ★

Researchers moving from coded data to a report, who need each finding to show how many cases support it and where it narrows.

## How to start ★

1. Build a case-by-theme matrix from your coded data.
2. Run the claim-map prompt to link each draft claim to its excerpts and case count.
3. Run the deviant-case prompt to look for cases that cut against each claim.
4. Check every quote word for word against its source before reporting.

## Known failure modes ★

- AI can paraphrase a quote while presenting it as verbatim. Always verify quotes against the source.
- Thin, single-source claims can read as strongly as well-supported ones unless they are labelled.

## Bias risks and checking the output

- **Checking the output:** Someone other than the author checks the claim-to-evidence map and verifies quotes before the report goes out.
