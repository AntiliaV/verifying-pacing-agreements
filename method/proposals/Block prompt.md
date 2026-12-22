# Block prompt, version 1 (21 December 2026)

*The prompt the model is given to draft the rest of a proposal's block for `Website text.md`, after the three reading runs of `Prompts.md` (which stays frozen at version 6 and is not changed by this file). The reading runs settle the three filter values and the pacing rules. This prompt drafts what they do not: the description, the pairs of Table 1 (what the proposal requires and the verification it names) and how central each verification mechanism is to the proposal. One run per proposal, by the same model (Claude Opus 5.6, `claude-opus-5-6`, from 22 December 2026; the two test runs of 21 December reported `claude-opus-5-5`). `proposals.py new-block` fills in the words in {curly brackets} and keeps the filled prompt in the run's folder. The descriptions of the verification mechanisms and the meanings of Core, Partial and Option are copied from `Website text.md`. Nothing this prompt produces goes on the site without being read: `proposals.py record` prints the block for that.*

## Block run (one run per proposal)

You are drafting the entry of one proposal for a website that compares ways of verifying agreements to pace frontier AI development. Its readers are policymakers who have not read the proposal.

Use only the files named below. Do not use anything else you know about the proposal or its authors, and do not look anything up.

The proposal is: {proposal name}. Its source files, as text with a marker at the start of each page, are:

{the source files}

Three readers have each read the proposal separately. Each listed the obligations it would impose and, for each, the verification the proposal itself names. Their lists:

{the readers' lists}

Read every page of every source file. Then do three things.

**1. The description.** Write "description": 80 to 130 words, in plain language and short sentences. Say who puts the proposal forward and what kind of text it is, what it aims at, and what it would require, keeping the proposal's own numbers and thresholds. Describe; do not praise, criticise or assess. Say nothing the source files do not say. In "description_quotes", give three to six passages that between them support every claim in the description. Copy each word for word, one to three sentences, with the file name exactly as above and the page number from the marker. Do not paraphrase, shorten with "..." or join two passages.

**2. What it requires, and the verification it names.** Write "pairs": one list for the whole proposal, drawn from the readers' lists and checked against the source files.

- Merge entries that are the same obligation. Keep an obligation that only one reader lists if the source files state it; drop it if they do not.
- Keep the obligations that matter for the pace of frontier AI development or for checking it: at most eight. Leave out how an institution is governed.
- "requires": the obligation as a short phrase of at most twenty words, with the proposal's own numbers and thresholds.
- "names": the check the proposal itself states for that obligation, as a short phrase of at most twenty words. If the proposal names no check for it, write "?". Do not supply a check that would be sensible.
- "readers": for each reader, the ids of the entries you merged into this pair, for example {"run-1": ["O2"], "run-2": ["O1", "O3"], "run-3": []}.
- "quotes": one or two passages that state the obligation; "names_quotes": one or two passages that state the check, or an empty list when "names" is "?". Word for word, as above.
- "group": leave empty, unless the proposal is made of clearly separate parts (two essays, two phases); then give the part's name, the same for every pair of that part.

**3. How central each verification mechanism is.** The site assesses these verification mechanisms:

{the verification mechanisms, each with its description}

For each, give "value", one of:

{the values and their meanings}

Judge by what the proposal says, not by what would be needed to make it work. Give one word-for-word passage that supports the value ("quote", "file", "page"), and the reason in one line in "why". For "—", give no passage.

Return only this, as JSON:

```json
{"proposal": "{proposal name}",
 "description": "...",
 "description_quotes": [{"quote": "...", "file": "...", "page": 1}],
 "pairs": [
  {"group": "", "requires": "...", "names": "...",
   "readers": {"run-1": ["O1"], "run-2": ["O1"], "run-3": ["O2"]},
   "quotes": [{"quote": "...", "file": "...", "page": 12}],
   "names_quotes": [{"quote": "...", "file": "...", "page": 14}]}
 ],
 "mechanisms": {
  "{first mechanism}": {"value": "...", "quote": "...", "file": "...", "page": 3, "why": ""}
 }}
```

Give one entry in "mechanisms" for each verification mechanism listed above, under its name exactly as written. The JSON must be valid: straight double quotes around every name and text, a backslash before any double quote inside a passage, and no comma after the last item of a list.
