# Verifying agreements to pace frontier AI

A short website for policymakers that compares five mechanisms for verifying agreements to pace frontier AI: the chip production ledger, physical chip inspection, independent capability evaluation, the interconnect bandwidth cap and cloud workload metering. It is organised in three levels: the pacing proposals, the rules a proposal imposes, and the mechanisms that can verify each rule.

## How to open it

Double-click `index.html`. It opens in a browser. There is no server to start, no internet connection is needed, nothing is installed, and nothing is sent anywhere or stored in the browser (links to sources are followed only when clicked). The five mechanism pages open from the main page (`tool.html#ledger`, `#inspections`, `#evaluations`, `#bandwidth`, `#metering`).

## What is in it

- `index.html`: the main page. An executive summary box (two paragraphs and three policy questions, each a door to the section that answers it) then six numbered sections. 01 Introduction, ending with a drawing of the chain from pacing proposal to verification package. 02 Methodology: one subsection per step of that chain. 03 Pacing proposals and the pacing rules they impose: "Explore proposals" (a search box, three filters and a list to tick; nothing is ticked at the start; the ticked proposals travel in the address as `proposals=`), then Table 1 (what each proposal requires and the verification it names) and Table 2 (proposals against the seven pacing rules). Both tables always show the proposals listed in `alwaysShownProposals` in `data/method.js`, then any other ticked proposal. 04 Verification mechanisms: the mechanisms most core to the ticked proposals, ranked, then "Explore verification mechanisms" (a search box, three filters, one card per mechanism). 05 Verification package builder. 06 The method (how we score; glossary). The contents list shows the subsections. The strategic-differences table, the chart of proposals and the rules table are no longer shown; their data stays in `data/interventions.js` (`proposals.strategic`, `proposals.map`, `rules`), and the builder reads `rules`.
- `tool.html`: one page for every mechanism, chosen by the part after `#` in the address. Sections: introduction, overview (what it achieves, what it costs), contribution to pacing, expected behaviours, failure scenarios, regulatory burden, sources. Section links such as `tool.html#ledger/overview` can be bookmarked.
- `package.html`: the suggested package, opened in a new tab from the main page's form. The rules to verify (`rules=`, with `proposal=` as their name when they are a proposal's rules), the limits (`limit=`, `burden=`), the conditions (`must=`), the priorities and any mechanisms picked by hand (`tools=`) travel in the address, with no browser storage. The page lists the mechanisms, why they were chosen, who would work around it (every actor expected to circumvent or undermine a mechanism in the package, with the reason), what the package asks of AI labs and of government, its blind spots (the routes to more capable AI no mechanism in it reaches), and a "Copy this package as text" button.
- `data/interventions.js`: all the wording, scores, stances, justifications and sources for the five mechanisms, plus the executive summary (`summary`), the proposals, their strategic-differences table and their chart (`proposals`, `proposals.strategic`, `proposals.map`), the proposals table (`ranking.summary`: each cell item is "rule → verification named", or "rule → ?" when none is named, and an item ending in ":" labels a group), the centrality matrix (`ranking`, one row per mechanism in card order; the page ranks it), the rules table (`rules`, with the proposals that impose each rule; the page orders it by that count), the text above the mechanism cards (`toolsIntro`) and the package section's text (`builder`). Each mechanism carries a `routes` field (which of the four routes to more capable AI it reaches: `yes`, `partly` or `no`) and may carry an optional `article` link (`label`, `url`) to a long-form write-up, shown under its introduction.
- `data/method.js`: the appendix text, section titles, the criteria and their display labels, the words (Low … High, Light … Heavy), the colours and the package builder's numbers.
- `data/glossary.js`: the glossary.
- `js/app.js` (the pages), `js/builder.js` (the package builder's rules), `css/style.css`.
- `js/builder.tests.js` and `tests.html`: self-checks for the package builder.
- `tools/validate_data.py`: checks that the data files match their sources.

## Where things come from

The site copies its text from drafting files that are kept privately, outside this repository. It never invents text.

| On the site | Source |
|---|---|
| Wording: introduction, executive summary, proposals, the strategic-differences table and the invasiveness paragraph, the proposals table and the ranking, the rules section (text and table), introduction above the mechanism cards, mechanism descriptions, the package section, each mechanism's introduction, expected-behaviour reasons, contribution to pacing, failure scenarios, regulatory burden, the reason for each supporting measure, appendix, glossary | `Website text.md` |
| Scores, and what opens when a score is clicked (the justification, the failure scenario, the confidence) | `Scores for the site.json` of the scoring round named under `scoring` in `data/interventions.js`; a copy is in `method/scoring/Rounds/` |
| Stances | the "Step 1" table of each mechanism's background mapping |
| Sources list on each mechanism page | the "# Sources" list of the mapping, links included |

Only the interface labels (for example "What it achieves", "Learn more →", "Previous", "Needed as a supporting measure") come from neither. The validator does not check them. Four things are classifications rather than copied text, and the appendix says so once: the strategic-differences table, the mechanism lists in the rules table, each proposal's position on the chart (`proposals.map.points`), and each mechanism's `routes`. They are read from the mechanism pages and the proposals; change them in the data when the text changes.

## How a score is produced

Every score on the site can be traced in three steps, which is also how a new mechanism is scored. The method is in `method/scoring/Scoring method.md`, Part 2, with a worked example.

1. The scales: each criterion has five defined levels. `data/method.js` (`howWeScore.table`) holds them word for word; the same rows appear on the site under "How we score", and every score meter shows the definition of the level scored ("On this scale: 3 means …").
2. The round: an AI model copies the passages of the mechanism's page and sources that bear on each criterion; separate runs of the model then score the mechanism from those passages alone; a script takes the middle score, with the justification of the first run that gave it and a confidence that says how far the runs agreed. The round's record is in `method/scoring/Rounds/`, and its file `Scores for the site.json` holds the scores as the site shows them.
3. The check: `tools/validate_data.py` fails if any score, justification, confidence or failure scenario on the site differs from that file, or if a level's definition differs from the round's scales.

The method ends with a check of every score by one person. It is recorded in the round when it is made, and "How we score" on the site says whether the scores shown have had it.

The package builder uses the scores only through the rules written at the top of `js/builder.js`; nothing in it is hand-tuned per mechanism.

## How to change the text or a score

A design and writing guide is kept with the drafting files, outside this repository. Read it before changing the pages: it records the layout and wording rules (no hard-coded counts, captions, flat boxes, one legend entry per line, and so on) and why.

1. Change the drafting file first (`Website text.md`, or the mechanism's background mapping for a stance or a source). A score is never changed by hand: it changes through a new scoring round, or through the human check of a round, after which `scoring.py site` writes that round's `Scores for the site.json` again.
2. Copy the change into the matching place in `data/interventions.js` (or `data/method.js` for the appendix, `data/glossary.js` for glossary terms). The data files are plain JSON after `window.… =`, so keep the quotes and commas intact. Text may use `**bold**`, `*italic*` and `[text](url)` links. Links open in a new tab and load nothing until they are clicked.
3. Run the validator and the self-checks (below).

## The method folder

`method/` holds the documents that describe how the site's contents are produced: the prompts given to the model, the scripts for the mechanical steps, the scoring method, and the record of every round and run. Start with `method/README.md`. The folder is a copy, made by `python3 tools/publish_method.py` from the drafting folder; that script leaves out every passage quoted from a source and stops if a copied file contains wording listed as not to be published. Run it again after the method documents change, then commit.

## Proposals: one record each

Each proposal is stored once, as one record in `data/interventions.js` under `proposalRecords`: its `id` and `name`, its `description`, its three filter values (`filters`), the pacing rules it imposes as main limits and those it also contains (`rules.main`, `rules.also`, by rule id), what it requires paired with the verification it names (`says`), how central each verification mechanism is to it (`mechanisms`, by mechanism id), its row of the strategic-differences table (`strategic`) and its place on the chart (`chart`).

No table about proposals is stored. When a page loads, `expandProposals` in `js/builder.js` builds them from the records: the filter rows, the table of what each proposal names, the centrality matrix, the last column of the rules table and the table of rules a proposal also contains. The validator does the same before it runs its checks, and compares each record with the proposal's block under "Proposal records" in `Website text.md`.

To add a proposal: add its block to `Website text.md`, add the matching record to `proposalRecords`, and run the validator and the self-checks. Nothing else needs editing.

## How to check the site

- `python3 tools/validate_data.py` checks the data against the drafting files. It needs `tools/local_settings.json`, which is not in this repository because it describes the private drafting folder; its format is at the top of the validator. It prints `RESULT: PASSED` when everything matches. Warnings about glossary terms that appear nowhere in the text are reminders, not errors.
- `node js/builder.tests.js`, or open `tests.html` in a browser, runs the package builder's self-checks. A few of them check exact results, so run them after changing a score.

## Things to know

- Supporting measures (dependencies between mechanisms) are set in `data/interventions.js` (`dependsOn`): inspections need the ledger, and the bandwidth cap needs inspections. Each needs a bullet in the "Supporting measures" list of `Website text.md` whose bold lead-in reads "<tool> is linked to <supporting measure>."; the validator recognises the mechanisms in it by keyword (`TOOL_KEYWORDS` in `tools/validate_data.py`).
- **What the builder does.** One or several rules can be ticked (`rules=`); a proposal named in the rules table's third column is a preset that ticks its rules (`proposal=` keeps its name while the ticked rules are exactly its rules). With none ticked, every rule is considered. What must be established to verify each rule is in `data/interventions.js` under `objectives`: one table per rule, each row a thing to establish, its kind, the mechanisms that establish it (with the condition in brackets), the mechanisms that only support it, and what stays open. Those tables are the only place that says which mechanisms bear on a rule: the rules table in the data holds three columns (rule, meaning, proposals), and the page computes its last two. Limits and conditions are hard: the invasiveness limit (`limit=`), the burden limit (`burden=`) and the conditions each mechanism must meet (`must=now,national,unilateral`, read from `requirements`, the table of what each mechanism requires). A mechanism that breaks one, or needs a supporting measure that does, is left out. Selection: with rules ticked and no priority, every mechanism that bears on them and passes the limits is included; with priorities, a mechanism that establishes part of a ticked rule is included whatever its fit and the others need the fit; with no rule ticked, fit decides as before. The package page reports, rule by rule, what the package establishes, only supports and leaves open, and what the choices cost: each part that all the mechanisms on the site would cover and the package does not, with the mechanism that would restore it and why it is left out. Mechanisms can be ticked or unticked on the package page (`tools=`): the selection rules are then not applied, but supporting measures are still added.
- A table cell whose items are separated by "; " is shown as a bulleted list (the proposals table, the rules table). Keep the separator in `Website text.md` and in the data; the validator compares the text, not the rendering.
- The invasiveness limit in the builder applies to each mechanism together with its whole chain of supporting measures. If any of them is above the limit, the mechanism is left out, and the explanation names the supporting measure that caused this (for example, at Medium or Low the bandwidth cap is left out because physical chip inspection is Heavy). Supporting measures are never added above the limit.
- On phones, the labelled Contents menu gives the same links as the section navigation, and comparison tables show the ratings as labelled cards.
- The glossary can be searched by term or definition.
- Printing opens every closed section first, so the sources are printed too.
- Everything is plain HTML, CSS and JavaScript, with no external libraries, fonts or network requests.

## Vocabulary

One word per level, on every page: proposal, rule, objective, verification mechanism, package. The data files and the code keep older names (`interventions`, `tool.html`, `toolHref`); they are not shown to readers.

## The package builder's two steps

Step 1: the rules to verify (ticked, or a proposal's rules) and the setting (`setting=national` for one state's law; otherwise an agreement between states). Step 2: four weights, 0 to 4, on assurance, intrusiveness, cost and feasibility (`w=2,2,2,2`). `js/builder.js` (`comparePackages`) forms every set of mechanisms that bear on the rules, each with its supporting measures; measures each on the four dimensions without adding scores across mechanisms (share of objectives established, an objective only supported counting for half; highest invasiveness; highest burden; lowest of readiness and fit with the setting); keeps the packages that no other beats on all four; shows the one with the highest weighted total; and counts, over every split of ten points between the four dimensions, for what share of weights each would come first. A package page reached by an older address without `w=` still uses the earlier rules (priorities, limits, conditions), which the form no longer offers.
