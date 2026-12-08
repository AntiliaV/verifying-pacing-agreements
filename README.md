# Verifying agreements to pace AI

A short website for policymakers that compares five tools for verifying agreements to pace frontier AI: the chip production ledger, physical chip inspection, independent capability evaluation, the interconnect bandwidth cap and cloud workload metering.

## How to open it

Double-click `index.html`. It opens in a browser. There is no server to start, no internet connection is needed, nothing is installed, and nothing is sent anywhere or stored in the browser (links to sources are followed only when clicked). The five tool pages open from the main page (`tool.html#ledger`, `#inspections`, `#evaluations`, `#bandwidth`, `#metering`).

## What is in it

- `index.html`: the main page. Introduction, contents, the five pacing proposals, the ranking, one card per tool, the package section ("What could a package include?") with its builder, and the appendix (how we score, glossary).
- `tool.html`: one page for every tool, chosen by the part after `#` in the address. Section links such as `tool.html#ledger/overview` can be bookmarked.
- `package.html`: the suggested package, opened in a new tab from the main page's form. Priorities and the invasiveness limit travel in the address, with no browser storage.
- `data/interventions.js`: all the wording, scores, stances, justifications and sources for the five tools, plus the text above the tool cards (`toolsIntro`) and the package section's text (`builder`).
- `data/method.js`: the appendix text, section titles, the six criteria and their display labels, the words (Low … High, Light … Heavy), the colours and the package builder's numbers.
- `data/glossary.js`: the glossary.
- `js/app.js` (the pages), `js/builder.js` (the package builder's rules), `css/style.css`.
- `js/builder.tests.js` and `tests.html`: self-checks for the package builder.
- `tools/validate_data.py`: checks that the data files match their sources.

## Where things come from

The site copies its text from drafting files that are kept privately, outside this repository. It never invents text.

| On the site | Source |
|---|---|
| Wording: introduction, proposals, ranking, introduction above the tool cards, tool descriptions, the package section, each tool's introduction, expected-behaviour reasons, contribution to pacing, failure scenarios, regulatory burden, the reason for each supporting measure, appendix, glossary | `Website text.md` |
| Scores and stances | the "Step 1" scores table of each tool's background mapping |
| The sentence shown when a score is clicked | the bullet under that table, without its bold label |
| Sources list on each tool page | the "# Sources" list of the mapping, links included |

Only the interface labels (for example "What it achieves", "Learn more →", "Previous", "Needed as a supporting measure") come from neither. The validator does not check them.

## How to change the text or a score

1. Change the drafting file first (`Website text.md`, or the tool's background mapping for a score, stance or justification).
2. Copy the change into the matching place in `data/interventions.js` (or `data/method.js` for the appendix, `data/glossary.js` for glossary terms). The data files are plain JSON after `window.… =`, so keep the quotes and commas intact. Text may use `**bold**`, `*italic*` and `[text](url)` links. Links open in a new tab and load nothing until they are clicked.
3. Run the validator and the self-checks (below).

## How to check the site

- `python3 tools/validate_data.py` checks the data against the drafting files. It needs `tools/local_settings.json`, which is not in this repository because it describes the private drafting folder; its format is at the top of the validator. It prints `RESULT: PASSED` when everything matches. Warnings about glossary terms that appear nowhere in the text are reminders, not errors.
- `node js/builder.tests.js`, or open `tests.html` in a browser, runs the package builder's self-checks. A few of them check exact results, so run them after changing a score.

## Things to know

- Supporting measures (dependencies between tools) are set in `data/interventions.js` (`dependsOn`): inspections need the ledger, and the bandwidth cap needs inspections. Each needs a bullet in the "Supporting measures" list of `Website text.md` whose bold lead-in reads "<tool> is linked to <supporting measure>."; the validator recognises the tools in it by keyword (`TOOL_KEYWORDS` in `tools/validate_data.py`).
- The invasiveness limit in the builder applies to each tool together with its whole chain of supporting measures. If any of them is above the limit, the tool is left out, and the explanation names the supporting measure that caused this (for example, at Medium or Low the bandwidth cap is left out because physical chip inspection is Heavy). Supporting measures are never added above the limit.
- On phones, the labelled Contents menu gives the same links as the section navigation, and comparison tables show the ratings as labelled cards.
- The glossary can be searched by term or definition.
- Printing opens every closed section first, so the sources are printed too.
- Everything is plain HTML, CSS and JavaScript, with no external libraries, fonts or network requests.
