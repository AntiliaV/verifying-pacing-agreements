# Method

How the site's contents are produced, with the prompts, scripts and records behind them. Everything here is a copy: the documents are written in a drafting folder outside this repository and copied in by `tools/publish_method.py`. Do not edit the copies; they are replaced each time the script runs.

## Two procedures

### 1. Reading a pacing proposal (`proposals/`)

What the site says about a proposal (its pacing rules, its three filter values, what it requires and the verification it names) is drafted by a model from the proposal's own text.

- `Prompts.md`: the reading prompt. Three separate runs read each proposal. A pacing rule is listed for a proposal only when all three runs find it, and counts as in force for everyone from the start only when all three runs say so.
- `Block prompt.md`: a further prompt, for one more run that drafts the proposal's description, the pairs of Table 1 and how central each verification mechanism is to the proposal.
- `proposals.py`: the steps that need no judgement: preparing a run, checking that every passage a run quotes is in the source word for word, setting the runs side by side, and printing a proposal's entry.
- `Runs/`: the record of the runs made with the prompt version in force, one folder per proposal, with the prompt as given and every run's answer, and the notes written about each round.

### 2. Scoring a verification mechanism (`scoring/`)

- `Scoring method.md`: the method. Part 1 is the earlier method, kept for the record. Part 2 is the method the scores on the site follow: five criteria with five defined levels each; one model, fixed in advance, scores each mechanism in five separate runs from a sheet of passages quoted from the sources; one person then checks every score. Part 2 is written to be read on its own, and follows one score from its sources to the site as a worked example.
- `Prompts.md`: the two prompts (preparing the sheet of passages; scoring from it).
- `scoring.py`: the steps that need no judgement: making a round, filling the prompts, checking every passage against its source, combining the runs, building the page for the human check, and writing the scores as the site shows them.
- `Source files.json`: the sources each mechanism's sheet is prepared from.
- `Rounds/`: the record of every round: the prompts and scales as used, the sheets, every run's answer, the combined scores and notes on what was done. A round's `Scores for the site.json` is the file the site's data is a copy of.

## What is left out, and why

- **Quoted passages.** The runs work from passages copied word for word from papers and proposals. Those texts are not ours to republish at length, so each passage is kept here as its file, its page and its length in words, without its text. Files that consist mainly of such passages are not copied.
- **The sources themselves**, and the drafting file that holds the site's wording. The scripts read both, so they cannot be run from this repository alone. They are published as the record of the mechanical steps.

Anyone who holds the sources can check a result: each passage is identified by file and page, and each score names the passages it rests on.

## The model

Each record names the model its runs reported. The default model is Claude Opus, and versions 5.5 and 5.6 have been used.
