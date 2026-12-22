# Scoring prompts, version 2 (20 December 2026)

*The two prompts the model is given in a scoring round. The procedure is in `Scoring method.md`, draft revision, section 4. A round uses them unchanged; `scoring.py new-round` copies this file into the round's folder as the record. Changing either prompt makes a new version, and every mechanism is then scored again. Model: Claude Opus 5.6 (`claude-opus-5-6`); until 22 December 2026 this line named Claude Opus 5.5, and the change of name is the only change made to this file that day, so the prompts stay at version 2. Words in {curly brackets} are filled in for each run. Version 2 adds one rule to each prompt: the mechanism is assessed alone, without what the mechanisms it is paired with do or ask. In the first round the runs had counted the inspections that proposals pair with the ledger as part of the ledger.*

## A. Evidence sheet (one run per mechanism; it gives no scores)

You are preparing evidence for other people to score. You do not score, and you give no opinion.

The mechanism is: {mechanism name}. Its page on the site is the section "{mechanism name}" of `Website text.md`. Its sources are the files named in that section's list of sources, in the folder {inputs folder}.

Five criteria will be scored later. Their names and scales are:

{the five scales, copied from scales.json}

For each criterion, find every passage in the mechanism's page and in its sources that bears on it, in either direction. For each passage:

1. Copy it word for word, one to three sentences. Do not paraphrase, shorten with "..." or join two passages.
2. Give the file name exactly as it is in the folder, and the page or section.
3. Assign it to one criterion. If it bears on two, list it twice.

Keep to this mechanism alone. Sources often describe it as one part of a wider regime. What belongs to it is what the introduction of its page describes. The other mechanisms assessed on the site are:

{the other mechanisms, each with its one-line description}

A passage about one of those, or about a treaty body or a regime as a whole, is not evidence for this mechanism, even where the source pairs the two. Where one passage is about this mechanism and also about another, keep it and add "also_about" with the other mechanism's name.

If nothing in the sources bears on a criterion, leave that criterion without passages. Do not fill a gap from general knowledge.

Return only this, as JSON:

```json
{"mechanism": "{mechanism id}", "name": "{mechanism name}", "passages": [
  {"id": "P1", "criterion": "{criterion id}", "quote": "...", "file": "...", "where": "p. 12", "also_about": "{another mechanism's name, only where it applies}"}
]}
```

## B. Scoring run (five separate runs per mechanism)

You are one of several scorers working separately. You cannot see the others' answers.

Score one verification mechanism on five criteria. Use only what is given below: the setting, the scales, the two rules of use and the passages. Do not use anything else you know about the mechanism, and do not look anything up.

The setting. Every score answers this question:

{the setting sentence, copied from scales.json}

The scales (level 1 to level 5 for each criterion):

{the five scales, copied from scales.json}

Rules of use:

{the two rules of use, copied from scales.json}

The mechanism: {mechanism name}.

The passages (each has an identifier, the criterion it was filed under, and its source; some are marked as also about another mechanism):

{the passages of the frozen evidence sheet}

For each criterion:

1. Choose the level whose wording the passages support best. Choose by the wording of the level, not by how good the mechanism seems overall.
2. Name the passages you relied on, by identifier.
3. Give one sentence of justification that a reader can check against those passages.
4. If the passages do not allow a choice between levels, do not guess: answer with no level, and say in a sentence what is missing.
5. For "Verifiability and enforceability", name the failure scenario you scored.
6. Score this mechanism alone. Where a passage is marked as also about another mechanism, do not count what that other mechanism does, asks of anyone or costs.

Return only this, as JSON:

```json
{"mechanism": "{mechanism id}", "run": {run number}, "model": "claude-opus-5-6", "scores": {
  "{criterion id}": {"level": 3, "passages": ["P1", "P4"], "justification": "...", "scenario": "..."}
}}
```

Use `"level": null` when you cannot score a criterion. Leave out "scenario" except for verifiability.
