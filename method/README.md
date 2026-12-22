# Method

How the site's contents are produced, with the prompts, scripts and records behind them. Everything here is a copy: the documents are written in a drafting folder outside this repository and copied in by `tools/publish_method.py`. Do not edit the copies; they are replaced each time the script runs.

**Status, 22 December 2026.** All of this is the work of an AI model following written procedures, and no person has yet checked its output. The scoring method below is a draft that the project's authors have not agreed. Treat every result as provisional.

## Two procedures

### 1. Reading a pacing proposal (`proposals/`)

What the site says about a proposal (its pacing rules, its three filter values, what it requires and the verification it names) is drafted by a model from the proposal's own text.

- `Prompts.md`: the reading prompt, version 6, frozen. Three separate runs read each proposal. A pacing rule is listed for a proposal only when all three runs find it, and counts as in force for everyone from the start only when all three runs say so.
- `Block prompt.md`: a further prompt, version 1, for one more run that drafts the proposal's description, the pairs of Table 1 and how central each verification mechanism is to the proposal. Tried on two proposals so far.
- `proposals.py`: the steps that need no judgement: preparing a run, checking that every passage a run quotes is in the source word for word, setting the runs side by side, and printing a proposal's entry.
- `Runs/`: the record of the runs made with the prompt version in force, one folder per proposal, with the prompt as given and every run's answer, and the notes written about each round.

### 2. Scoring a verification mechanism (`scoring/`)

- `Scoring method.md`: the method. Its first part is the method the scores on the site still follow. Its second part, "Proposed revision", is a draft: five criteria with five defined levels each; one model, fixed in advance, scores each mechanism in five separate runs from a sheet of passages quoted from the sources; one person then checks every score.
- `Scoring criteria in other projects (review).md`: the comparison with other work that the draft rests on.
- `Prompts.md`: the two prompts (preparing the sheet of passages; scoring from it).
- `scoring.py`: the steps that need no judgement: making a round, filling the prompts, checking every passage against its source, combining the runs, building the page for the human check.
- `Source files.json`: the sources each mechanism's sheet is prepared from.
- `Rounds/`: the record of every round: the prompts and scales as used, the sheets, every run's answer, the combined scores and notes on what was done. The round of 22 December 2026 covers all five mechanisms. Its scores are not on the site.

## What is left out, and why

- **Quoted passages.** The runs work from passages copied word for word from papers and proposals. Those texts are not ours to republish at length, so each passage is kept here as its file, its page and its length in words, without its text. Files that consist mainly of such passages are not copied.
- **The sources themselves**, and the drafting file that holds the site's wording. The scripts read both, so they cannot be run from this repository alone. They are published as the record of the mechanical steps.

Anyone who holds the sources can check a result: each passage is identified by file and page, and each score names the passages it rests on.

## The model

Each record names the model its runs reported. A run is asked which model it is, and the name is the model's own report; it is not confirmed in any other way. The proposal runs of 20 December 2026 and the scoring rounds of 19 and 20 December reported `claude-opus-5-5`. The scoring round of 22 December reported `claude-opus-5-6`, and both procedures were changed that day to name that model for the runs that follow.

## When something changes

A change to a prompt, to the scales or to the model makes a new version, and what it produced is produced again; the earlier record is kept. The procedures say so themselves (`scoring/Scoring method.md`, section 4, step 6; the note at the top of each `Prompts.md`).
