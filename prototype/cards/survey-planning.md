*Draft card written by WG-19 from the public WG-04 repository README, for the site prototype. Not yet reviewed by the authors.*

# Survey Planning & Methodology Skill

Takes a researcher from "should this even be a survey?" to a measurement plan, a sample-size check and a critiqued questionnaire, in one skill with four modules.

## At a glance

| Req | Field | Answer |
| --- | --- | --- |
| ★ | **Research task** | Plan a study: survey suitability, measurement and pre-analysis plan, sampling and power, question writing and pretesting |
| ★ | **Tool type** | Agent skill (`SKILL.md` package with references and evaluation cases) |
| ★ | **Author(s)** | OUR.ai WG-04 (nine contributors) |
|  | **Link** | https://github.com/open-user-research/wg04-quant-skills/tree/main/survey-planning |
| ★ | **Model tested** | Mocked evaluation runs on cases C13 to C15; cross-model testing not yet done |
| ★ | **Last checked** | 2026-11-06 |
| ★ | **Evaluation** | Evaluation cases and a rubric are included in the package (`evals/`). Mocked runs only so far. |
| ★ | **Data it touches** | Researcher notes only (briefs, draft questionnaires, aggregate figures) |
| ★ | **Where data goes** | Sent to the AI model provider running the skill. |
| ★ | **License** | CC BY 4.0 (text); MIT (code) |
| ★ | **Permission to share** | Published openly by WG-04 |
| ★ | **Maintainer** | OUR.ai WG-04 |
|  | **Status** | Active, v1.0.0 |

## Intended use ★

UX, product and customer researchers planning a survey, including people who don't run surveys often and want a methods partner that asks the right questions before any questions get written.

## How to start ★

1. Install the skill in your AI assistant.
2. Describe the decision the survey should inform, and who you want to hear from.
3. Answer the skill's intake questions. It will tell you whether a survey fits, then walk you through measurement, sample size and the questionnaire.

## Known failure modes ★

- Evaluation so far uses mocked runs, so behavior across different AI models is not yet confirmed.
- Power and sample-size figures depend on the assumptions you give it; check them before committing budget.

## Out of scope

Fielding the survey, weighting execution and analysing respondent-level data.

## Bias risks and checking the output

- **Bias risks:** Coverage problems (who your recruitment channel misses) are flagged, but only if you describe the channel accurately.
- **Checking the output:** Re-run any sample-size arithmetic yourself, and pilot the questionnaire with real people before launch.

## Sensitive data guidance

Use de-identified briefs and aggregate numbers only. Don't upload respondent-level data.

## Change log

- **v1.0.0:** Unified four-module package with evaluation suite.
