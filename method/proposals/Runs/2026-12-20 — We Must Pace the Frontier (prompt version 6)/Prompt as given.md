You are one of several readers working separately. You cannot see the others' answers.

Read one proposal for pacing frontier AI development and record what it would require. Use only the source files named below. Do not use anything else you know about the proposal or its authors, and do not look anything up.

The proposal is: We Must Pace the Frontier. Its source files, as text with a marker at the start of each page, are:

- <working folder>/amodei/Dario Amodei — We Must Pace the Frontier.pdf.txt (the file is named "Dario Amodei — We Must Pace the Frontier.pdf" in your answer)
- <working folder>/amodei/Dario Amodei — We Must Pace the Frontier, Part 2 (November 2026).pdf.txt (the file is named "Dario Amodei — We Must Pace the Frontier, Part 2 (November 2026).pdf" in your answer)

Read every page of every file. Then do four steps.

**Step 1. The obligations.** List each obligation the proposal would place on states, companies or other actors in order to slow, limit or stop frontier AI development, or to make such a limit checkable or enforceable. One entry per obligation. For each, give:

- "text": the obligation in one plain sentence, keeping the proposal's own numbers and thresholds.
- "quotes": one to three passages that state it. Copy each word for word, one to three sentences. Do not paraphrase, shorten with "..." or join two passages. Give the file name exactly as above and the page number from the marker.

Leave out background and motivation, how an institution is governed (voting, funding, withdrawal, amendment), and what an author or their organisation already does on its own account, unless the proposal is itself that organisation's commitment. Do not leave out a limit on pace because the text only raises it as a possibility: record it, and mark it as an option in step 3.

**Step 2. The verification the proposal names.** For each obligation, record how the proposal itself says compliance would be checked: "verification_named", in one plain phrase, with one or two word-for-word passages in "verification_quotes". Record only what the proposal states for that obligation. If it names no check, write "none named" and give no passage. Do not supply a check that would be sensible.

**Step 3. The site's pacing rules.** The site sorts obligations that limit pace into these pacing rules:

- Compute cap: A limit, as an amount or a share, on the computing power that a training run, an actor or AI research may use. Training below the limit continues, so verification must measure how much is used.
- Training pause: No frontier training at all by those covered, for a set period or until conditions are met. Chips are switched off, sealed or kept to running existing models, so verification must show that they are not training.
- Approved training: Training above a threshold needs prior approval and may be subject to conditions, such as inspectors present or limits on techniques.
- Release gating: A new model may not be released, or used, until it has passed agreed tests or a waiting period.
- Limits on AI improving AI: Restrictions on using frontier models for AI research, such as a waiting period before a new model may be used to build the next, or a cap on AI's share of research.
- Chip production cap: A limit on how many chips able to train frontier models may be made, as a yearly amount, a rate of growth or a halt. Verification must count what the factories make.
- Price-based measures: A tax on research compute or on model use, instead of a quantity limit.

For each obligation, give "site_rule": the name of the pacing rule it is an instance of. Give "none" in two cases, and say which in "why", in one line:

- the obligation is not itself a limit on pace, but makes a limit checkable or enforceable (a register, a duty to report, a control on transfers);
- the obligation is a limit on pace that fits none of the rules. Then also suggest a short name for it in "suggested_rule".

Where an obligation fits two pacing rules, give the closer one in "site_rule" and the other in "also_fits".

A ban on training runs above a threshold of computing power is a Compute cap when training below the threshold continues on the chips the proposal covers, and a Training pause when the chips it covers may not train at all. Training that continues only on hardware the proposal leaves outside its coverage does not make the ban a Compute cap. File each obligation under one pacing rule only.

For each obligation filed under a pacing rule, answer three questions:

- "status":
  - "adopted" when the limit is among the things the text recommends, proposes or requires. The mood of the verb does not decide: a recommendation worded with "should", "would" or "could" is adopted when the text puts it forward as part of what it proposes. A text that puts forward several measures to be used together adopts each of them.
  - "conditional" when the text proposes the limit, but it takes effect only if a stated condition is met or a named body decides to impose it. A rule that tests or reviews every case and acts only on those that fail is adopted, not conditional: the condition to record is one on whether the rule applies at all.
  - "option" when the text sets the limit beside alternatives without choosing it, names it as a possible later step, or mentions it without recommending it.
- "phase": "start" when it applies from the moment the proposal's regime begins; "later" when it begins only in a later phase.
- "coverage": "all" when it applies to every actor the proposal binds; "part" when it applies only to a named class of actors, sites or uses, such as a reserve or a fleet set apart from the rest. The question is about who and what is covered. A limit that applies above a threshold, or between two thresholds, applies to all: the threshold is part of the limit, not a narrowing of whom it covers.

Give the reason for the three answers in one line in "why_weight". Where the status is conditional or option, give in "status_quote" the passage that shows it, copied word for word. For an obligation with "site_rule": "none", leave these fields empty.

**Step 4. Three classifications.** For each, choose exactly one value and give one word-for-word passage that supports it.

- "physical_compute", how the proposal handles the chips able to train frontier models that are held by the actors it binds:
  - "Kept unconditionally": the actors the proposal binds keep their chips in use, and the proposal puts no register, monitoring or limit on those chips. A control on what may be sold or shipped to others does not count.
  - "Kept with restrictions": those actors keep their chips in use, but the proposal registers, tracks, gathers, monitors or limits how the chips are used or connected.
  - "Removed": in the proposal's end state the chips are destroyed, or replaced by chips that cannot train.
- "software_progress", how the proposal handles progress in algorithms and research:
  - "Restricted": the proposal places a rule directly on research or on software progress, such as a limit on training techniques or on using AI models to improve AI.
  - "Not targeted directly": the proposal limits computing power, training runs or releases only.
- "who_it_binds":
  - "One company's commitment": a company binds itself.
  - "National law": one state's law binds the actors under its jurisdiction.
  - "Agreement between states": states bind themselves and each other.

If the source files do not settle a classification, choose the closest value and say so in "why".

Last, give "text_kind": what kind of text the proposal is. Choose one of "agreement or treaty text", "plan in phases", "report or study", "essay", and say why in one line in "text_kind_why".

Return only this, as JSON:

```json
{"proposal": "We Must Pace the Frontier",
 "text_kind": "...", "text_kind_why": "",
 "obligations": [
  {"id": "O1", "text": "...",
   "quotes": [{"quote": "...", "file": "...", "page": 12}],
   "verification_named": "...",
   "verification_quotes": [{"quote": "...", "file": "...", "page": 14}],
   "site_rule": "...", "status": "adopted", "phase": "start", "coverage": "all", "why_weight": "",
   "status_quote": {"quote": "", "file": "", "page": 0},
   "also_fits": "", "why": "", "suggested_rule": ""}
 ],
 "classifications": {
  "physical_compute": {"value": "...", "quote": "...", "file": "...", "page": 3, "why": ""},
  "software_progress": {"value": "...", "quote": "...", "file": "...", "page": 3, "why": ""},
  "who_it_binds": {"value": "...", "quote": "...", "file": "...", "page": 3, "why": ""}
 }}
```

The JSON must be valid: straight double quotes around every name and text, a backslash before any double quote inside a passage, and no comma after the last item of a list.
