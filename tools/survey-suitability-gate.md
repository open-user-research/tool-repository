# Survey Suitability Gate

Refines a proposed UX survey brief and assesses whether a survey can support its intended claim before questionnaire drafting begins.

## At a glance

| Req | Field | Answer |
| --- | --- | --- |
| ★ | **Research task** | Survey planning and method suitability: clarify research decision and population, assess answerability, coverage, and response yield, and route to specialist survey or mixed-method workflows |
| ★ | **Tool type** | Agent skill (`SKILL.md` portable package with selective references and evaluation cases) |
| ★ | **Author(s)** | Carl J. Pearson ([carljpearson.com](https://carljpearson.com), GitHub: [@carljpearson](https://github.com/carljpearson)), developed within OUR.ai WG-04 |
|  | **Link** | https://github.com/open-user-research/wg04-quant-skills/tree/main/survey-suitability-gate |
| ★ | **Model tested** | Portable v0.3.1-draft awaiting full behavioral validation across candidate test cases C1–C15 (one citation-aware synthetic smoke check completed on v0.3.0) |
| ★ | **Last checked** | 2026-10-25 |
| ★ | **Evaluation** | Informally tested by author on earlier draft; v0.3.1 includes 15 fictional test cases (`evals/cases.md`) and a 6-dimension evaluator rubric (`evals/rubric.md`), with cases C13–C15 unrun |
| ★ | **Data it touches** | Researcher notes only (research briefs, draft instruments, aggregate figures, and de-identified examples; does not request respondent-level data) |
| ★ | **Where data goes** | Sent to the AI model provider running the skill (e.g., Anthropic Claude or other Agent Skills host) |
| ★ | **License** | CC BY 4.0 |
| ★ | **Permission to share** | Confirmed by author; built from public methodological literature and author's published practitioner articles with fictional evaluation cases |
| ★ | **Maintainer** | Carl J. Pearson (`carl.j.pearson@gmail.com`) |
|  | **Status** | Active (v0.3.1-draft prototype seeking reviewer test cases) |

## Intended use ★

UX, product, and customer researchers planning a survey study, reviewing an unclear survey request, or checking whether a change to the target population, recruitment frame, or measurement goal alters whether a survey is appropriate. Can run standalone or as the opening gate of the WG-04 survey-planning Orchestrator.

## How to start ★

1. Copy the `survey-suitability-gate/` directory (`SKILL.md`, `references/`, `evals/`) into your Agent Skills / Claude skills folder.
2. Provide a draft research brief or survey request (for example, test case `C1` or `C15` from `evals/cases.md`).
3. Review the skill's intake questions (normally up to 3) and the resulting disposition (`PLAN_SURVEY`, `PLAN_WITH_CONDITIONS`, `MIXED_METHOD`, `OTHER_APPROACH`, or `CLARIFY`) along with its source map.

## Known failure modes ★

- Book-grounded rules added in v0.3.1 (`S11`–`S13`) and boundary cases `C13`–`C15` have not yet been behaviorally tested across models.
- Models under prompt pressure may attempt to cite an unread external source or skip resolving a source key in `references/source-register.md` (mitigated by explicit citation-contract rules and tested via `C9`).
- Does not perform full questionnaire item writing, multi-variable power calculations, or post-collection analysis (these are handed off to specialist skills).

## Out of scope

Full questionnaire drafting, statistical power calculations across complex designs, survey weighting execution, and respondent-level data analysis.

## Sample input and output

See `references/examples.md` (`E1`–`E3`) and `evals/cases.md` (`C1`–`C15`) for complete fictional inputs and expected dispositions.

## Bias risks and checking the output

- **Coverage and nonresponse risks:** The skill explicitly separates population, reachable frame, invitees, and respondents (`R4`), flagging when a recruitment channel (such as active-user email lists or desktop-only banners) systematically excludes segments such as churned or mobile-only users.
- **Checking the output:** Researchers must verify every cited methodological source key against `references/source-register.md`, check all Survey Viability arithmetic (`R5`), and confirm that any assumptions (`A1`, `A2`) match real organizational constraints before acting on the route.

## Sensitive data guidance

Do not upload respondent-level data, PII, or confidential employer documents when running this skill. Use de-identified research briefs and aggregate recruitment pool estimates only.

## Also works with

Any host supporting the open [Agent Skills specification](https://agentskills.io/specification) (Claude Code, Claude Desktop skills, Antigravity, Cursor, Codex).

## How to credit

© 2026 Carl J. Pearson. Developed through Open User Research (OUR.ai), WG-04. Licensed under CC BY 4.0.

## Reporting problems

Open an issue in the `wg04-quant-skills` or `tool-repository` GitHub repository, or reach out in the WG-04 space on Circle.

## Change log

- **v0.3.1-draft (2026-10-25):** Added book-informed rules and source register entries (`S11`–`S13`) and candidate test cases `C13`–`C15`.
- **v0.3.0-draft:** Modular 7-file Agent Skills package with explicit citation contract and evaluator rubric.

<!-- TOOL CONTRIBUTORS, DO NOT EDIT BELOW THIS LINE. -->

---

## Reviewer notes

| Field | Answer |
| --- | --- |
| Reviewer | [Name] |
| Date reviewed | [Date] |
| Decision | Approved / Changes requested / Declined |
| Notes to the author | [What needs to change, and why. Cite the check below.] |

## Reviewer checklist

| Check | Standard | What to look for | Card fields | Status |
| --- | --- | --- | --- | --- |
| **Required fields complete** | WG-19 | All 16 ★ fields are filled in. "Not stated" counts only for fields the author can't know. | All ★ fields | |
| **Example runs** | WG-19 | The reviewer followed "How to start" and got the expected result in under 15 minutes. | How to start, Sample input and output | |
| **No real participant data** | OUR.ai privacy guidance | Samples and examples are fictional or synthetic. | Sample input and output | |
| **No company IP** | How We Collaborate, Credit and Publish | Nothing in the tool or card is employer-owned or confidential. | Permission to share | |
| **License and credit attached** | Publishing instructions | The license matches the tool type, the LICENSE file or license line is in place, and the credit line names every material contributor. | License, Permission to share, How to credit, Author(s) | |
| **Output evaluation** | WG-05 Output evaluation | The Evaluation answer is accurate, and any claims about accuracy or completeness are backed by a test or a link. Known failure modes are specific. | Evaluation, Known failure modes | |
| **Reproducibility** | WG-06 Reproducibility | Model and version are named and dated, the change log records versions, and someone else could rerun the example and get comparable output. | Model tested, Last checked, Change log, How to start | |
| **Data privacy** | WG-14 Data privacy | "Data it touches" and "Where data goes" match what the tool does. Every third-party service is named. Tools that touch participant data include sensitive data guidance. | Data it touches, Where data goes, Sensitive data guidance | |
| **Bias and fairness** | WG-15 Bias and fairness | The card names participant groups, languages or contexts where results may be skewed. A blank answer for a tool that analyzes participant data needs changes. | Bias risks and checking the output | |
| **Disclosure and consent** | WG-16 Disclosure and consent | The card tells researchers what to disclose about the tool's AI use, to participants and in reports, and flags consent needs when participant data goes to a model provider. | Where data goes, Sensitive data guidance, Intended use | |
| **Human in the loop** | WG-21 Human in the loop | "Checking the output" says what a person must verify before trusting results, and the tool doesn't present its output as final. | Bias risks and checking the output, Out of scope | |
| **Gold-standard evaluation (only if claimed)** | WG-20 Gold datasets | If the card says "Evaluated against the WG-20 gold-standard datasets," the evaluation link exists and the results match the claim. | Evaluation | |
