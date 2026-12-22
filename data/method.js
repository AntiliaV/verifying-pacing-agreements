// Pacing explorer: the scoring method and the display settings.
//
// "howWeScore" and "sectionTitles" come from "Website text.md" (checked by
// tools/validate_data.py). The rest sets how scores are shown:
//   criteria    the five criteria, in display order; "label" is the name shown on the site,
//               "technical" the name used in the scoring method (Scoring method.md, Part 2).
//               kind "benefit": 5 is best. kind "cost": 5 is heaviest.
//   words       the word shown next to a meter, by score 1 to 5.
//   colours     blue dots (benefit), brown squares (cost), hollow marks (empty).
//   topN        how many rows the two ranked summaries show (most core tools; most popular rules)
//   captions    the numbers of the main page's tables and figure ("Table 1" …), shown before
//               their titles.
//   routes      the names of the four routes to more capable AI, used by the package
//               builder's blind-spot list (each tool's "routes" field says which it reaches).
//   builder     the numbers used by the package builder (js/builder.js). Changing them
//               changes its results; run tests.html (or node js/builder.tests.js) afterwards.
// Must stay valid JSON after "window.PACING_METHOD =".

window.PACING_METHOD = {
  "sectionTitles": {
    "summary": "Executive summary",
    "methodology": "Methodology",
    "proposals": "Pacing proposals and the pacing rules they impose",
    "tools": "Verification mechanisms",
    "builder": "Verification package builder",
    "appendix": "Appendix",
    "howWeScore": "How we score",
    "glossary": "Glossary"
  },
  "labels": {
    "learnMore": "Learn more →",
    "allTools": "← All verification mechanisms",
    "previous": "Previous",
    "next": "Next",
    "introduction": "Introduction",
    "overview": "Overview",
    "achieves": "What it achieves",
    "costs": "What it costs",
    "behaviours": "Expected behaviours",
    "actor": "Actor",
    "stance": "Expected stance",
    "why": "Why",
    "contribution": "Under ideal conditions, how does this contribute to pacing?",
    "failures": "Failure scenarios",
    "burden": "Regulatory burden",
    "sources": "Sources",
    "readMore": "Read the long-form article →",
    "whereTheySit": "Proposals by how far they would slow the frontier and who they would bind",
    "whatEachSays": "Implicit gaps in pacing proposals",
    "decompose": "Decomposing pacing proposals into pacing rules",
    "onThisScale": "On this scale",
    "policyQuestions": "Three practical policy questions",
    "reliesOn": "Verification mechanisms most core to the proposals",
    "rulesTable": "The most popular rules, the proposals that impose them and what the mechanisms establish",
    "proposalsConsidered": "Pacing proposals considered",
    "strategicDifferences": "Strategic differences between proposals",
    "invasivenessDifferences": "Invasiveness differences between proposals",
    "strategicTable": "Four strategic choices, by proposal",
    "saysTable": "Pacing rules and the verification each proposal names",
    "rulesGridTable": "The pacing rules each proposal imposes",
    "rulesGridMain": "In force for everyone from the start",
    "rulesGridAlso": "Later, conditional, or for some actors only",
    "reliesTable": "The verification mechanisms most core to the selected proposals, ranked",
    "workarounds": "Who would work around it",
    "noWorkarounds": "Every actor is expected to cooperate with every mechanism in this package.",
    "rulesSummary": "Summary: verification mechanisms implied by the most popular pacing rules",
    "saysRule": "Pacing rule it would impose",
    "saysNamed": "Verification it names",
    "saysLeft": "Left to be worked out",
    "checks": "Checks?",
    "establishes": "What this package establishes",
    "status": "Status",
    "tools": "Verification mechanisms",
    "statusEstablished": "Established",
    "statusSupported": "Supported",
    "statusOpen": "Open",
    "notInPackage": "Not in this package",
    "toolsInPackage": "Mechanisms in this package",
    "pickHint": "Tick or untick a mechanism to see what the package then establishes.",
    "backToSuggested": "Back to the suggested package",
    "chosenByHand": "Chosen by hand",
    "establishesPart": "Establishes an objective",
    "rulesToVerify": "Pacing rules to verify",
    "startFromProposal": "Start from a proposal",
    "noProposal": "No proposal",
    "rulesHint": "Tick the pacing rules a proposal or bill imposes. With none ticked, every rule is considered.",
    "maxInvasiveness": "Maximum acceptable invasiveness for AI labs",
    "maxBurden": "Maximum acceptable burden on government",
    "mustLegend": "Each mechanism must",
    "mustNow": "Be available now",
    "mustNational": "Work under one state's law alone",
    "mustUnilateral": "Not need the cooperation of the state being verified",
    "noConditions": "No condition",
    "cost": "What these choices cost",
    "everyRule": "Every pacing rule",
    "addsEvidence": "Adds evidence",
    "exploreProposals": "Explore proposals",
    "exploreMechanisms": "Explore verification mechanisms",
    "searchProposals": "Search proposals",
    "searchMechanisms": "Search verification mechanisms",
    "selectProposals": "Tick the proposals to work with",
    "selectedProposals": "Selected proposals",
    "noneSelected": "No proposal is selected. Tick one above to see it here.",
    "noneSelectedSays": "No proposal is selected. Tick one in “Explore proposals” to see the pacing rules it would impose and the verification it names.",
    "noneSelectedCore": "No proposal is selected. Tick one in “Explore proposals” to see which verification mechanisms it relies on.",
    "noMatch": "Nothing matches the search and the filters.",
    "clearFilters": "Clear search and filters",
    "selectAll": "Tick all shown",
    "selectNone": "Untick all",
    "filterRule": "Pacing rule it helps verify",
    "filterKind": "What it establishes",
    "filterStage": "Where it acts",
    "anyOption": "Any",
    "showAllProposals": "Show all proposals",
    "hideProposals": "Hide the list",
    "strategicConsiderations": "Strategic considerations",
    "setting": "Who the pacing rules would bind",
    "settingNational": "One state's law",
    "settingStates": "An agreement between states",
    "weightsLegend": "How much does each matter?",
    "weightsHint": "From 0 (does not matter) to 4 (matters most).",
    "dimAssurance": "Assurance",
    "dimIntrusiveness": "Low intrusiveness for AI labs",
    "dimCost": "Low cost for government",
    "dimFeasibility": "Feasibility",
    "colAssurance": "Assurance",
    "colIntrusiveness": "Intrusiveness",
    "colCost": "Cost",
    "colFeasibility": "Feasibility",
    "frontier": "Packages that no other package beats",
    "frontierPackage": "Package",
    "frontierBestFor": "Comes first for",
    "frontierThis": "Shown above",
    "frontierOpen": "Show this package",
    "weights": "Weights",
    "ofAllWeights": "of all weights",
    "scenario": "Scored on this failure scenario",
    "confidence": "Confidence",
    "levels": "What each level means, from 1 to 5"
  },
  "howWeScore": {
    "intro": "We score each verification mechanism on the criteria below, shown on five-point meters (dots for what a mechanism achieves, squares for what it costs). Every score answers the same question: how does the mechanism perform as part of verifying an agreement between states to pace frontier AI development, where each state applies the mechanism on its own territory and the other parties must be able to rely on the result? What a mechanism can establish is not scored: it is recorded as the verification objectives the mechanism establishes or supports.",
    "table": {
      "header": [
        "Shown as",
        "1",
        "2",
        "3",
        "4",
        "5"
      ],
      "rows": [
        [
          "Spares beneficial work",
          "Hits mainly beneficial work",
          "Hits beneficial work about as much as the activity the rule aims at",
          "Some spillover onto beneficial work",
          "Spillover limited to work that closely resembles the activity the rule aims at",
          "Little spillover"
        ],
        [
          "Detects violations",
          "Violations mostly undetectable",
          "Detectable only from the violator's own reports, or too late to act on",
          "Detectable for declared or large activity; blind to undeclared activity",
          "Detected with confidence for declared activity, in time to act; some evidence on undeclared activity",
          "Detected quickly and with confidence; enforcement credible or automatic"
        ],
        [
          "Holds up over time",
          "Breaks when circumstances shift; hard to lift",
          "Works now but rests on a fixed parameter that is already moving (for example a compute threshold), with no way to revise it",
          "Degrades gracefully but needs active revision",
          "Stays useful if the compute needed for a violation falls tenfold, or has a built-in way to be revised; lifting it takes some unwinding",
          "Adapts by design; can be lifted without an overhang"
        ],
        [
          "Burden on government",
          "Light reporting on records firms already keep",
          "New records or reports from firms, handled by an existing body",
          "A new body plus periodic audits",
          "National bodies plus a shared international function (common standards, exchange of data, occasional joint checks)",
          "A standing international inspectorate or new hardware standards"
        ],
        [
          "Invasiveness for AI labs",
          "Self-report: the lab declares, and nobody checks on its premises or systems",
          "Records held by another firm, or monitoring from outside the lab",
          "On-site inspection of declared facilities, at intervals",
          "Continuous observation, or mechanisms built into the lab's hardware",
          "As 4, and another party can stop or limit the lab's chips"
        ]
      ]
    },
    "rules": "**Two rules.** The score for detecting violations is given for the easiest of the mechanism's failure scenarios and not for the typical case, since a mechanism is only as reliable as its easiest way round; the scenario is named with the score. The score for invasiveness moves one level up when what is disclosed is among an AI lab's most sensitive assets in readable form (model weights, code or training data), and one level down when a privacy-preserving technique limits disclosure to the answer on compliance.",
    "procedure": "**How a score is produced.** The scores are produced by an AI model which follows a written procedure, fixed before any score is given. For each mechanism, a first run of the model copies, word for word, the passages of the mechanism's page and of its sources that bear on each criterion, and a script confirms that every passage appears in its source. Five separate runs then score the mechanism from these passages alone, without seeing each other's answers, the scores of other mechanisms or any earlier score. The score shown is the middle one of the five, and the explanation shown with it is that of the first run which gave that score. Confidence is high when the five runs gave the same score, medium when they were within one level of each other, and low otherwise.",
    "checked": "**What has been checked.** In the procedure, one of the authors then checks every score against the passages. The scores shown have not yet had this check. While agreement between runs shows that the model is consistent, it does not show that the model is right, and each score should therefore be read as a model's reading of the sources. The full method, the prompts and the record of every run are in [the method folder of the site's repository](https://github.com/AntiliaV/verifying-pacing-agreements/tree/main/method).",
    "expected": "**Expected behaviours.** For four actors (AI labs, chip and cloud firms, a leading state, a trailing state), we state whether we expect them to *cooperate*, *circumvent* (comply on paper while evading in practice) or *undermine* (work to weaken the rule).",
    "classifications": "**Our classifications.** In the table of the verification mechanisms most core to the proposals, mechanisms are ranked by a weighted count (Core = 1, Partial = 0.5, Option = 0.2), with ties going to the mechanism with more Core entries. The values each proposal is given in the filters, the routes to more capable AI that each mechanism reaches, what each mechanism requires, what each mechanism asks of each party and what each mechanism establishes for each pacing rule are our reading of the proposals and of the sources listed on each mechanism's page."
  },
  "criteria": [
    {
      "id": "targeting",
      "label": "Spares beneficial work",
      "kind": "benefit",
      "technical": "Targeting",
      "priorityLabel": "Spares beneficial work",
      "phrase": "sparing beneficial work"
    },
    {
      "id": "verifiability",
      "label": "Detects violations",
      "kind": "benefit",
      "technical": "Verifiability and enforceability",
      "priorityLabel": "Detects violations",
      "phrase": "detecting violations"
    },
    {
      "id": "robustness",
      "label": "Holds up over time",
      "kind": "benefit",
      "technical": "Robustness and flexibility",
      "priorityLabel": "Holds up over time",
      "phrase": "holding up over time"
    },
    {
      "id": "burden",
      "label": "Burden on government",
      "kind": "cost",
      "technical": "Regulatory burden",
      "priorityLabel": "Light on government",
      "phrase": "staying light on government",
      "costPhrase": "burden on government"
    },
    {
      "id": "invasiveness",
      "label": "Invasiveness for AI labs",
      "kind": "cost",
      "technical": "Invasiveness for labs",
      "priorityLabel": "Light on AI labs",
      "phrase": "staying light on AI labs",
      "costPhrase": "invasiveness for AI labs"
    }
  ],
  "words": {
    "benefit": [
      "Low",
      "Low",
      "Medium",
      "High",
      "High"
    ],
    "cost": [
      "Light",
      "Light",
      "Moderate",
      "Heavy",
      "Heavy"
    ]
  },
  "stances": {
    "cooperate": "Cooperate",
    "circumvent": "Circumvent",
    "undermine": "Undermine"
  },
  "actors": {
    "labs": "AI labs",
    "chipCloudFirms": "Chip and cloud firms",
    "leadingState": "A leading state",
    "trailingState": "A trailing state"
  },
  "colours": {
    "benefit": "#1f5fbf",
    "cost": "#8a5a2b",
    "empty": "#6b7280"
  },
  "builder": {
    "baseWeight": 1,
    "pickedWeight": 3,
    "maxPicks": 3,
    "priorityOrder": [
      "verifiability",
      "targeting",
      "invasiveness",
      "burden",
      "robustness"
    ],
    "threshold": 3.0,
    "invasivenessLimits": {
      "any": 5,
      "medium": 3,
      "low": 2
    },
    "ruleAny": "any",
    "weightMax": 4,
    "weightDefault": 2
  },
  "routes": {
    "compute": "more computing power for training",
    "algorithms": "better algorithms",
    "postTraining": "more training after the main run",
    "elicitation": "better ways of drawing out what a model can already do"
  },
  "captions": {
    "proposalsTable": "Table 1",
    "rulesGrid": "Table 2",
    "ranking": "Table 3"
  },
  "topN": 5,
  "defaultSelectedProposals": [
    "we-must-pace-the-frontier",
    "hardwired-pause"
  ],
  "alwaysShownProposals": [
    "we-must-pace-the-frontier",
    "hardwired-pause"
  ],
  "proposalFilterOptions": [
    [
      "Kept unconditionally",
      "Kept with restrictions",
      "Removed"
    ],
    [
      "Not targeted directly",
      "Restricted"
    ],
    [
      "One company's commitment",
      "National law",
      "Agreement between states"
    ]
  ],
  "lifecycle": [
    "Inputs and infrastructure",
    "Capability development",
    "Use and distribution"
  ],
  "confidenceWords": {
    "high": "High (all the runs gave this level)",
    "medium": "Medium (the runs were within one level of each other)",
    "low": "Low (the runs differed by more than one level)"
  }
};
