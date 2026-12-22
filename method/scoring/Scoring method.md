# Scoring method for the intervention mappings

*Agreed 12 November 2026; effectiveness yardstick and lifecycle tag revised 22 November 2026; effectiveness reframed as relevance to pacing 23 November 2026. Applies to the "Step 1" scores table in every background mapping in this folder.*

## Common yardstick

Effectiveness is scored as **relevance to pacing**. A verification tool does not itself slow AI development; what matters is whether the rule it lets us check would slow it if fully respected. The yardstick is the **routes to frontier capability progress**: *Pacing the Frontier* (Douglas et al. 2026, §3.2) lists four, namely more training compute, better algorithms, more elaborate post-training, and better elicitation of existing models. An intervention scores by how many routes the rule it verifies would close, net of what developers recover by substituting another route. A tool is therefore not penalised for only providing information; it scores low when what it verifies has little bearing on pacing.

The list of routes can grow as new routes appear (the Agenda flags continual learning, where models keep improving after deployment). A new intervention is scored by asking the same two questions: which routes would the rule it verifies close, and how easily can developers substitute another?

Each intervention is scored once, in the configuration the pacing proposals use it (e.g. FlexHEGs enforcing a cap or licence; inspections of declared sites backed by the ledger). Where another configuration would score differently, the note under the table says so.

## Criteria and anchors

5 = best, except **regulatory burden** and **invasiveness**, where 5 = heaviest.

| Criterion | 1 | 3 | 5 |
|----|----|----|----|
| Pacing effectiveness (relevance to pacing) | What it verifies has little bearing on pacing; 2 = verifies a rule that partly closes one route, or only at some sites | Verifies a rule that directly closes one route; others stay open and substitution is easy; 4 = verifies rules that close one route with little room to substitute, or several routes partly | Verifies rules that close most routes, with little room to substitute |
| Coverage and targeting | Reaches few relevant actors, or hits mainly beneficial work | Reaches declared or large actors; some spillover onto beneficial work | Reaches nearly all relevant actors, with little spillover |
| Verifiability and enforceability | Violations mostly undetectable | Detectable for declared or large activity; blind to undeclared activity | Detected quickly and with confidence; enforcement credible or automatic |
| Regulatory burden | Light reporting on records firms already keep | A new body plus periodic audits | A standing international inspectorate or new hardware standards |
| Robustness and flexibility | Breaks when circumstances shift; hard to lift | Degrades gracefully but needs active revision | Adapts by design; can be lifted without an overhang |
| Invasiveness for labs | Negligible effort; reveals nothing proprietary; no loss of control | Noticeable effort, or reveals strategically sensitive information | Major disruption, deep access to proprietary information, or others can stop labs' chips |

Invasiveness follows the project's definition (compliance effort; proprietary information revealed), extended with **loss of control** (who can stop or limit a lab's chips), which matters for hardware-enforced tools.

## Not scored on 1–5

- **Incentive compatibility:** stated in words, as *cooperate*, *circumvent* or *undermine*, for each of four actors: AI labs; chip and cloud firms; the leading state; the trailing state.
- **Readiness:** available now; in 1–3 years; in 3+ years.
- **Lifecycle stage (tag):** where the intervention acts in the Agenda's AI lifecycle (§3.1): *inputs and infrastructure*, *capability development*, or *use and distribution*. One or two stages per intervention. Upstream tools tend to be easier to observe but blunter; downstream tools more targeted but easier to circumvent.

## Process

1.  Each score gets a one-sentence justification (the bullets under each table) and a confidence level (low, medium, high).
2.  Two team members score independently, then reconcile differences and record the reason for any change.
3.  Scores are the authors' judgements, labelled as such wherever they appear.

## Display to policymakers

Scores are shown as 5-dot meters with a word, not as raw numbers: Low / Medium / High for effectiveness, coverage, verifiability and robustness (1–2, 3, 4–5); Light / Moderate / Heavy for burden and invasiveness. The justification is one click away.

------------------------------------------------------------------------

## Proposed revision (draft, not in force)

*Draft by Claude, 17 December 2026, for the project's authors. Section 4 was rewritten on 19 December 2026. Nothing above this line has changed, and the scores on the site still follow it. The reasons for each change are set out in a review of how other projects assess verification mechanisms, kept with the drafting files. In the scales below, levels 1, 3 and 5 keep the agreed wording (for targeting, the half of it about spillover); levels 2 and 4, and the invasiveness and readiness scales, are new.*

