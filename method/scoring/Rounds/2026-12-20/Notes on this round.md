# Notes on the round of 20 December 2026

*What was done, so that the round can be repeated. The procedure is in `Scoring method.md`, draft revision, section 4.*

- **Why a second round:** in the round of 19 December the runs counted the audits and inspections that proposals pair with the ledger as part of the ledger. Version 2 of the prompts tells the model to assess a mechanism alone.
- **Mechanism:** chip production ledger only.
- **Sources for the evidence sheet:** the same as on 19 December: the ledger's page in `Website text.md` (its tables left out) and the papers and proposals its background mapping cites that are held as files. A collaborator's briefs on the mechanisms were left out.
- **Evidence sheet:** one Opus run, which reported its model as `claude-opus-5-5`. It returned 57 passages, three of them marked as also about physical chip inspection. `scoring.py check-quotes` found all 57 word for word in their source files. Nothing was added or removed by hand.
- **Scoring runs:** five separate agents started from a Claude session, each asked for Opus. Each read one file, `Run prompt as given (ledger).md`, and nothing else (one tool call each), and returned its answer as text. Each reported its model as `claude-opus-5-5`; this is the model's own report and was not confirmed any other way.
- **Transcription:** the answers were returned as text and saved to `runs/` by the session that started the agents. All five were valid as returned.
- **Result:** the five runs gave the same level on every criterion. Against the first round, invasiveness for labs went from 3 to 2; the other four levels did not change.
- **Not yet done:** the human check.
