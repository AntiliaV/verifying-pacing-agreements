# Scoring method for the verification mechanisms

*How the scores of the verification mechanisms on the site are produced: what is scored, on which scales, by which procedure, and where the record of each score is kept.*

## 1. What is scored, and in which setting

The site describes each verification mechanism in two ways. What the mechanism can establish is recorded objective by objective: for each pacing rule, the site says which verification objectives the mechanism establishes or supports. That part is not scored. The scores cover what remains: how well the mechanism performs, and what it costs those it applies to.

A score is a level from 1 to 5 on one of five criteria. Since a level only has a meaning relative to a stated situation, every score answers the same question, which we call the setting:

> How does this mechanism perform as part of verifying an agreement between states to pace frontier AI development, where each state applies the mechanism on its own territory and the other parties must be able to rely on the result?

The setting is fixed before any score is given. A mechanism that also works under one state's law alone is not scored a second time; a tag records it (section 3).

## 2. The five criteria and their levels

Each criterion measures one thing, and nothing is measured twice:

| Criterion | What it measures |
|----|----|
| Targeting | How far the mechanism falls on work that the pacing rule does not aim at. Which actors the mechanism reaches is not part of it, since the verification objectives already record this. |
| Verifiability and enforceability | Whether a violation would be detected, with what confidence, and in time to act on it. |
| Regulatory burden | What governments have to set up and run for the mechanism to work. |
| Robustness and flexibility | Whether the mechanism stays useful as circumstances change, in particular as training needs less computing power, and how easily it can be revised or lifted. |
| Invasiveness for labs | How far others reach into an AI lab: the access they have, what is disclosed to them, and whether they can stop or limit the lab's chips. The effort of complying is a cost, and is not part of this criterion. |

For targeting, verifiability and robustness, 5 is best. For regulatory burden and invasiveness, 5 is heaviest. Each of the five levels has its own definition, so that a level 2 or a level 4 describes a situation and is not only a point between two others:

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

A failure scenario is one of the ways of evading or defeating a mechanism that its page on the site lists (for the chip production ledger, for example, chips that are kept off the register). The first rule therefore means that a mechanism which detects most violations well, but leaves one easy way round, is scored on that way round. The second rule keeps the invasiveness scale about access, while still letting what is disclosed move the score.

## 3. What is recorded as a tag and not scored

Some properties of a mechanism are facts with a small number of possible values, and placing them on a scale from 1 to 5 would add nothing. They are recorded as tags:

| Tag | Values |
|----|----|
| Available | Now; in 1–3 years; in 3+ years |
| Works under one state's law alone | Yes; partly; no |
| Needs the cooperation of the state being verified | Yes; partly; no |
| Lifecycle stage | Inputs and infrastructure; capability development; use and distribution (one or two stages per mechanism) |
| Expected behaviours | Cooperate, circumvent or undermine, stated for each of four actors: AI labs; chip and cloud firms; the leading state; the trailing state |

The second tag follows Ansari (2026), who rates how well each kind of mechanism fits regulation by one state. The lifecycle stages are those of *Pacing the Frontier* (§3.1): mechanisms that act upstream tend to be easier to observe but blunter, while mechanisms that act downstream are more targeted but easier to circumvent.

## 4. Terms used in the procedure

| Term | Meaning |
|----|----|
| Run | One separate session of the model. A run starts with no memory of any other run, and sees only what its prompt gives it. |
| Round | One complete application of the procedure to a set of mechanisms, with the setting, the scales, the prompts, the model and the number of runs fixed in advance. Each round is kept in its own folder and is never overwritten. |
| Evidence sheet | For one mechanism, the list of passages that bear on each criterion. Each passage is copied word for word from the mechanism's page on the site or from a source that page cites, and is given with its source file and its page or section. |
| Frozen | Once its passages have been checked, an evidence sheet is not changed during the round, so that every run scores from the same evidence. |
| Blind run | A run that scores one mechanism without seeing the scores on the site, the other runs or the scores of any other mechanism. |
| Median | The middle value of the levels the runs gave. With five runs that gave 4, 3, 3, 3 and 3, the median is 3. |
| Confidence | How far the runs agreed: high, medium or low (section 5, step 3). It describes the stability of the model, not the correctness of the score. |
| Flagged | A score that the person checking should look at first, because the runs disagreed by more than one level or because a run could not score it. |
| Record | Everything a round used and produced, kept so that each score can be traced back to the passages it rests on. |

