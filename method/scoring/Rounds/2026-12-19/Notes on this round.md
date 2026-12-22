# Notes on the round of 19 December 2026

*What was done, so that the round can be repeated. The procedure is in `Scoring method.md`, draft revision, section 4.*

- **Mechanism:** chip production ledger only. It is a trial of the procedure.
- **Sources for the evidence sheet:** the ledger's page in `Website text.md` (its tables left out, so that no score was visible) and the papers and proposals that its background mapping cites and that are held as files: the MIRI agreement, *AI 2040: Plan A* and its verification plan, *Building the Pause Button*, *The Feasibility of a Hardwired Pause*, Amodei's essay, Sastry et al. (2024), the CNAS report and the Agenda. A collaborator's briefs on the mechanisms were left out.
- **Evidence sheet:** one Opus run, which reported its model as `claude-opus-5-5`. It was limited to 12 passages per criterion and returned 60. `scoring.py check-quotes` found all 60 word for word in their source files. Nothing was added or removed by hand.
- **Scoring runs:** five separate agents started from a Claude session, each asked for Opus. Each read one file, `Run prompt as given (ledger).md`, and nothing else (one tool call each), and returned its answer as text. Each reported its model as `claude-opus-5-5`; this is the model's own report and was not confirmed any other way.
- **Transcription:** the answers were returned as text and saved to `runs/` by the session that started the agents. Run 4's answer had a stray comma before four closing braces; the answer as returned is kept beside the corrected file.
- **Not yet done:** the human check.
