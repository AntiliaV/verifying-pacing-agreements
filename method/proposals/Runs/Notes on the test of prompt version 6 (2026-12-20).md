# Notes on the test of prompt version 6 (20 December 2026)

*A retest on the two proposals where, under version 5, one entry turned on a single run: the MIRI agreement and Hardwired Pause, three runs each. Version 6 clarifies two things: the coverage question is about which actors, sites or uses a limit covers, not about which training runs fall above a threshold; and a ban above a threshold is a Compute cap only if training below it continues on the chips the proposal covers. Every run reported its model as `claude-opus-5-5` (its own statement). The site is unchanged: its mapping comes from version 5. No human check has been done.*

## What came out

| Proposal | Version 5 (on the site) | Version 6 (test) |
|----|----|----|
| MIRI agreement | Main limits: Compute cap. Also contains: Training pause; Approved training; Chip production cap | Main limits: Compute cap; Approved training. Also contains: Chip production cap. Training pause is found by one run only |
| Hardwired Pause | Main limits: Training pause; Release gating; Chip production cap. Also contains: Approved training. Compute cap found by two runs | Main limits: Compute cap; Training pause; Approved training; Release gating; Chip production cap. Also contains: none |

- **Passages:** 444 across the six runs, all matched by the script.
- **The two entries the retest was for are settled.** Approved training is a main limit of the MIRI agreement in all three runs. For Hardwired Pause, all three runs file the ban on training models above a threshold under Training pause, and the bound on each state's training capacity under Compute cap.
- **Hardwired Pause:** the three runs agree on every pacing rule and on its weight.

## Observations

These are observations from one test on two proposals.

1. **One entry became less stable.** Under version 5 all three runs filed, as a conditional Training pause, the MIRI agreement's rule that hardware is switched off where its use cannot be verified. Under version 6 one run does; the other two file it under no pacing rule, as a measure that makes the limits checkable. Nothing in version 6 was aimed at it.
2. **"Main" now means "applies in full from the start", which is wider than "central".** Under the clarified coverage question, the rule that a changed version of an approved model needs approval is a main limit of Hardwired Pause in all three runs. It is adopted, applies from the start and applies to all, but it is a narrow rule.
3. **Each revision of the prompt has settled the entries it aimed at and moved one or two others.** Across versions 3, 5 and 6 the three runs disagree on about three of the 35 pairs of a proposal and a pacing rule in a full round, and on one of the 14 pairs here.
