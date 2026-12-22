# Test of the block prompt, version 1 (21 December 2026)

*`Block prompt.md` asks one more run, after the three reading runs, to draft what those runs do not settle in a proposal's block: the description, the pairs of Table 1 and how central each verification mechanism is. Tested on two proposals already on the site, a treaty text and a pair of essays, so that the drafts can be set against what the site has. One run each, by subagents that reported being `claude-opus-5-5` (not otherwise confirmed). No human has checked the drafts, and nothing from them was put on the site.*

| | MIRI agreement | We Must Pace the Frontier |
|----|----|----|
| Passages found word for word | 39 of 39 | 24 of 25 |
| Description | 119 words | 128 words |
| Mechanism values the same as the site's | 4 of 5 | 5 of 5 |
| Pairs drafted (with no check named) | 8 (0) | 8 (3) |
| Pairs on the site (with no check named) | 5 (0) | 7 (3) |
| Pairs resting on fewer than two of the three readers | 0 | 0 |

**What differs from the site.**

- MIRI agreement, cloud workload metering: the site has Partial, the run has Option ("named only as a preparatory step in the appendix on what can be done today").
- The pairs are longer than the site's (up to twenty words each, as the prompt allows) and more numerous for the MIRI agreement: the run adds the pause of a run on the treaty body's order, the ban on research towards superintelligence, and challenge inspections.
- We Must Pace the Frontier: the run's first part lists the three kinds of agreement with China, where the site lists the essay's three steps; the second part is close to the site's.
- Style: the descriptions write 10^24 where the site writes 10²⁴, and the second description calls the author a co-founder of Anthropic where the site says chief executive.

**To look at before relying on it.**

- One passage was not found (We Must Pace the Frontier, the check named for the capability thresholds). It may be in the other essay than the one the run named, or differ by a character.
- One run per proposal: unlike the filter values and the pacing rules, nothing here is confirmed by agreement between runs. The only checks are the passages and, for a proposal already on the site, the comparison above.

The drafts are in each run's folder (`block.json`); `python3 proposals.py record "<run folder>"` prints the block and these notes.