### 1. The setting, fixed before any score

Every score answers one question:

> How does this mechanism perform as part of verifying an agreement between states to pace frontier AI development, where each state applies the mechanism on its own territory and the other parties must be able to rely on the result?

A mechanism that also works under one state's law alone gets a tag saying so (below). It is not scored a second time.

### 2. Tags (facts, not scores)

| Tag | Values | Where the idea comes from |
|----|----|----|
| Where the evidence comes from | Reported by the party being verified; observed by a third party; read from hardware or the physical world | Koopmanschap & Barten (2026) |
| What deployment requires | One state can do it alone; needs the verified state's cooperation; needs firms' cooperation | Koopmanschap & Barten's "deployment requirement" |
| Works under national law alone | Yes; partly; no | Ansari's mapping of mechanisms to governance scenarios |
| Readiness | Currently deployable; near-term; requires R&D; speculative. Where sources disagree, the more conservative level; where variants of a mechanism differ, both | Ansari (2026), tied to technology readiness levels 7–9, 4–6, 2–3 and 1. Replaces "available now; in 1–3 years; in 3+ years" |
| Who bears the compliance cost | Governments; firms; both | Hatz & Lundgren's "distribution of burden". Takes over "compliance effort" from the definition of invasiveness (see section 6) |
| Lifecycle stage | Unchanged | — |

Incentive compatibility (expected behaviours of the four actors) is unchanged.

### 3. Five scored criteria, each with five defined levels

"Pacing effectiveness (relevance to pacing)" is no longer scored. The objectives mapping (`Verification objectives by rule (draft for review).md`) says which objectives of which rules a mechanism establishes.

5 = best, except regulatory burden and invasiveness, where 5 = heaviest.

| Criterion | 1 | 2 | 3 | 4 | 5 |
|----|----|----|----|----|----|
| Targeting | Hits mainly beneficial work | Hits beneficial work about as much as the activity the rule aims at | Some spillover onto beneficial work | Spillover limited to work that closely resembles the activity the rule aims at | Little spillover |
| Verifiability and enforceability | Violations mostly undetectable | Detectable only from the violator's own reports, or too late to act on | Detectable for declared or large activity; blind to undeclared activity | Detected with confidence for declared activity, in time to act; some evidence on undeclared activity | Detected quickly and with confidence; enforcement credible or automatic |
| Regulatory burden | Light reporting on records firms already keep | New records or reports from firms, handled by an existing body | A new body plus periodic audits | National bodies plus a shared international function (common standards, exchange of data, occasional joint checks) | A standing international inspectorate or new hardware standards |
| Robustness and flexibility | Breaks when circumstances shift; hard to lift | Works now but rests on a fixed parameter that is already moving (for example a compute threshold), with no way to revise it | Degrades gracefully but needs active revision | Stays useful if the compute needed for a violation falls tenfold, or has a built-in way to be revised; lifting it takes some unwinding | Adapts by design; can be lifted without an overhang |
| Invasiveness for labs | Self-report: the lab declares, and nobody checks on its premises or systems | Records held by another firm, or monitoring from outside the lab | On-site inspection of declared facilities, at intervals | Continuous observation, or mechanisms built into the lab's hardware | As 4, and another party can stop or limit the lab's chips |

Two rules of use:

- **Verifiability is scored on the easiest listed failure scenario**, not on the typical case, and the justification names that scenario. (Strait & Edmunds assess a regime by its least-detectable evasion path; Baker et al. by its weakest subgoal.)
- **Invasiveness moves one level up** if what is disclosed is among the lab's most sensitive assets in readable form (weights, code, training data), **and one level down** if a privacy-preserving technique limits disclosure to the answer on compliance. Levels 1 to 4 are Hatz & Lundgren's four access levels; level 5 is the project's own "loss of control"; the adjustment follows Hatz & Lundgren and the three factors in Harack et al.

### 4. Who scores, and confidence

*Rewritten on 19 December 2026. One AI model, fixed in advance, does the scoring, and one person checks it. The procedure is sized for one person working on the project, which is the case for now: it requires no second scorer. This replaces the version of 17 December, in which three people scored alone and Claude proposed no scores. The reason: the method must be documentable for whichever AI model has to do the scoring.*

*Model changed on 22 December 2026, from Claude Opus 5.5 to Claude Opus 5.6. The runs started that day reported `claude-opus-5-6`, where those of 19 and 20 December had reported `claude-opus-5-5`; the name is each run's own report. As step 6 below requires, all five mechanisms were scored again in the round of 22 December, and the earlier rounds are kept.*

