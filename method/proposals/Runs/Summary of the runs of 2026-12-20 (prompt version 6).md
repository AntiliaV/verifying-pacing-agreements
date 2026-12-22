# Summary of the runs of 20 December 2026 (prompt version 6)

*The workflow on the five proposals with prompt version 6, which is now the version in force and is frozen: the site's mapping of proposals to pacing rules was filled from these runs. Three separate runs per proposal, each with a working folder of its own, started from the Claude session of 20 December with the model set to Opus; every run reported its model as `claude-opus-5-5` (its own statement, not confirmed otherwise). The six runs for the MIRI agreement and Hardwired Pause are those of the test made earlier the same day with the same prompt; the other nine were made after the author asked for the full run. No human check has been done; human checks are postponed until the architecture is settled (`Decisions.md`).*

## The rule used to fill the site

For each obligation filed under a pacing rule, a run answers three questions: its status (adopted, conditional or option), its phase (from the start, or later) and its coverage (all the actors the proposal binds, or a named part). A pacing rule is listed for a proposal when all three runs find it as adopted or conditional. It is a main limit when all three runs find an obligation under it that is adopted, applies from the start and applies to all; otherwise the proposal "also contains" it. An option is not listed, and neither is a pacing rule found by one or two runs. The author chose on 20 December to keep "from the start" in the rule for a main limit.

## Results

- **Passages:** 854 across the 15 runs. The script matched 850. The other four are the passage of We Must Pace the Frontier (part 1) that differs from the extracted text by a single character.
- **Agreement between the runs:** of the 35 pairs of a proposal and a pacing rule, the three runs agree on whether the proposal contains the rule for 34.
- **The three filter values:** all 15 are given by all three runs and match the site.
- **Kind of text,** the same in all three runs: agreement or treaty text (MIRI agreement); plan in phases (AI 2040: Plan A); report or study (Building the Pause Button; Hardwired Pause); essay (We Must Pace the Frontier).

| Proposal | Main limits | Also contains | Found by one or two runs, not listed |
|----|----|----|----|
| MIRI agreement | Compute cap; Approved training | Chip production cap | Training pause (one run) |
| AI 2040: Plan A | Training pause | Compute cap; Approved training; Release gating; Limits on AI improving AI; Chip production cap | None |
| Building the Pause Button | Compute cap; Approved training; Chip production cap | Release gating | None |
| Hardwired Pause | Compute cap; Training pause; Approved training; Release gating; Chip production cap | None | None |
| We Must Pace the Frontier | Approved training; Release gating; Limits on AI improving AI | None | None |

One weight is not unanimous: Release gating for Building the Pause Button is a main limit in two runs and secondary in the third, so it is listed under "also contains".

## What changed on the site, against version 5

- **MIRI agreement:** Approved training is a main limit again; Training pause is no longer listed.
- **Hardwired Pause:** Compute cap is added as a main limit, and Approved training moves from "also contains" to main limit.
- The other three proposals are unchanged.

## Observations

These are observations from this round. None has been checked against the literature or reviewed by the other authors.

1. **"Main" means "adopted, in full, from the start".** It is wider than "central": for Hardwired Pause it includes the narrow rule that a changed version of an approved model needs approval.
2. **The phase requirement decides AI 2040: Plan A** and no other proposal. Its one main limit is the pause that opens the plan; the five pacing rules that begin when training resumes are listed under "also contains".
3. **The one pair on which the runs differ:** the MIRI agreement's rule that hardware is switched off where its use cannot be verified. One run files it as a Training pause; two file it as a measure that makes the limits checkable.
4. **Limits outside the seven pacing rules:** bans or limits on research and on algorithmic and hardware progress (MIRI agreement, AI 2040: Plan A); the general ban on developing superintelligence (MIRI agreement); a ceiling on capability (AI 2040: Plan A); a drawdown of the stock of chips able to train (Hardwired Pause).
5. **Cost.** About 3.1 million tokens for the 15 runs.

## What version 6 still does not do

Match the verification a proposal names to the site's mechanisms; write the proposal's paragraph, its row of strategic differences or its place on the chart; write a proposal as one data file the site reads; run a challenge against the three answers.
