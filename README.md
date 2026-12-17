# Verifying agreements to pace AI

A short website for policymakers that compares five tools for verifying agreements to pace frontier AI: the chip production ledger, physical chip inspection, independent capability evaluation, the interconnect bandwidth cap and cloud workload metering. It is organised in three levels: the pacing proposals, the rules a proposal imposes, and the tools that can verify each rule.

## How to open it

Double-click `index.html`. It opens in a browser. There is no server to start, no internet connection is needed, nothing is installed, and nothing is sent anywhere or stored in the browser (links to sources are followed only when clicked). The five tool pages open from the main page (`tool.html#ledger`, `#inspections`, `#evaluations`, `#bandwidth`, `#metering`).

## What is in it

- `index.html`: the main page. An executive summary box (two paragraphs and three policy questions, each a door to the section that answers it), then numbered sections: the introduction; the pacing proposals in three subsections (the proposals considered; a table of their strategic differences; a chart of their invasiveness differences, by how far each would slow the frontier and who it would bind); then "What kind of verification does each proposal entail?": a rule-to-mechanism table of what each proposal says and leaves unsaid, a ranked summary of the most popular pacing rules (with the proposals that impose them and the tools that verify them) and a ranked summary of the tools most core across proposals, both computed on the page and showing the top rows (`topN` in `data/method.js`); one card per tool; the package section ("What could a package include?") with its builder; and the appendix (how we score, glossary).
- `tool.html`: one page for every tool, chosen by the part after `#` in the address. Sections: introduction, overview (what it achieves, what it costs), contribution to pacing, expected behaviours, failure scenarios, regulatory burden, sources. Section links such as `tool.html#ledger/overview` can be bookmarked.
- `package.html`: the suggested package, opened in a new tab from the main page's form. The rules to verify (`rules=`, with `proposal=` as their name when they are a proposal's rules), the limits (`limit=`, `burden=`), the conditions (`must=`), the priorities and any tools picked by hand (`tools=`) travel in the address, with no browser storage. The page lists the tools, why they were chosen, who would work around it (every actor expected to circumvent or undermine a tool in the package, with the reason), what the package asks of AI labs and of government, its blind spots (the routes to more capable AI no tool in it reaches), and a "Copy this package as text" button.
- `data/interventions.js`: all the wording, scores, stances, justifications and sources for the five tools, plus the executive summary (`summary`), the proposals, their strategic-differences table and their chart (`proposals`, `proposals.strategic`, `proposals.map`), the proposals table (`ranking.summary`: each cell item is "rule → verification named", or "rule → ?" when none is named, and an item ending in ":" labels a group), the centrality matrix (`ranking`, one row per tool in card order; the page ranks it), the rules table (`rules`, with the proposals that impose each rule; the page orders it by that count), the text above the tool cards (`toolsIntro`) and the package section's text (`builder`). Each tool carries a `routes` field (which of the four routes to more capable AI it reaches: `yes`, `partly` or `no`) and may carry an optional `article` link (`label`, `url`) to a long-form write-up, shown under its introduction.
- `data/method.js`: the appendix text, section titles, the six criteria and their display labels, the words (Low … High, Light … Heavy), the colours and the package builder's numbers.
- `data/glossary.js`: the glossary.
- `js/app.js` (the pages), `js/builder.js` (the package builder's rules), `css/style.css`.
- `js/builder.tests.js` and `tests.html`: self-checks for the package builder.
- `tools/validate_data.py`: checks that the data files match their sources.

## Where things come from

The site copies its text from drafting files that are kept privately, outside this repository. It never invents text.

| On the site | Source |
|---|---|
| Wording: introduction, executive summary, proposals, the strategic-differences table and the invasiveness paragraph, the proposals table and the ranking, the rules section (text and table), introduction above the tool cards, tool descriptions, the package section, each tool's introduction, expected-behaviour reasons, contribution to pacing, failure scenarios, regulatory burden, the reason for each supporting measure, appendix, glossary | `Website text.md` |
| Scores and stances | the "Step 1" scores table of each tool's background mapping |
| The sentence shown when a score is clicked | the bullet under that table, without its bold label |
| Sources list on each tool page | the "# Sources" list of the mapping, links included |

Only the interface labels (for example "What it achieves", "Learn more →", "Previous", "Needed as a supporting measure") come from neither. The validator does not check them. Four things are classifications rather than copied text, and the appendix says so once: the strategic-differences table, the tool lists in the rules table, each proposal's position on the chart (`proposals.map.points`), and each tool's `routes`. They are read from the tool pages and the proposals; change them in the data when the text changes.

## How a score is produced

Every score on the site can be traced in three steps, which is also how a new tool, or a re-scoring by a person or an AI assistant, should be done:

1. The rubric: `data/method.js` (`howWeScore.table`) states, for each of the six criteria, what 1 and what 5 mean. The same rows appear on the site under "How we score", and under every score meter ("On this scale: 1 means …; 5 means …").
2. The evidence: each tool's background mapping (kept privately) scores the tool against the rubric in its "Step 1" table and gives a one-paragraph justification per criterion. The justification is what opens when a meter is clicked.
3. The check: `tools/validate_data.py` fails if any score or justification on the site differs from the mapping.

The package builder uses the scores only through the rules written at the top of `js/builder.js`; nothing in it is hand-tuned per tool.

## How to change the text or a score

A design and writing guide is kept with the drafting files, outside this repository. Read it before changing the pages: it records the layout and wording rules (no hard-coded counts, captions, flat boxes, one legend entry per line, and so on) and why.

1. Change the drafting file first (`Website text.md`, or the tool's background mapping for a score, stance or justification).
2. Copy the change into the matching place in `data/interventions.js` (or `data/method.js` for the appendix, `data/glossary.js` for glossary terms). The data files are plain JSON after `window.… =`, so keep the quotes and commas intact. Text may use `**bold**`, `*italic*` and `[text](url)` links. Links open in a new tab and load nothing until they are clicked.
3. Run the validator and the self-checks (below).

## How to check the site

- `python3 tools/validate_data.py` checks the data against the drafting files. It needs `tools/local_settings.json`, which is not in this repository because it describes the private drafting folder; its format is at the top of the validator. It prints `RESULT: PASSED` when everything matches. Warnings about glossary terms that appear nowhere in the text are reminders, not errors.
- `node js/builder.tests.js`, or open `tests.html` in a browser, runs the package builder's self-checks. A few of them check exact results, so run them after changing a score.

## Things to know

- Supporting measures (dependencies between tools) are set in `data/interventions.js` (`dependsOn`): inspections need the ledger, and the bandwidth cap needs inspections. Each needs a bullet in the "Supporting measures" list of `Website text.md` whose bold lead-in reads "<tool> is linked to <supporting measure>."; the validator recognises the tools in it by keyword (`TOOL_KEYWORDS` in `tools/validate_data.py`).
- **What the builder does.** One or several rules can be ticked (`rules=`); a proposal named in the rules table's third column is a preset that ticks its rules (`proposal=` keeps its name while the ticked rules are exactly its rules). With none ticked, every rule is considered. What must be established to verify each rule is in `data/interventions.js` under `objectives`: one table per rule, each row a thing to establish, its kind, the tools that establish it (with the condition in brackets), the tools that only support it, and what stays open. Those tables are the only place that says which tools bear on a rule: the rules table in the data holds three columns (rule, meaning, proposals), and the page computes its last two. Limits and conditions are hard: the invasiveness limit (`limit=`), the burden limit (`burden=`) and the conditions each tool must meet (`must=now,national,unilateral`, read from `requirements`, the table of what each tool requires). A tool that breaks one, or needs a supporting measure that does, is left out. Selection: with rules ticked and no priority, every tool that bears on them and passes the limits is included; with priorities, a tool that establishes part of a ticked rule is included whatever its fit and the others need the fit; with no rule ticked, fit decides as before. The package page reports, rule by rule, what the package establishes, only supports and leaves open, and what the choices cost: each part that all the tools on the site would cover and the package does not, with the tool that would restore it and why it is left out. Tools can be ticked or unticked on the package page (`tools=`): the selection rules are then not applied, but supporting measures are still added.
- A table cell whose items are separated by "; " is shown as a bulleted list (the proposals table, the rules table). Keep the separator in `Website text.md` and in the data; the validator compares the text, not the rendering.
- The invasiveness limit in the builder applies to each tool together with its whole chain of supporting measures. If any of them is above the limit, the tool is left out, and the explanation names the supporting measure that caused this (for example, at Medium or Low the bandwidth cap is left out because physical chip inspection is Heavy). Supporting measures are never added above the limit.
- On phones, the labelled Contents menu gives the same links as the section navigation, and comparison tables show the ratings as labelled cards.
- The glossary can be searched by term or definition.
- Printing opens every closed section first, so the sources are printed too.
- Everything is plain HTML, CSS and JavaScript, with no external libraries, fonts or network requests.
