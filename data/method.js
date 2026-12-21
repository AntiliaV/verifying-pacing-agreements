// Pacing explorer: the scoring method and the display settings.
//
// "howWeScore" and "sectionTitles" come from "Website text.md" (checked by
// tools/validate_data.py). The rest sets how scores are shown:
//   criteria    the six criteria, in display order; "label" is the name shown on the site,
//               "technical" the name used in the background mappings.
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
    "rulesGridMain": "Main",
    "rulesGridAlso": "Also",
    "rulesGridLegend": "**Main:** the proposal imposes the pacing rule as a main limit. **Also:** the proposal also contains the pacing rule.",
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
    "ofAllWeights": "of all weights"
  },
  "howWeScore": {
    "intro": "We score each verification mechanism on six criteria, shown on five-point meters (dots for what a mechanism achieves, squares for what it costs). A verification mechanism does not itself slow AI development; what matters is whether the pacing rule it lets us check would slow it if fully respected. \"Relevance to pacing\" therefore asks how many routes to more capable AI the verified rule would close. We distinguish four routes: more computing power for training, better algorithms, more training after the main run, and better ways of drawing out what a model can already do.",
    "table": {
      "header": [
        "Shown as",
        "What 1 means",
        "What 5 means"
      ],
      "rows": [
        [
          "Relevance to pacing",
          "What it verifies has little bearing on how fast AI develops",
          "Verifies rules that close most routes, with little room to get around them"
        ],
        [
          "Reaches the right actors",
          "Reaches few relevant actors, or mainly hits beneficial work",
          "Reaches nearly all relevant actors, with little spillover"
        ],
        [
          "Detects violations",
          "Violations mostly go undetected",
          "Violations are detected quickly; enforcement is credible or automatic"
        ],
        [
          "Holds up over time",
          "Breaks when circumstances change; hard to lift",
          "Adapts by design; can be lifted without leaving spare capacity ready to use"
        ],
        [
          "Burden on government",
          "Light reporting on records firms already keep",
          "A standing international inspectorate, or new hardware standards"
        ],
        [
          "Invasiveness for AI labs",
          "Negligible effort; reveals nothing proprietary",
          "Major disruption, deep access to secrets, or others can stop labs' chips"
        ]
      ]
    },
    "expected": "**Expected behaviours.** For four actors (AI labs, chip and cloud firms, a leading state, a trailing state), we state whether we expect them to *cooperate*, *circumvent* (comply on paper while evading in practice) or *undermine* (work to weaken the rule).",
    "classifications": "**Our classifications.** In the table of the verification mechanisms most core to the proposals, mechanisms are ranked by a weighted count (Core = 1, Partial = 0.5, Option = 0.2), with ties going to the mechanism with more Core entries. The scores, the values each proposal is given in the filters, the routes to more capable AI that each mechanism reaches, what each mechanism requires, what each mechanism asks of each party and what each mechanism establishes for each pacing rule are our reading of the proposals and of the sources listed on each mechanism's page."
  },
  "criteria": [
    {
      "id": "effectiveness",
      "label": "Relevance to pacing",
      "kind": "benefit",
      "technical": "Effectiveness",
      "priorityLabel": "Relevance to pacing",
      "phrase": "relevance to pacing"
    },
    {
      "id": "coverage",
      "label": "Reaches the right actors",
      "kind": "benefit",
      "technical": "Coverage and targeting",
      "priorityLabel": "Reaches the right actors",
      "phrase": "reaching the right actors"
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
      "effectiveness",
      "verifiability",
      "coverage",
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
  ]
};
