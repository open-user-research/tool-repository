*Draft card written by WG-19 from the WG-01 Playbook draft (Chapter III, step B2), for the site prototype. Not yet reviewed by the authors.*

# Codebook and Coding Prompts

A set of copyable prompts for AI-assisted qualitative coding where the model drafts and a person decides: open coding, a codebook checkpoint with a second model, coding at scale, and an audit sample.

## At a glance

| Req | Field | Answer |
| --- | --- | --- |
| ★ | **Research task** | Analyze qualitative data: build and approve a codebook, then code a corpus |
| ★ | **Tool type** | Prompt pack (four prompts, works in any assistant) |
| ★ | **Author(s)** | OUR.ai WG-01 (Playbook, Chapter III) |
|  | **Link** | WG-01 Playbook draft (not yet public) |
| ★ | **Model tested** | Not stated |
| ★ | **Last checked** | 2026-11-02 |
| ★ | **Evaluation** | Written from working-group practice and published studies; not yet tested as a tool. |
| ★ | **Data it touches** | Participant data (interview transcripts and excerpts) |
| ★ | **Where data goes** | Sent to whichever AI model you paste the prompts into. The playbook recommends a local model for sensitive data. |
| ★ | **License** | Not stated |
| ★ | **Permission to share** | Not stated |
| ★ | **Maintainer** | OUR.ai WG-01 |
|  | **Status** | Draft |

## Intended use ★

Researchers coding interview data who want the speed of AI coding without losing an approved, versioned codebook and a record of every human decision.

## How to start ★

1. Write your analysis questions and approach (inductive, deductive or mixed) in one paragraph.
2. Run the open-coding prompt over your transcripts.
3. Use the checkpoint prompt with a second, different AI model to double-code a sample, then resolve the disagreements yourself.
4. Approve the codebook, then run the coding prompt at scale and the audit prompt on a sample.

## Known failure modes ★

- Two models can agree and both be wrong. The human checkpoint is not optional.
- Codes stay messy in the first pass by design; don't treat the open codes as findings.

## Bias risks and checking the output

- **Checking the output:** A named person approves the codebook at a version number before it is used at scale, and audits a pre-agreed sample of the coded passages.

## Sensitive data guidance

Pseudonymise participants before coding. Prefer a local model for sensitive corpora, and record which model and route you used.