## 5. The procedure, step by step

One AI model, fixed in advance, does the scoring, and one person checks it. Two considerations led to this design. The method has to be documentable for whoever does the scoring, whether a person or an AI model, so that a change in the method can be followed by a new round without delay. Additionally, the procedure is sized for one person working on the project, and therefore requires no second scorer.

**Fixed before any run, and written into the record:** the setting (section 1); the scales and the rules of use (section 2); the two prompts (`Prompts.md`); the model, Claude Opus 5.6, with its exact version name (`claude-opus-5-6`); the number of runs, five.

1. **Evidence sheet.** For each mechanism, a run of the model that gives no scores prepares the evidence sheet, from the mechanism's page and the sources that page cites. Preparing the evidence in a run of its own keeps the choice of passages apart from the judgement on them. A script then confirms that every passage appears word for word in its source file, which guards against passages that the model altered or invented. The person checking may add passages. The sheet is then frozen.
2. **Blind runs.** Five separate runs score each mechanism. A run sees the setting, the scales, the rules of use and that mechanism's evidence sheet, and nothing else. For each criterion it returns a level from 1 to 5, or "cannot score from this evidence"; the passages it relied on; and one sentence of justification. For verifiability it names the failure scenario. Since the runs are blind, a level depends on the evidence and the scale alone, and cannot drift towards an earlier score or towards the score of another mechanism.
3. **Combining the runs.** The score is the median of the five levels. Confidence is high if all five runs gave the same level, medium if they were within one level of each other, and low otherwise. A criterion is flagged if confidence is low or if any run could not score it. The published justification is that of the first run, in run order, that gave the median level.
4. **One human check.** One person (one of the authors) checks every combined score against the evidence sheet, flagged ones first. She may change a score. Each change is recorded with its reason, and the record keeps both values. (In Hatz & Lundgren, human checking changed 72 of 180 values coded by a language model, and two runs of the model agreed on 74% of values.) The record reports how many scores she changed; since she sees the model's score before judging, that figure understates disagreement. If there come to be too many scores to check each one, she checks every flagged score and a random sample of the rest, and the record says which.
5. **The record.** Kept for every round: the setting, the scales and the prompts as used; the model's version name and the date; the evidence sheets; the full output of every run; the combined table; the human changes.
6. **When something changes.** A change to the setting, the scales, a prompt or the model means that every mechanism is scored again, and the earlier record is kept. A new source for one mechanism means a new evidence sheet and new runs for that mechanism only.

**What "reproducible" means here.** Two rounds with the same inputs will not always give the same level. What is fixed is the procedure; every output is kept; and the spread between runs is published as confidence. While agreement between runs shows that the model is stable, it does not show that the model is right, since runs of one model share its blind spots. The one human check is the only guard against that, and the record of each round states how many of its scores have had it.

## 6. A worked example: the chip production ledger, robustness and flexibility

The example follows one score through the round of 22 December 2026 (`Rounds/2026-12-22/`), from the sources to the level shown on the site.

*The evidence sheet.* The run that prepares the sheet returned 57 passages for the chip production ledger, of which 11 bear on robustness and flexibility (passages P35 to P45). The script found each of them word for word in its source. Four of them carry most of the weight in what follows:

| Passage | Source | What it says, in our words |
|----|----|----|
| P35 | *MIRI agreement*, p. 8 | The computing power needed to train a model of a given capability falls about threefold a year, so the size of cluster that has to be monitored shrinks every year. |
| P36 | *MIRI agreement*, p. 28 | The threshold above which clusters are registered may have to be lowered, and a body is given the task of revising it. |
| P40 | *Hardwired Pause*, p. 121 | In the weakest scenario for detecting concealed chips, the ledger survives roughly six-fold gains in training efficiency; in the next scenario, with a low level of cooperation between states, it lasts through the first tenfold gain. |
| P41 | *Hardwired Pause*, p. 121 | A complete census of chips is not needed on the first day, but has to be completed shortly after the first tenfold gain. |

