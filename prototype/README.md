# Site prototype

A working prototype of the researcher-facing site for the OUR.ai tool repository, built for WG-19 discussion. It is published with GitHub Pages from `docs/`.

**The tools are real OUR.ai work. Every tier, score, reviewer and date in `listings/` is an example, not a real review.**

## How it fits together

| File | Written by | Holds |
| --- | --- | --- |
| `tools/*.md`, `prototype/cards/*.md` | The tool's author | The tool card: what it does, how to use it, where data goes |
| `prototype/listings/*.json` | WG-19 | The listing record: tier (Screened or Scored), pinned version, who screened and scored it, the scorecard |
| `prototype/pipeline.json` | WG-19 | Scorecard rows (one per standards group) and "coming soon" tools |
| `.github/ISSUE_TEMPLATE/scorecard-review.yml`, `scripts/scorecard_from_issue.py`, `.github/workflows/scorecard-from-issue.yml` | Reviewers (form) | A reviewer submits the scorecard as a GitHub issue form; the workflow updates the listing record and opens a pull request for a steward to merge. The form only appears on GitHub after this is merged to `main`, and the repo must allow Actions to create pull requests. |
| `scripts/build_site.py` | | Reads the cards and listing records and writes `docs/data/catalog.json` |
| `docs/` | | The static site, which renders `catalog.json` |

The cards in `prototype/cards/` were drafted by WG-19 from the working groups' own documents (the WG-04 repository README and the WG-01 Playbook draft) and have not been reviewed by those groups.

## Rebuild

```
python3 scripts/build_site.py
```

Then commit `docs/data/catalog.json`. In the live version a GitHub Action would run this on every merge and also build each tool's download zip from its pinned release.

## Preview locally

```
cd docs && python3 -m http.server 8000
```

Open http://localhost:8000. Add `?view=back` to the URL, or use the Back stage toggle, to see which file each part of a page comes from.

## Filters

The site filters on seven facets: research activity, method, what you get, data it uses, what the AI does, works with, and review. The vocabulary lives in `pipeline.json` under `facets`. In the prototype each tool's values sit in its listing record under `facets`. In the real library, the author would pick them from fixed lists on the tool card, and a steward would check them at screening. Filters sit in a left rail, or a full-screen sheet on phones. Research activities with no tools yet are still listed, marked "coming" where a working group is building one, so gaps in coverage are visible.