**Fixed before any run, and written into the record:** the setting (section 1); the scales and the rules of use (section 3); the scoring prompt; the model, Claude Opus 5.6, with its exact version name (`claude-opus-5-6`); the number of runs, five.

1. **Evidence sheet.** For each mechanism, one sheet lists the passages that bear on each criterion, word for word, each with its source file and its page or section. An Opus 5.6 run that gives no scores prepares it, from the mechanism's page and the sources that page cites. A script confirms that every passage appears in its source file. The person checking may add passages. The sheet is then frozen.
2. **Blind runs.** Five separate Opus 5.6 runs score each mechanism. A run sees the setting, the scales, the rules of use and that mechanism's evidence sheet. It does not see the scores on the site, the other runs, or the scores of any other mechanism. For each criterion it returns a level from 1 to 5, or "cannot score from this evidence"; the passages it relied on; and one sentence of justification. For verifiability it names the failure scenario.
3. **Combining the runs.** The score is the median of the five levels. Confidence is high if all five runs gave the same level, medium if they were within one level of each other, low otherwise. A criterion is flagged if confidence is low or if any run could not score it. The published justification is that of the first run, in run order, that gave the median level.
4. **One human check.** One person (one of the authors) checks every combined score against the evidence sheet, flagged ones first. She may change a score. Each change is recorded with its reason, and the record keeps both values. (In Hatz & Lundgren, human checking changed 72 of 180 values coded by a language model, and two runs of the model agreed on 74% of values.) The record reports how many scores she changed; since she sees the model's score before judging, that figure understates disagreement. If there come to be too many scores to check each one, she checks every flagged score and a random sample of the rest, and the record says which.
5. **The record.** Kept for every scoring round: the setting, scales and prompt as used; the model's version name and the date; the evidence sheets; the full output of every run; the combined table; the human changes.
6. **When something changes.** A change to the setting, the scales, the prompt or the model means every mechanism is scored again, and the earlier record is kept. A new source for one mechanism means a new evidence sheet and new runs for that mechanism only.

**Where it lives.** The folder `Scoring/` holds the two prompts (`Prompts.md`), the script for the steps that need no judgement (`scoring.py`: make a round, check the passages against their sources, combine the runs, write the final table), the page for the human check (`Check tool/`), and one folder per round under `Rounds/`.

**What "reproducible" means here.** Two rounds with the same inputs will not always give the same level. What is fixed is the procedure; every output is kept; and the spread between runs is published as confidence. Agreement between runs shows that the model is stable, not that it is right: runs of one model share its blind spots. The one human check is the only guard against that in this version, and the site should say that the scores are produced by a model and checked by one author.

**Left out for now, for lack of people; to add when the team allows.** A second person scoring or checking independently. A blind comparison, in which a person scores a mechanism before seeing the runs, which would measure how far the model and a person agree. Invasiveness scored separately by someone with experience inside an AI developer. (In the Arms Control Evaluation Criteria, protection of sensitive information is the one criterion examined from the inspected side only.)

### 5. First use

The next mechanism added to the site is scored this way first, before the existing mechanisms are rescored.

### 6. What this changes in what the group agreed

Each change applies one principle: a criterion measures one thing, and nothing is measured twice. The other authors have not yet reviewed them.

1. **Scores apply to one stated setting**, an agreement between states. Before, each mechanism was scored "in the configuration the pacing proposals use it".
2. **Relevance to pacing is no longer scored.** It rated the rule, not the mechanism; the objectives mapping now says what a mechanism establishes.
3. **"Coverage and targeting" becomes "Targeting".** Which actors a mechanism reaches, declared or not, is what the completeness objectives record. Scoring it as well would count it twice. What is left is spillover onto work the rule does not aim at.
4. **Invasiveness no longer includes compliance effort.** It keeps how far others reach into a lab: access, what is disclosed, and loss of control. Effort is a cost, and is recorded in the tag "Who bears the compliance cost". This changes the project's definition of invasiveness, so it needs the group's agreement more than any other point.
5. **Readiness uses four published levels** in place of three time bands.
6. **An AI model scores and one person checks** (section 4). The agreed process has two team members score independently and reconcile. One person works on the project for now, so that cannot be a requirement: five blind runs of one model, fixed in advance, give the score and its confidence, and one person checks every score against the evidence.

The display is unchanged: five dots and a word.