*The five blind runs.* Each run compared these passages with the five levels of the scale. The choice lay between level 3 ("Degrades gracefully but needs active revision") and level 4 ("Stays useful if the compute needed for a violation falls tenfold, or has a built-in way to be revised; lifting it takes some unwinding"):

| Run | Level | Passages it relied on |
|----|----|----|
| 1 | 4 | P35, P36, P37, P40, P41 |
| 2 | 3 | P35, P36, P37, P40, P41, P42, P45 |
| 3 | 3 | P35, P36, P37, P40, P41 |
| 4 | 3 | P35, P36, P37, P40, P41 |
| 5 | 3 | P35, P36, P37, P40, P41 |

Run 1 gave more weight to the body that can revise the threshold (P36) and to the estimate that the ledger lasts through the first tenfold gain (P40), which are the two conditions of level 4. The other four runs gave more weight to the six-fold estimate in the weaker scenario and to the fact that the threshold has to be actively lowered and the census completed, which is the situation level 3 describes.

*Combining.* The median of 4, 3, 3, 3 and 3 is 3. Since the runs were within one level of each other, confidence is medium, and the score is not flagged. The published justification is that of run 2, the first run in run order that gave level 3: "The covert-evasion margin is estimated to survive roughly six-fold training-efficiency gains in the weaker concealment scenario and more with better cooperation, so it erodes gradually, but the chip threshold must be actively lowered and the census completed as efficiency improves, while indigenous supply chains can grow outside the ledger."

*What the site shows.* The meter "Holds up over time" on the ledger's page shows three points out of five and the word "Medium". Clicking it opens the justification, the confidence and the definition of level 3.

*What the example also shows.* The ledger had been scored two days earlier from the same evidence sheet and the same prompt, and all five runs had then given level 4. The runs of 22 December reported a newer version of the model than those of 20 December. This is what "reproducible" means in section 5: the procedure and the record are fixed, while a level can move by one between rounds, which is why the confidence is published and why a person checks each score.

## 7. What the procedure checks, and what it does not

- **Checked by a script, for every evidence sheet:** that each passage appears word for word in its source file.
- **Checked by a person:** every combined score, against the evidence sheet (section 5, step 4). The file `Scores for the site.json` of a round records how many of its scores have had this check.
- **Not checked by the procedure:** whether an evidence sheet misses a relevant passage (the person checking may add passages, but nothing measures what is missing); whether a person scoring blind would agree with the model; and the model's version name, which is each run's own report.

**What the procedure does not include.** A second person scoring or checking independently. A blind comparison, in which a person scores a mechanism before seeing the runs, which would measure how far the model and a person agree. Invasiveness scored separately by someone with experience inside an AI developer. (In the Arms Control Evaluation Criteria, protection of sensitive information is the one criterion examined from the inspected side only.)

## 8. Where each file is

The files are in the folder `Scoring/` of the drafting folder, and are copied to `method/scoring/` in the site's public repository. The passages themselves are left out of the public copies, which keep each passage's file, page and length.

| File | What it holds |
|----|----|
| `Prompts.md` | The two prompts: one for preparing an evidence sheet, one for a scoring run. |
| `scoring.py` | The steps that need no judgement: making a round, filling the prompts, checking the passages against their sources, combining the runs, building the page for the human check, and writing the scores for the site. It gives no scores. |
| `Source files.json` | The sources each mechanism's evidence sheet is prepared from. |
| `Check tool/` | The page on which the person checking sees each score with its passages and records her decision. |
| `Rounds/<date>/` | The record of one round: `round.json` (the model and the number of runs), `scales.json` and `Prompts as used.md` (the scales and prompts as used), `evidence/` (the frozen sheets), `runs/` (every run's answer), `combined.json` (the medians, the confidence and the flags), `Notes on this round.md` (what was done), and, once the check is made, `Human check.json` and `Final scores.md`. |
| `Rounds/<date>/Scores for the site.json` | The scores as the site shows them: for each mechanism and criterion, the level, the confidence, the published justification and, for verifiability, the failure scenario; and how many of the scores a person has checked. The site's data file is a copy of it, and the site's validator fails if the two differ. |
