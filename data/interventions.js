// Pacing explorer: the data behind every page.
//
// Wording is copied exactly from "Website text.md", links included. Each score, with its
// justification, its confidence and (for detecting violations) its failure scenario, is copied
// from the scoring round named under "scoring": the file "Scores for the site.json" of that
// round, a copy of which is in method/scoring/Rounds/. Stances and the sources list are copied
// from each tool's background mapping (kept in the project's private drafting folder, not in
// this repository). Some mapping text is deliberately left out; the validator's local settings
// list which.
// Do not edit by hand without also changing the source: run
//     python3 tools/validate_data.py
// afterwards. It fails if anything here differs from its source.
//
// Each tool's "routes" (yes / partly / no for compute, algorithms, postTraining, elicitation)
// records which routes to more capable AI the rule it verifies reaches, read from its
// "Under ideal conditions" text; the package builder lists the routes a package misses.
// "ranking.summary" is the proposals table: each cell item is "rule → verification named" or
// "rule → ?" when the proposal names none; an item ending in ":" labels a group ("Part 1:").
// "ranking" is the centrality matrix, one row per tool in card order; the page ranks the rows
// and shows the most core (method.js "topN"). "rules" lists the rules with the proposals that
// impose them; the page orders them by that count and shows the most popular.
// "proposals.strategic" is the strategic-differences table (four choices per proposal).
// "summary" holds the executive summary (paragraphs and the three questions, each with the
// section it opens). The rules table lists, per rule, the tools that verify it directly and
// the complementary tools, by name; the builder reads it by those names.
// A tool may carry an optional "article": {"label", "url"} linking to a long-form write-up.
//
// Text may use **bold**, *italic* and [text](https://...) links, as in the source.
// This file must stay valid JSON after "window.PACING_DATA =".

window.PACING_DATA = {
  "siteTitle": "Verifying agreements to pace frontier AI",
  "introduction": [
    "An agreement to pace frontier AI development asks its participants to accept limits while their competitors could benefit from pressing ahead. Before accepting those limits, a government or company needs grounds for believing that others will respect them too. Verification supplies those grounds: evidence that the agreed pacing rules are being followed, and a way to investigate suspected violations. What can be verified therefore helps determine which agreements are possible in the first place.",
    "The difficulty is that the information needed to demonstrate compliance can itself be sensitive. A government may want evidence about a rival’s computing capacity without giving that rival access to its own facilities. A company may accept independent scrutiny while seeking to protect its research and security arrangements. An agreement must provide enough visibility to make restraint credible on terms that participants have reason to accept and maintain.",
    "This site develops one part of the research agenda in [*Pacing the Frontier*](https://pacing.tech/): understanding how tradeoffs between verification and invasiveness affect the prospects for pacing AI development. **This site's central question is practical: for the pacing proposals (and rules) under consideration, what could a verification package establish, what would remain unverified, and what would gaining more assurance ask of relevant parties?** Pacing proposals provide starting points for the discussion. The analysis gradually decomposes them into their respective verification objectives, which can then be checked by verification mechanisms. Verification mechanisms differ not only in what they check but also in strategic considerations, namely intrusiveness, cost and feasibility. The mechanism assessments and package builder allow these strategic questions to be explored more in depth.",
    "[Figure: From pacing proposal to verification package]",
    "[Chain: Pacing proposal → imposes → Pacing rules → each requires → Verification objectives → are checked by → Verification mechanisms → are combined into → Verification package | Strategic considerations & tradeoffs: last 2]"
  ],
  "methodology": {
    "opening": "The analysis proceeds in four steps, one for each arrow of Figure 1: from pacing proposals to pacing rules, from pacing rules to verification objectives, from verification objectives to verification mechanisms, and from verification mechanisms to a verification package.",
    "parts": [
      {
        "title": "Pacing proposal → pacing rules",
        "text": "The goal of a pacing proposal is to impose multiple pacing rules:\n\n[Figure: A pacing proposal imposes several pacing rules]\n\n[Diagram: Pacing proposal → Pacing rule 1; Pacing rule 2; etc.]\n\nAn example of a pacing rule would be a cap on computing power."
      },
      {
        "title": "Pacing rules → verification objectives",
        "text": "Verifying that a pacing rule is adequately followed requires particular things to be established, which we call “verification objectives”, following the literature on nuclear arms verification ([Bonin et al. 2020](https://www.osti.gov/servlets/purl/1798426)).\n\n[Figure: A pacing rule requires several verification objectives]\n\n[Diagram: Pacing rule → Verification objective 1; Verification objective 2; etc.]\n\nFor example, verification objectives for a cap on computing power would include verifying how much computing power each actor holds and verifying that no chips are used outside the count.\n\nWe derive the verification objectives of every pacing rule from the same five questions. What falls under the rule, and who holds it (**inventory**)? Is what the parties declare accurate (**declared activity**)? Does what they declare meet the rule (**compliance**)? Is anything left undeclared at the sites that are known (**completeness at declared sites**), or at sites that are not (**completeness elsewhere**)?\n\nThe questions come from nuclear safeguards, where the International Atomic Energy Agency checks that what a state declares is correct and that it is complete. [Baker et al. (2025)](https://arxiv.org/abs/2507.15916) adapt this pair to agreements on AI computing power and add a check: that what is declared, even if accurate, has the properties the rule requires. We apply the same checks to whatever a pacing rule covers (chips, training runs or models), and put first the question of what the rule covers at all.\n\nA violator needs only one gap, so a pacing rule is only as well verified as its weakest objective (Baker et al. 2025). The package page therefore names the principal unresolved issue alongside the share of objectives established."
      },
      {
        "title": "Verification objectives → verification mechanisms",
        "text": "A verification mechanism is a way of checking that a verification objective is being achieved (which helps establish that a pacing rule is being followed).\n\n[Figure: What a verification mechanism does for each verification objective]\n\n[Grid: | Verification mechanism // Verification objective 1 | Establishes // Verification objective 2 | Supports // Verification objective 3 | No bearing]\n\nFor example, verifying how much computing power each actor holds can be done using a register of chips. A verification mechanism might fail to fully achieve a verification objective on its own, but can help support the objective nonetheless."
      },
      {
        "title": "Verification mechanisms → verification package",
        "text": "Within this project, a pacing rule counts as verified only as far as its objectives are established, which a single verification mechanism will often fail to do. For this reason, authors in the verification literature often recommend bringing multiple mechanisms together into a layered verification package ([Baker et al. 2025](https://arxiv.org/abs/2507.15916)).\n\n[Figure: What a verification package does for each verification objective]\n\n[Grid: | Verification mechanism A | Verification mechanism B | → Verification package of A and B // Verification objective 1 | Establishes | Supports | Established // Verification objective 2 | Supports | No bearing | Supported // Verification objective 3 | No bearing | No bearing | Open]\n\nEach verification mechanism adopted in a package helps verify compliance, and together they cover more verification objectives than any one of them alone. A verification package does one of three things for each verification objective:\n\n- **Established:** a verification mechanism in the package can show it on its own.\n\n- **Supported:** a mechanism in the package adds evidence, but cannot show it alone.\n\n- **Open:** no mechanism in the package bears on it."
      },
      {
        "title": "How strategic considerations and tradeoffs are analysed",
        "text": "What a verification mechanism can establish is only part of its assessment. Verification also has to be accepted and kept up by those it applies to. For each verification mechanism we therefore record what it asks of each party, how different actors can be expected to respond to it (cooperate, circumvent or undermine), and three costs: how intrusive it is for AI labs, how heavy a burden it places on government, and how soon it could be in place.\n\nA verification package takes these from its mechanisms, on the worst case: it is as intrusive as its most intrusive mechanism, as costly as its most burdensome one, and available only when its slowest one is.\n\nThe tradeoff is between these three and assurance, the share of verification objectives a package establishes. The package builder does not settle it. The reader chooses how much weight to give each, and the builder shows which packages no other package beats. How the scores are produced is set out in “How we score” in the appendix."
      }
    ]
  },
  "summary": {
    "paragraphs": [
      "Any credible, substantive and sustained agreement to pace frontier AI development must be accompanied by a robust verification strategy. This site asks: for a given pacing proposal, what could verification establish, what would remain unverified, and what would gaining more assurance ask of relevant parties? We answer this question by comparing mechanisms for verifying pacing rules, and how separate mechanisms could be combined to form a verification package.",
      "Examples of practical policy questions the site can help answer include:"
    ],
    "doors": [
      {
        "text": "**Which verification mechanisms do most proposals depend on, and what does each ask of AI labs and governments?** The mechanisms that the selected proposals rely on are ranked, and each has its own page: what it establishes, how actors are expected to respond, its failure scenarios and the burden it places on government.",
        "href": "#tools"
      },
      {
        "text": "**A pacing proposal or bill is on my desk. What would verifying it take, and what would still be unverified?** Tick the rules it imposes; the package builder shows which mechanisms bear on them, which objectives they establish and which stay open.",
        "href": "#builder"
      },
      {
        "text": "**What do I give up if verification must be less intrusive or cheaper?** Weigh assurance against intrusiveness, cost and feasibility; the package builder shows the packages that no other package beats, and which one comes first for the chosen weights.",
        "href": "#builder"
      }
    ]
  },
  "proposals": {
    "intro": "We distinguish proposals by how they handle physical computing capacity, how they handle software progress, and who would be bound. Together, these choices identify what is being restrained and where responsibility for making that restraint effective would lie. They also distinguish proposals that preserve the capacity to accelerate development from those that seek to restrict or remove it.",
    "strategic": {
      "intro": "The proposals share the aim of buying time, and differ in four choices.",
      "header": [
        "Proposal",
        "What continues while society buys time",
        "Trust in safety evidence",
        "How to handle software progress",
        "Keep or remove the physical capacity to accelerate"
      ]
    },
    "map": {
      "paragraphs": [
        "The proposals were chosen for being the most discussed and the most specific about verification, not for spanning the range of views on pacing. The chart places each on two axes: how far it would slow frontier development, and who it would bind."
      ],
      "slowAxis": {
        "label": "How far it would slow the frontier",
        "steps": [
          "Testing and gating of releases",
          "Limits on compute or training",
          "Stop on frontier training"
        ]
      },
      "scopeAxis": {
        "label": "Who it would bind",
        "steps": [
          "One company's commitment",
          "National law",
          "Agreement between states"
        ]
      }
    },
    "filters": {
      "header": [
        "Proposal",
        "How it handles physical compute",
        "How it handles software progress",
        "Who it binds"
      ]
    },
    "decompose": {
      "intro": "This section covers the first step of the methodology. We separate each proposal into the pacing rules it imposes, using the same seven rules for every proposal. This gives a common basis for comparing proposals whose ambitions and institutional arrangements differ."
    }
  },
  "proposalRecords": [
    {
      "id": "miri-agreement",
      "name": "MIRI agreement",
      "description": [
        {
          "type": "p",
          "text": "[**MIRI agreement**](https://arxiv.org/abs/2511.10783) (Scher, Abecassis, Barnett & Abeyta, 2025). Proposed by the Machine Intelligence Research Institute, this is an international treaty to stop the development of superintelligent AI until it can be done safely. Parties register every cluster of AI chips above 16 H100-equivalents and gather them in declared, monitored facilities. Training runs above 10²⁴ FLOP are banned, while runs between 10²² and 10²⁴ FLOP require prior approval, with inspectors present. A treaty body monitors how chips are used, approves every chip transfer and limits which training techniques may be used; it can also restrict how fast chips communicate, so that they can run existing models but not train new ones."
        }
      ],
      "filters": [
        "Kept with restrictions",
        "Restricted",
        "Agreement between states"
      ],
      "rules": {
        "main": [
          "compute-cap",
          "approved-training"
        ],
        "also": [
          "chip-production-cap"
        ]
      },
      "says": [
        [
          "Register every chip cluster above 16 H100-equivalents, in monitored facilities",
          "A chip register, with declared facilities under monitoring"
        ],
        [
          "Ban training runs above 10²⁴ FLOP",
          "Treaty-body monitoring of how chips are used"
        ],
        [
          "Approve runs between 10²² and 10²⁴ FLOP",
          "Inspectors present during approved runs"
        ],
        [
          "Approve every chip transfer",
          "Treaty-body approval of each transfer"
        ],
        [
          "Limit which training techniques may be used",
          "Inspectors check the training code against a list of approved techniques"
        ]
      ],
      "mechanisms": {
        "ledger": "Core",
        "inspections": "Core",
        "evaluations": "Partial",
        "bandwidth": "Option",
        "metering": "Partial"
      },
      "strategic": [
        "Existing models keep running; training above the thresholds stops",
        "Low: development stops until it can be shown to be safe",
        "Restricted directly: the treaty body limits which training techniques may be used",
        "Kept, but locked down: chips registered, gathered in monitored sites, their links restricted"
      ],
      "chart": {
        "slow": 3,
        "scope": 3
      }
    },
    {
      "id": "ai-2040-plan-a",
      "name": "AI 2040: Plan A",
      "description": [
        {
          "type": "p",
          "text": "[**AI 2040: Plan A**](https://www.ai-2040.com/) (AI Futures Project, 2026). A US–China deal to pause frontier AI training, accompanied by a detailed [verification plan](https://ai-2040.com/supplements/verification-plan). Chip tracking starts immediately, so that by a joint declaration in 2029 each side is confident the other hides less than approximately 1% of the world's AI computing power. Data centres above 10,000 H100-equivalents (about 99% of that computing power) are then converted to run existing models only, which is checked by network taps that copy traffic and by recomputing samples of the work, while smaller sites report and face spot checks. Additionally, third-party assessors chosen by both governments evaluate every company, and new models require verified evaluations before release."
        }
      ],
      "filters": [
        "Kept with restrictions",
        "Restricted",
        "Agreement between states"
      ],
      "rules": {
        "main": [
          "training-pause"
        ],
        "also": [
          "compute-cap",
          "approved-training",
          "release-gating",
          "limits-on-ai-improving-ai",
          "chip-production-cap"
        ]
      },
      "says": [
        [
          "Pause frontier training after a joint US–China declaration",
          "Chip tracking from the start, so that each side is confident the other hides less than about 1% of computing power"
        ],
        [
          "Convert data centres above 10,000 H100-equivalents to run existing models only",
          "Network taps that copy traffic, and recomputation of samples of the work"
        ],
        [
          "Smaller sites report",
          "Spot checks"
        ],
        [
          "No release without verified evaluations",
          "Third-party assessors chosen by both governments"
        ]
      ],
      "mechanisms": {
        "ledger": "Core",
        "inspections": "Core",
        "evaluations": "Partial",
        "bandwidth": "Core",
        "metering": "Partial"
      },
      "strategic": [
        "Existing models keep serving, from data centres converted to run them only",
        "Relied on for releases: verified evaluations gate every new model",
        "Restricted: training practices agreed to be unsafe are banned everywhere, and algorithmic progress is limited",
        "Kept, but converted: large data centres run existing models only; every chip tracked"
      ],
      "chart": {
        "slow": 3,
        "scope": 3
      }
    },
    {
      "id": "building-the-pause-button",
      "name": "Building the Pause Button",
      "description": [
        {
          "type": "p",
          "text": "[**Building the Pause Button**](https://arxiv.org/abs/2506.20530) (Al Ramiah et al., 2025). Rather than pausing AI development directly, this proposal sets up a global regime that puts in place, in advance, the means to pause if needed. The pause is triggered by a computing-power threshold rather than by tests of models, since such tests can miss failures nobody anticipated. The regime rests on three pillars:"
        },
        {
          "type": "ul",
          "items": [
            "hardware controls on chips, starting with limits on how chips connect, and later controls built into the chips themselves;",
            "tracking of chips from the machines that make them to their final users, including identity checks on cloud customers;",
            "legal rules."
          ]
        },
        {
          "type": "p",
          "text": "Violators are cut off from firmware updates, design software, cloud access and chipmaking mechanisms."
        }
      ],
      "filters": [
        "Kept with restrictions",
        "Not targeted directly",
        "Agreement between states"
      ],
      "rules": {
        "main": [
          "compute-cap",
          "approved-training",
          "chip-production-cap"
        ],
        "also": [
          "release-gating"
        ]
      },
      "says": [
        [
          "Pause once a computing-power threshold is crossed",
          "?"
        ],
        [
          "Limit how chips connect, later in the chips themselves",
          "?"
        ],
        [
          "Track chips from the factory to the final user",
          "Identity checks on cloud customers"
        ],
        [
          "Legal rules, with violators cut off from firmware updates, design software, cloud access and chipmaking mechanisms",
          "?"
        ]
      ],
      "mechanisms": {
        "ledger": "Core",
        "inspections": "Option",
        "evaluations": "Partial",
        "bandwidth": "Core",
        "metering": "Option"
      },
      "strategic": [
        "Everything below the computing-power threshold",
        "Low as a trigger: tests miss failures nobody anticipated, so they only adjust the threshold",
        "Not targeted directly",
        "Kept, but controlled: hardware limits on how chips connect, chips tracked, violators cut off"
      ],
      "chart": {
        "slow": 3,
        "scope": 3
      }
    },
    {
      "id": "hardwired-pause",
      "name": "Hardwired Pause",
      "description": [
        {
          "type": "p",
          "text": "[**Hardwired Pause**](https://hardwired-pause.ai/) (Working Group on AI Pause Feasibility, 2026). This proposal aims to make a pause enforceable by the hardware itself. Every chip able to train frontier models is either counted in a global census or registered when made at a licensed factory, and only leaves the count through verified destruction; unaccounted chips are presumed hidden and charged to the country that hosts them. During the pause, licensed operators – kept separate from AI companies – run approved models only, eventually on chips that cannot train. Importantly, the pause can only last as long as the census remains complete enough, since hidden chips become more useful as algorithms improve. Buybacks and an amnesty for past export-control evasion encourage registration."
        }
      ],
      "filters": [
        "Removed",
        "Not targeted directly",
        "Agreement between states"
      ],
      "rules": {
        "main": [
          "compute-cap",
          "training-pause",
          "approved-training",
          "release-gating",
          "chip-production-cap"
        ],
        "also": []
      },
      "says": [
        [
          "Count every chip able to train frontier models",
          "A global census, or registration at licensed factories"
        ],
        [
          "Chips leave the count only through destruction",
          "Verified destruction"
        ],
        [
          "Unaccounted chips are presumed hidden and charged to the host country",
          "?"
        ],
        [
          "During the pause, licensed operators separate from AI companies run approved models only",
          "Chips that cannot train, eventually"
        ],
        [
          "The pause lasts only while the census is complete enough",
          "The census itself"
        ]
      ],
      "mechanisms": {
        "ledger": "Core",
        "inspections": "Core",
        "evaluations": "Core",
        "bandwidth": "Partial",
        "metering": "Partial"
      },
      "strategic": [
        "Approved models, run by licensed operators separate from AI companies",
        "Relied on for what may run: only models that pass evaluation are served",
        "Not targeted; treated as the clock on the pause, since hidden chips gain value as algorithms improve",
        "Removed over time: training chips counted until verified destruction; operators move to chips that cannot train"
      ],
      "chart": {
        "slow": 3,
        "scope": 3
      }
    },
    {
      "id": "we-must-pace-the-frontier",
      "name": "We Must Pace the Frontier",
      "description": [
        {
          "type": "p",
          "text": "[**We Must Pace the Frontier**](https://darioamodei.com/post/we-must-pace-the-frontier) (Dario Amodei, 2026; [part 2](https://darioamodei.com/post/we-must-pace-the-frontier-part-2), November 2026). In the first essay, the chief executive of the AI company Anthropic argues that AI systems helping to build the next generation of AI are now speeding up progress, and that pacing is needed for safety work to keep up. The essay sets out three steps:"
        },
        {
          "type": "ol",
          "items": [
            "Each frontier company gives independent evaluators employee-like access to check its safety practices, a step Anthropic commits to unilaterally.",
            "Companies in democratic countries agree common limits backed by regulation, preferably based on what models can do.",
            "The US seeks global agreements with China, ranging from bans on narrow dangerous uses to a full pause, which the essay considers unlikely in the near term."
          ]
        },
        {
          "type": "p",
          "text": "In the meantime, chip export controls protect the US lead."
        },
        {
          "type": "p",
          "text": "The second essay turns these steps into five principles for legislation aimed at frontier companies: risk assessments before each new frontier model is trained or used internally, with serious incidents disclosed; mandatory testing by government agencies or licensed third parties, with the power to block releases and internal training; evaluators embedded in companies with employee-like access, on the model of bank supervision; a waiting period, initially of about 60 to 90 days, before a more capable model may be used to improve future models; and capability thresholds set by a qualified agency, which can block training or deployment above them. It prefers this blocking approach to limits on compute, and keeps export controls and blocks on Chinese remote access to US data centres as the measures towards China."
        }
      ],
      "filters": [
        "Kept unconditionally",
        "Restricted",
        "National law"
      ],
      "rules": {
        "main": [
          "approved-training",
          "release-gating",
          "limits-on-ai-improving-ai"
        ],
        "also": []
      },
      "says": [
        [
          "Part 1:"
        ],
        [
          "Each frontier company opens its safety practices to independent review",
          "Embedded evaluators with employee-like access"
        ],
        [
          "Common limits among companies in democratic countries, backed by regulation and based on capabilities",
          "?"
        ],
        [
          "Global agreements with China, from bans on narrow dangerous uses to a full pause",
          "?"
        ],
        [
          "Part 2:"
        ],
        [
          "Risk assessments before each frontier model is trained or used internally, with serious incidents disclosed",
          "Key content shared with independent evaluators or regulators"
        ],
        [
          "Mandatory testing of frontier models for biology, cyber, loss-of-control and national-security risks",
          "Government agencies or licensed third parties, with the power to block releases and internal training"
        ],
        [
          "A waiting period before a more capable model may be used to improve future models",
          "?"
        ],
        [
          "Capability thresholds, with training or deployment blocked unless safety and security requirements are met",
          "Testing and auditing by a qualified agency"
        ]
      ],
      "mechanisms": {
        "ledger": "—",
        "inspections": "—",
        "evaluations": "Core",
        "bandwidth": "—",
        "metering": "—"
      },
      "strategic": [
        "Most of it: development continues at a pace safety work can match",
        "High: capability thresholds and testing decide what may proceed",
        "Capability-based rules rather than input caps; a waiting period before a new model improves the next",
        "Kept; export controls keep it out of rivals' hands"
      ],
      "chart": {
        "slow": 1,
        "scope": 2
      }
    }
  ],
  "ranking": {
    "summary": {
      "intro": "When putting forward certain pacing commitments, pacing proposals often suggest some associated verification procedures. However, a proposal’s commitment to verification can be much less specific than the pacing rule(s) it seeks to enforce. Table 1 illustrates this for recent pacing proposals. The table pairs pacing rules with the verification the proposal itself names, and marks “Checks?” for each obligation for which no check is specified.",
      "header": [
        "Proposal",
        "Rules it would impose → verification it names"
      ],
      "closing": "This gap between the pacing rules a proposal imposes and the verification objectives and mechanisms that the proposal itself puts forward is why, throughout the analysis, we keep the proposal’s stated arrangements distinct from the verification mechanisms that would be needed for verification."
    },
    "intro": "We classify a verification mechanism as core where a proposal makes it central or required. Its recurrence across proposals identifies verification work on which different approaches to pacing depend. This helps locate shared requirements: improvements to the same mechanism could strengthen the verification arrangements available to several proposals.\n\nThe ranking measures reliance within the selected proposals. A mechanism’s contribution to a particular agreement still depends on the pacing rules that agreement imposes and the verification objectives that must be established.",
    "header": [
      "Mechanism"
    ],
    "legend": "**Core:** central or required. **Partial:** a broader or closely related check is discussed. **Option:** described as a possibility, without commitment. **—:** not discussed."
  },
  "rules": {
    "intro": "A proposal is a bundle of rules, and each rule sets its own verification task. For each rule, the table shows which proposals impose it, how much of what must be shown the mechanisms establish, and what stays open.",
    "items": [
      {
        "id": "compute-cap",
        "name": "Compute cap",
        "text": "A limit, as an amount or a share, on the computing power that a training run, an actor or AI research may use. Training below the limit continues, so verification must measure how much is used."
      },
      {
        "id": "training-pause",
        "name": "Training pause",
        "text": "No frontier training at all by those covered, for a set period or until conditions are met. Chips are switched off, sealed or kept to running existing models, so verification must show that they are not training."
      },
      {
        "id": "approved-training",
        "name": "Approved training",
        "text": "Training above a threshold needs prior approval and may be subject to conditions, such as inspectors present or limits on techniques."
      },
      {
        "id": "release-gating",
        "name": "Release gating",
        "text": "A new model may not be released, or used, until it has passed agreed tests or a waiting period."
      },
      {
        "id": "limits-on-ai-improving-ai",
        "name": "Limits on AI improving AI",
        "text": "Restrictions on using frontier models for AI research, such as a waiting period before a new model may be used to build the next, or a cap on AI's share of research."
      },
      {
        "id": "chip-production-cap",
        "name": "Chip production cap",
        "text": "A limit on how many chips able to train frontier models may be made, as a yearly amount, a rate of growth or a halt. Verification must count what the factories make."
      },
      {
        "id": "price-based-measures",
        "name": "Price-based measures",
        "text": "A tax on research compute or on model use, instead of a quantity limit."
      }
    ],
    "header": [
      "Rule",
      "What it means",
      "Proposals that impose it as a main limit"
    ],
    "also": {
      "header": [
        "Rule",
        "Proposals that also contain it"
      ]
    },
    "closing": [
      "Two rows stand out. Release gating rests on a single mechanism, so that mechanism's failure scenarios are the rule's. Limits on AI improving AI have no mechanism here that establishes any part of them: the proposals that impose them rely on evaluators' access inside companies."
    ]
  },
  "builder": {
    "intro": [
      "The package builder combines verification mechanisms into packages and compares them on four dimensions. Assurance is the share of the chosen rules' verification objectives that a package establishes, an objective it only supports counting for half. Intrusiveness is the deepest access any of its mechanisms needs from AI labs. Cost is the heaviest burden any of them places on government. Feasibility is how soon its slowest mechanism is available, and how well each fits the chosen setting. One or several rules are ticked, or the rules of a proposal, and the setting is chosen: one state's law, or an agreement between states. Four weights then say how much each dimension matters. The builder lists every package that no other package beats on all four dimensions and shows the one that scores highest for the chosen weights. For each rule, the package page shows what the package establishes, what it only supports and what stays open. Mechanisms can then be added or removed by hand. It also lists what the package asks of AI labs and of government, and its blind spots: the routes to more capable AI that no mechanism in it reaches, and the actors expected to work around it.",
      "A package does not estimate the combined probability of detecting violations, the total cost of a regime or the likelihood that states would accept it."
    ],
    "supportingLead": "Supporting measures in the configuration assessed here:",
    "supporting": [
      "**Physical chip inspection is linked to the chip ledger.** The ledger supplies the declared inventory against which inspectors check a facility. Inspections can also use other records or investigate suspected sites, so this is a design choice for the builder rather than a universal prerequisite for inspection.",
      "**A physical interconnect cap is linked to inspection.** Inspectors check network layouts and physical restrictions. Seals, monitoring or other controls are needed to maintain confidence between visits; a visit alone cannot establish that cables will remain disconnected afterwards."
    ],
    "closing": [
      "A package always contains the supporting measures that its mechanisms require; a mechanism is never counted without them."
    ],
    "opening": "The verification package builder brings these assessments together. First, choose the pacing rules to verify, directly or by starting from a proposal, and the setting in which they would apply. Then choose how much weight to give each dimension of the comparison.\n\n- **Assurance:** the share of the chosen rules' verification objectives that a package establishes, an objective it only supports counting for half.\n\n- **Intrusiveness:** the deepest access any verification mechanism in the package needs from AI labs.\n\n- **Cost:** the heaviest burden any of them places on government.\n\n- **Feasibility:** how soon the slowest mechanism is available, and how well each fits the setting (one state's law, or an agreement between states).\n\nThe builder lists every package that no other package beats on all four dimensions and shows the one that scores highest for the chosen weights. The comparison makes explicit what a different balance between assurance and demands on the parties would buy.\n\nA package does not estimate the combined probability of detecting violations, the total cost of a regime or the likelihood that states would accept it."
  },
  "strategy": {
    "paragraphs": [
      "Verification must give participants reason to keep accepting restraint. Its design therefore turns on both the evidence a verification mechanism can produce and the incentives created by collecting and sharing that evidence. Parties in different positions may value the same arrangement differently: [those ahead may favour rules that preserve their position, while those behind may favour rules that allow them to catch up](https://pacing.tech/#23-actors-and-their-incentives-around-pacing). These interests shape willingness to accept verification and efforts to work around it.",
      "A central difficulty is deciding how much access is enough. Evidence that reassures one party may expose information another considers commercially or strategically valuable. Access for outside assessors can also create opportunities for leaks and espionage. The question is consequently more specific than whether to demand greater transparency: what information is necessary to establish compliance, who needs to receive it, and how can unrelated sensitive information be protected? The answers affect both the strength of the checks and the willingness to participate.",
      "A second difficulty is distinguishing accurate declarations from complete ones. A party may provide convincing evidence about the facilities and activities it declares while leaving relevant activity undeclared. Scrutinising the declared activity more closely does not, by itself, resolve that uncertainty. A verification package must therefore be assessed against all the verification objectives needed to check the rule, including those concerning hidden capacity. Finding that capacity becomes harder as the computing power needed for a violation falls.",
      "Where a pacing rule acts also matters. Physical inputs are comparatively easy to count and describe consistently across participants. Rules on those inputs can consequently be easier to coordinate, but they constrain beneficial activity as well as activity of concern. Evidence about capabilities becomes available later and is harder to standardise. Meanwhile, developers can redirect effort towards routes that a rule leaves available, weakening its effect even while complying with its terms.",
      "Finally, verification must fit the setting. Arrangements available under one state’s law do not automatically provide credible verification between states. Some verification mechanisms suited to strong treaty verification still require substantial development; access, authority to judge compliance and credible responses to violations also require political agreement. We therefore assess verification packages through their evidential contributions, their demands on the parties and the responses those demands encourage.",
      "Sources: Douglas et al. (2026), [*Pacing the Frontier*](https://pacing.tech/); Harack et al. (2025), [*Verification for International AI Governance*](https://www.oxfordmartin.ox.ac.uk/publications/verification-for-international-ai-governance); Baker et al. (2025), [*Verifying International Agreements on AI*](https://arxiv.org/abs/2507.15916); Koopmanschap and Barten (2026), [*How to Catch a GPU*](https://arxiv.org/abs/2607.22619); Ansari (2026), [*Hardware-Level Governance of AI Compute*](https://arxiv.org/abs/2604.04712); Hatz and Lundgren (2026), [*The Politics of Verification in Frontier AI Governance*](https://arxiv.org/abs/2612.24531)."
    ]
  },
  "requirements": {
    "title": "What each mechanism requires",
    "intro": [
      "Three facts about each mechanism can be set as conditions in the package builder: whether it is available now, whether it works under one state's law alone, and whether it needs the cooperation of the state being verified. A fourth says where in the life of an AI system it acts."
    ],
    "header": [
      "Mechanism",
      "Available",
      "Works under one state's law alone",
      "Needs the cooperation of the state being verified",
      "Acts on",
      "Basis"
    ],
    "rows": [
      [
        "Chip production ledger",
        "Now",
        "Partly",
        "Partly",
        "Inputs and infrastructure",
        "Ansari (2026) rates chip registries as applicable with caveats under one state's regulation. Chip makers can report at production without the state that receives the chips; following chips after delivery needs it."
      ],
      [
        "Physical chip inspection",
        "Now",
        "Partly",
        "Yes",
        "Inputs and infrastructure",
        "Ansari (2026) rates physical inspection as applicable with caveats under one state's regulation. Inspecting another state's sites needs its consent."
      ],
      [
        "Independent capability evaluation",
        "Now",
        "Yes",
        "Partly",
        "Capability development; Use and distribution",
        "National bodies already test models that developers submit. Another state's developers submit only if that state agrees; models that are publicly available can be tested without it."
      ],
      [
        "Interconnect bandwidth cap",
        "Now",
        "Partly",
        "Yes",
        "Inputs and infrastructure",
        "Ansari (2026) rates networking restrictions as a poor fit for one state's regulation, on technical grounds; a state could still require the cap in its own data centres. The cap is checked by inspection, which needs the inspected state's consent."
      ],
      [
        "Cloud workload metering",
        "Now",
        "Yes",
        "Partly",
        "Inputs and infrastructure",
        "Ansari (2026) rates cloud providers' records as a strong fit for one state's regulation. Providers report under their own state's law, including on foreign customers; providers abroad report only if their state requires it."
      ]
    ]
  },
  "asks": {
    "title": "What each mechanism asks of each party",
    "header": [
      "Mechanism",
      "Governments",
      "AI developers",
      "Infrastructure providers",
      "Parties to the agreement"
    ],
    "rows": [
      [
        "Chip production ledger",
        "Set up a registry body that collects chip records and investigates gaps; Check the records against customs, tax and sales data",
        "Report the chips they hold and the sites where they are",
        "Record every chip made, sold, moved or destroyed, by serial number; Report those records to the registry body",
        "Share commercially and strategically sensitive records; Agree how to respond to a gap in the register; Agree registration thresholds, and lower them as chips become more efficient"
      ],
      [
        "Physical chip inspection",
        "Set up an inspectorate of trained, security-vetted staff; Fund visits, whose cost grows with the number of sites",
        "Give inspectors access to declared facilities; Let inspectors count chips, test chip identifiers and check seals",
        "Give inspectors access to data centres and chip factories; Keep the purchase and registry records that samples are compared with",
        "Agree rights of access, including to suspected hidden sites; Agree rules for warrants and disputes; Agree in advance the response to refused access; Set up a standing international body if monitoring is continuous or visits are at short notice"
      ],
      [
        "Independent capability evaluation",
        "Accredit evaluators and provide secure facilities for testing; Set thresholds and decision rules in advance, including for inconclusive results; Keep testing capacity up with the pace of frontier releases",
        "Give an assessor controlled access to a model before it is released or trained further; Show that the model tested is the one in use",
        "—",
        "Recognise each other's evaluation results; Agree whether foreign evaluators may test a state's models"
      ],
      [
        "Interconnect bandwidth cap",
        "Audit network maps, cabling and procedures for loading models; Approve changes to network layout; Inspect sites at random, including the supply of networking hardware",
        "Keep the cap in place at the sites that run their models; Keep each tightly linked group of chips within the agreed size",
        "Install low-bandwidth links or physically separate clusters; Have changes to network layout approved",
        "Agree the cap and the size of a tightly linked group of chips; Revise the cap as training methods change"
      ],
      [
        "Cloud workload metering",
        "Set common counting rules and thresholds; Receive providers' reports and audit their records and identity checks",
        "Identify themselves to cloud providers; Label all the training runs of one model; Report use of their own hardware where on-site reporting is added",
        "Verify who their customers are; Add up the computing power each project uses; Report, or halt new allocations, when a project nears a limit",
        "Agree counting conventions; Set up an international body to reconcile reports across countries; Agree how one state can rely on the reports of another state's providers"
      ]
    ]
  },
  "objectives": {
    "title": "What must be established to verify each rule",
    "intro": [
      "Verifying a pacing rule means establishing several separate things, called verification objectives here: what falls under the rule, whether what is declared is accurate, whether it meets the rule, and whether anything is left undeclared, at known sites or elsewhere. The split is adapted from Baker et al. (2025) and Koopmanschap and Barten (2026). A verification mechanism establishes one of these when it can do so on its own, within the actors and sites it reaches and on the condition given in brackets; it supports one when it supplies evidence but cannot establish it alone."
    ],
    "header": [
      "Objective",
      "Kind",
      "Established by",
      "Supported by",
      "What stays open"
    ],
    "rules": [
      {
        "rule": "compute-cap",
        "rows": [
          [
            "How much computing power each covered actor holds, and where",
            "Inventory",
            "Chip production ledger (if every new chip is registered when it is made)",
            "Physical chip inspection (checks declared sites against the ledger)",
            "Existing stock that was never registered"
          ],
          [
            "How much compute each training project used",
            "Declared activity",
            "Cloud workload metering (if every cloud provider in the agreement reports)",
            "—",
            "Labs' own data centres, where provider and developer are the same company"
          ],
          [
            "That the compute counted was training or AI research, not another use",
            "Declared activity",
            "—",
            "Cloud workload metering",
            "Billing records show how much, not what for; classifiers are about 95% accurate, too unreliable for enforcement"
          ],
          [
            "That no project passes the cap by splitting work across accounts, providers or sites",
            "Completeness at declared sites",
            "—",
            "Cloud workload metering (identity checks, project labels); Interconnect bandwidth cap (limits how chips are combined)",
            "Splitting across many providers or countries"
          ],
          [
            "That no chips are used outside the count",
            "Completeness elsewhere",
            "—",
            "Chip production ledger (a shortfall shows chips are missing, not where they are)",
            "Undeclared sites: inspections only reach declared ones"
          ]
        ]
      },
      {
        "rule": "training-pause",
        "rows": [
          [
            "Where every chip able to train a frontier model is",
            "Inventory",
            "Chip production ledger (if every new chip is registered when it is made)",
            "Physical chip inspection",
            "Existing stock that was never registered"
          ],
          [
            "That chips at declared sites are in the declared state: off, sealed, or serving existing models only",
            "Declared activity",
            "Physical chip inspection (if enough sites and chips are checked)",
            "—",
            "The state of a site between visits"
          ],
          [
            "That connected chips cannot train at scale",
            "Compliance",
            "Interconnect bandwidth cap (if inspections confirm the cap is in place)",
            "Physical chip inspection (checks network layout and pod size)",
            "Training inside one pod; methods that need less communication"
          ],
          [
            "That declared sites are not altered between checks",
            "Completeness at declared sites",
            "—",
            "Physical chip inspection (seals, cameras, surprise visits); Cloud workload metering (reports large new projects)",
            "Seals can be defeated; cables are quickly reconnected"
          ],
          [
            "That no training happens at undeclared sites",
            "Completeness elsewhere",
            "—",
            "Chip production ledger; Independent capability evaluation (a more capable model appearing would show that training took place)",
            "Undeclared sites; only models that are submitted get tested"
          ]
        ]
      },
      {
        "rule": "approved-training",
        "rows": [
          [
            "Who holds enough compute to run above the threshold",
            "Inventory",
            "Chip production ledger (if every new chip is registered when it is made)",
            "Physical chip inspection",
            "Existing stock that was never registered"
          ],
          [
            "That every run above the threshold is declared for approval",
            "Declared activity",
            "Cloud workload metering (if every cloud provider in the agreement reports)",
            "—",
            "Labs' own data centres"
          ],
          [
            "That an approved run stays within what was approved: its size and any conditions",
            "Compliance",
            "—",
            "Cloud workload metering (size); Physical chip inspection (the hardware present, not what it computed)",
            "Conditions on training techniques: no mechanism here observes them"
          ],
          [
            "That the resulting model stays within the approved capabilities",
            "Compliance",
            "Independent capability evaluation (if the model tested is the model that was trained)",
            "—",
            "Underperformance under test"
          ],
          [
            "That no unapproved run happens at undeclared sites",
            "Completeness elsewhere",
            "—",
            "Chip production ledger",
            "Undeclared sites"
          ]
        ]
      },
      {
        "rule": "release-gating",
        "rows": [
          [
            "Which models exist that the gate applies to",
            "Inventory",
            "—",
            "Chip production ledger (shows who could have run one); Cloud workload metering (shows that a large run took place)",
            "Models never submitted; models used only inside a developer"
          ],
          [
            "That the model tested is the model released or used",
            "Declared activity",
            "—",
            "—",
            "The hardest problem for evaluation; the proposed fixes (weight fingerprints, secure hardware) are outside these mechanisms"
          ],
          [
            "That the model meets the agreed tests or thresholds",
            "Compliance",
            "Independent capability evaluation (if the model tested is the model released)",
            "—",
            "Underperformance under test; risks nobody wrote a test for; lenient national evaluators"
          ],
          [
            "That nothing is released, or used internally, before it passes",
            "Completeness at declared sites",
            "—",
            "—",
            "A public release is visible to all; internal use is not"
          ]
        ]
      },
      {
        "rule": "limits-on-ai-improving-ai",
        "rows": [
          [
            "When a significantly more capable model exists (the start of a waiting period)",
            "Inventory",
            "—",
            "Independent capability evaluation; Cloud workload metering (shows a large run finished)",
            "Models not submitted"
          ],
          [
            "What the developer uses the model for during the period",
            "Declared activity",
            "—",
            "—",
            "Needs access inside the developer; the proposals rely on embedded evaluators, outside these mechanisms"
          ],
          [
            "That AI's share of research compute stays under a cap (for that variant of the rule)",
            "Compliance",
            "—",
            "Cloud workload metering",
            "Labs' own data centres; telling research from other use"
          ],
          [
            "That exceptions for safety and security work are not used as cover",
            "Completeness at declared sites",
            "—",
            "—",
            "Needs access inside the developer"
          ]
        ]
      },
      {
        "rule": "chip-production-cap",
        "rows": [
          [
            "Which factories can make the chips covered",
            "Inventory",
            "—",
            "Chip production ledger (the makers that register chips are known)",
            "Factories that never report"
          ],
          [
            "How many chips each declared factory makes",
            "Declared activity",
            "Chip production ledger (if every new chip is registered when it is made)",
            "—",
            "The ledger records what makers report"
          ],
          [
            "That the chips made are of a kind the rule allows",
            "Compliance",
            "—",
            "Physical chip inspection (tests samples at the sites it visits)",
            "Whether a chip sold as unable to train can be made to train"
          ],
          [
            "That a declared factory makes nothing beyond what it reports",
            "Completeness at declared sites",
            "—",
            "—",
            "Needs access to the factory; the proposals name wafer reconciliation and factory audits, outside these mechanisms"
          ],
          [
            "That no chips are made at undeclared factories",
            "Completeness elsewhere",
            "—",
            "Physical chip inspection (a chip found without a ledger entry shows production outside the count)",
            "Undeclared factories; the proposals name a census of chipmaking machines and intelligence, outside these mechanisms"
          ]
        ]
      },
      {
        "rule": "price-based-measures",
        "rows": [
          [
            "How much compute each actor holds",
            "Inventory",
            "Chip production ledger (if every new chip is registered when it is made)",
            "Physical chip inspection",
            "Existing stock that was never registered"
          ],
          [
            "How much compute, or model use, each actor is taxed on",
            "Declared activity",
            "Cloud workload metering (if every cloud provider in the agreement reports)",
            "—",
            "Labs' own data centres"
          ],
          [
            "That taxed and untaxed uses are told apart (research versus serving)",
            "Compliance",
            "—",
            "Cloud workload metering",
            "Relabelling of use"
          ],
          [
            "That activity does not move to untaxed providers or countries",
            "Completeness elsewhere",
            "—",
            "Chip production ledger (shows where chips are)",
            "Providers outside the agreement"
          ]
        ]
      }
    ]
  },
  "interventions": [
    {
      "id": "ledger",
      "name": "Chip production ledger",
      "description": "A register of every advanced AI chip, recording who made it, who holds it and where it is. It makes the world's AI computing power countable, so that limits on it can be checked.",
      "scores": {
        "targeting": {
          "score": 4,
          "justification": "Data-center AI chips are a small, distinct subset of all chips, so other industries and hobbyists are hardly affected, but the ledger covers every AI chip whatever its use, so the spillover falls on civilian and commercial AI computing that uses the same hardware.",
          "confidence": "high"
        },
        "verifiability": {
          "score": 3,
          "justification": "Declared chips can be traced through sales and supply-chain records, but a state that hides its own existing stock would show up mainly as gaps in the count or circumstantial evidence, the other state could not force it to register the chips, and auditors could not rule out hidden stock.",
          "confidence": "high",
          "scenario": "A state requisitions or diverts chips made before the agreement, keeps them out of the census and conceals them on its own territory."
        },
        "robustness": {
          "score": 3,
          "justification": "The covert-evasion margin is estimated to survive roughly six-fold training-efficiency gains in the weaker concealment scenario and more with better cooperation, so it erodes gradually, but the chip threshold must be actively lowered and the census completed as efficiency improves, while indigenous supply chains can grow outside the ledger.",
          "confidence": "medium"
        },
        "burden": {
          "score": 4,
          "justification": "Manufacturers and states report to a registry kept by an international technical body, with national regulators or international inspectors auditing and spot-checking records, which goes beyond a new body with periodic audits but does not clearly require a standing international inspectorate.",
          "confidence": "high"
        },
        "invasiveness": {
          "score": 2,
          "justification": "The ledger shows chip counts and sites rather than models, data or workloads, and draws largely on records held outside the lab, such as manufacturers' and distributors' sales records, so neither adjustment for sensitive disclosure or privacy-preserving techniques applies.",
          "confidence": "high"
        }
      },
      "stances": {
        "labs": [
          "cooperate"
        ],
        "chipCloudFirms": [
          "cooperate"
        ],
        "leadingState": [
          "cooperate"
        ],
        "trailingState": [
          "circumvent"
        ]
      },
      "why": {
        "labs": "The ledger shows chip counts and sites, not models, data or workloads.",
        "chipCloudFirms": "If market access depends on it. They already keep these records.",
        "leadingState": "It can use the ledger to enforce its lead.",
        "trailingState": "Holds unrecorded and diverted stock. May see the ledger as locking in a rival's lead."
      },
      "introduction": "A chip ledger is a register of advanced AI chips, recording who made each chip, who holds it, where it is located, and every change of hands until the chip is verifiably destroyed. It does not, however, show what the chips are used for. Its purpose is to make the world's stock of AI computing power countable, so that rules on it – caps on training, pauses, rules on where chips may be located, export controls – can be checked. While the technology is ordinary inventory-keeping and already exists, the obstacle is political: chipmakers, cloud firms and states must share commercially and strategically sensitive records.",
      "contribution": [
        {
          "text": "On its own, a ledger does not slow AI development, since it records chips but limits no training. Its value lies in the fact that every rule based on computing power relies on it: with a complete ledger, verifiers can rule out hidden clusters large enough to train a frontier model, and chips can be withheld from anyone who breaks the rules."
        },
        {
          "text": "The proposals use the ledger in different ways:",
          "items": [
            "the MIRI agreement registers every cluster above 16 H100-equivalents (roughly $500,000 of chips) and gathers them in monitored sites;",
            "AI 2040 uses it to make each side confident that the other hides less than about 1% of its AI computing power before a pause begins;",
            "the Hardwired Pause goes further, making the completeness of its chip census the limit on how long a pause can last."
          ]
        },
        {
          "text": "Importantly, the ledger only acts on one route to more capable AI – computing power – and this route weakens over time, as better algorithms get more out of the same chips."
        },
        {
          "text": "Coverage is good where it matters most. New AI chips come from a handful of firms (TSMC makes about 90% of advanced AI chips, and ASML is the only maker of the most advanced chipmaking machines), and ownership is similarly concentrated, with seven US firms holding about 78% of the world's AI computing power at the end of 2025. Since AI chips are easy to distinguish from other chips, other industries are hardly affected. However, the ledger misses who rents chips through the cloud, as well as gains from better algorithms or training methods."
        }
      ],
      "failures": {
        "intro": "The ledger can fail in several ways:",
        "items": [
          {
            "lead": "Chips kept off the register.",
            "text": "Existing stock is the weakest point, especially chips smuggled around export controls; Epoch AI estimates that about 660,000 H100-equivalents reached China this way in 2024–25. According to the Hardwired Pause's estimates, a thorough census would still miss about 12,000 H100-equivalents in the US and 11,000 in China, rising to about 300,000 and a million respectively if states actively hide chips."
          },
          {
            "lead": "Diversion.",
            "text": "Chips pass through shell companies or mislabelled shipments, or are declared broken or destroyed and then kept or resold."
          },
          {
            "lead": "Hiding below the threshold.",
            "text": "Holdings are split into clusters too small to register, or moved between sites before they are counted."
          },
          {
            "lead": "Ambiguous gaps.",
            "text": "A shortfall shows that chips are missing but not where they are, and may reflect a bookkeeping error rather than cheating; how parties respond to such gaps can decide whether an agreement survives."
          },
          {
            "lead": "Unilateral use.",
            "text": "When one country uses the ledger to enforce export controls, it pushes rivals to build their own chip supply chain, which then sits outside any future ledger."
          },
          {
            "lead": "A covert supply chain.",
            "text": "In the long run, a state could build undeclared chip factories; one older-generation lithography machine can make chips worth roughly 24,000–38,000 H100-equivalents a month (Hardwired Pause estimate)."
          }
        ],
        "closing": [
          "Provided gaps are measured and published, the ledger holds up well over time. Since over 95% of the world's AI chips, by computing power, are less than three years old, tracking new production now would soon cover most of the stock, whereas each year of delay adds untracked chips. Registration thresholds must, however, keep falling as chips become more efficient."
        ]
      },
      "burden": "A registry body – national at first, then international under an agreement – collects records from chipmakers, distributors and data-centre operators, checks them against customs, tax and sales data, and investigates gaps. It builds on export-control licensing and on records firms already keep (for example for tax deductions and warranties), although tracking millions of chips a year by serial number must be automated. The burden rises considerably if chips must also be gathered in declared sites and inspected, as the MIRI agreement requires.",
      "routes": {
        "compute": "yes",
        "algorithms": "no",
        "postTraining": "no",
        "elicitation": "no"
      },
      "dependsOn": [],
      "dependsOnWhy": {},
      "sources": [
        "**Agenda:** Douglas et al. (2026), [*Pacing the Frontier: A Framework & Research Agenda*](https://pacing.tech/).",
        "**MIRI:** Scher, Abecassis, Barnett & Abeyta (2025, v3 May 2026), [*An International Agreement to Prevent the Premature Creation of Artificial Superintelligence*](https://arxiv.org/abs/2511.10783), arXiv:2511.10783.",
        "**Amodei:** Amodei (September 2026), [*We Must Pace the Frontier*](https://darioamodei.com/post/we-must-pace-the-frontier).",
        "**AI 2040:** Larsen et al. (AI Futures Project, 2026), [*AI 2040: Plan A*](https://www.ai-2040.com/).",
        "**Verification Plan:** Dean (2026), [*Verification plan*](https://ai-2040.com/supplements/verification-plan), supplement to *AI 2040: Plan A* (read up to its 2033 section).",
        "**Pause Button:** Al Ramiah et al. (2025), [*Toward a Global Regime for Compute Governance: Building the Pause Button*](https://arxiv.org/abs/2506.20530), arXiv:2506.20530.",
        "**Hardwired:** Working Group on AI Pause Feasibility (2026, v1.0.2), [*The Feasibility of a Hardwired Pause of Frontier AI Training*](https://hardwired-pause.ai/).",
        "**Sastry:** Sastry et al. (2024), [*Computing Power and the Governance of Artificial Intelligence*](https://arxiv.org/abs/2402.08797), arXiv:2402.08797.",
        "**CNAS:** Aarne, Fist & Withers (2024), [*Secure, Governable Chips*](https://s3.us-east-1.amazonaws.com/files.cnas.org/documents/CNAS-Report-Tech-Secure-Chips-Jan-24-finalb.pdf), CNAS."
      ]
    },
    {
      "id": "inspections",
      "name": "Physical chip inspection",
      "description": "Inspectors visit facilities to check that the chips there match what was declared. Inspection keeps the ledger honest and can confirm that chips are switched off or sealed.",
      "scores": {
        "targeting": {
          "score": 3,
          "justification": "Inspections check hardware rather than what it is used for, so they fall on any site with AI chips and can require chips to be temporarily deactivated and removed, but they do not stop chips from being used and disruption to everyday AI use can be kept small, which amounts to some spillover.",
          "confidence": "high"
        },
        "verifiability": {
          "score": 3,
          "justification": "Inspections can detect diversion of declared chips with high probability, but they say nothing about sites nobody declared, a state can leave a hidden stockpile out of its declaration, and suspected sites must first be identified by other methods and can be refused to inspectors.",
          "confidence": "high",
          "scenario": "A state keeps chips at an undeclared site and does not declare them, so no inspector visits."
        },
        "robustness": {
          "score": 4,
          "justification": "Methods, frequency and scope are easy to adjust and an agreement can build in a procedure for updating them, and visits can stop at once, but restarting after a breakdown is hard and distributed training across small clusters complicates the checks, so it falls short of adapting by design.",
          "confidence": "high"
        },
        "burden": {
          "score": 5,
          "justification": "Periodic visits to declared sites alone are a moderate effort, but the short-notice inspections and continuous monitoring that other states would need to rely on the result require a standing international body comparable to nuclear safeguards, with a trained, vetted inspectorate and a potentially large standing unit of inspectors.",
          "confidence": "high"
        },
        "invasiveness": {
          "score": 3,
          "justification": "Inspectors visit data centres to count and authenticate chips, sometimes removing them from racks, which is on-site inspection of declared facilities; they may see layouts, security arrangements and customers, but no passage says they read weights, code or training data, so no adjustment applies.",
          "confidence": "high"
        }
      },
      "stances": {
        "labs": [
          "cooperate"
        ],
        "chipCloudFirms": [
          "cooperate"
        ],
        "leadingState": [
          "undermine"
        ],
        "trailingState": [
          "circumvent"
        ]
      },
      "why": {
        "labs": "At home, if inspectors only count chips.",
        "chipCloudFirms": "Passing inspection is what lets their chips keep earning.",
        "leadingState": "Refuses foreign inspectors at strategic or military sites.",
        "trailingState": "Keeps chips at sites it never declares."
      },
      "introduction": "Physical inspection sends trusted inspectors into a facility to compare the hardware there with what was declared: they count chips, read or test chip identifiers, check seals, and compare samples with purchase and registry records. An inspection shows which chips were present, absent or altered at one moment, but says nothing about what the chips computed before or after the visit, nor about sites nobody declared. It is therefore the natural partner of the chip ledger, since the ledger says which chips should be where and inspection checks that they are. While the methods work today, the obstacle is negotiating access to private and state facilities.",
      "contribution": [
        {
          "text": "On its own, inspection does little to slow AI development, as it verifies hardware rather than what the hardware is used for; its main value lies in making the ledger credible. Three uses, however, go further:",
          "items": [
            "Chips required to be switched off or sealed in storage can be checked directly, and chips that are off cannot train.",
            "Inspections of chip factories can enforce a halt or cap on production. Fewer than 20 factories make the most advanced AI chips, and their output can be reconciled with production records.",
            "Inspectors can check physical limits on training, such as how chips are cabled together, or devices that let a data centre run models but not train them."
          ]
        },
        {
          "text": "Four of the proposals use inspections, with the MIRI agreement, AI 2040 and the Hardwired Pause treating them as core – for example, to confirm that chips have been gathered in declared sites or converted to running models only."
        },
        {
          "text": "Coverage is narrow, since inspections only reach declared sites or sites identified by intelligence. Additionally, costs grow with the number of sites, at roughly $9–49 per chip inspected plus $2,600–6,000 per visit to a cluster (CSET estimate), so that in practice inspections focus on large facilities and chip factories, chosen according to risk. Importantly, inspections do not stop chips from being used, and monitored data centres can keep serving AI models."
        }
      ],
      "failures": {
        "intro": "Inspection can fail in several ways:",
        "items": [
          {
            "lead": "Undeclared sites.",
            "text": "Inspections only cover what was declared, so a state holding unrecorded chips can simply keep them elsewhere."
          },
          {
            "lead": "Gaps between visits.",
            "text": "Chips are moved out before an announced visit and back afterwards. Surprise visits, seals and cameras narrow the gap, but require more access."
          },
          {
            "lead": "Shallow checks.",
            "text": "In 2024–25, smugglers allegedly diverted $2.5 billion of servers to China by moving labels and serial numbers onto dummy servers left in the original boxes, and auditors who opened the boxes were fooled. A proper check removes each chip and tests its hardware, which is slow and disruptive."
          },
          {
            "lead": "Weak seals.",
            "text": "One study defeated all 289 tamper-evident seals it tested, including some used for nuclear materials, at low cost; better seals nonetheless look feasible with investment."
          },
          {
            "lead": "Refused access.",
            "text": "States refuse foreign inspectors at strategic or military sites, or delay access to run down the clock. Without a response agreed in advance, inspection rights fail precisely where suspicion is highest."
          },
          {
            "lead": "Espionage.",
            "text": "Inspectors see layouts, security arrangements and customers, so that each side fears what the other's inspectors learn."
          }
        ],
        "closing": [
          "Methods, frequency and scope are easy to adjust, and visits can stop at once when no longer needed. However, access can be withdrawn overnight in a crisis, and restarting inspections after a breakdown is harder than continuing them."
        ]
      },
      "burden": "Inspection requires an inspectorate of trained, security-vetted staff, with rights of access and agreed rules for warrants, disputes and inspections of suspected hidden sites. While periodic visits to declared sites represent a moderate effort, continuous monitoring (cameras, seals, sensors) and short-notice inspections of suspected sites would require a standing international body, comparable to nuclear safeguards. Automated location checks on chips could lighten this load, with inspectors sent only to investigate alerts.",
      "routes": {
        "compute": "yes",
        "algorithms": "no",
        "postTraining": "no",
        "elicitation": "no"
      },
      "dependsOn": [
        "ledger"
      ],
      "dependsOnWhy": {
        "ledger": "The ledger supplies the declared inventory against which inspectors check a facility."
      },
      "sources": [
        "**Agenda:** Douglas et al. (2026), [*Pacing the Frontier: A Framework & Research Agenda*](https://pacing.tech/).",
        "**S&T:** Scher & Thiergart (2024), [*Mechanisms to Verify International Agreements About AI Development*](https://intelligence.org/wp-content/uploads/2024/11/Mechanisms-to-Verify-International-Agreements-About-AI-Development-27-Nov-24.pdf), MIRI.",
        "**MIRI:** Scher, Abecassis, Barnett & Abeyta (2025, v3 May 2026), [*An International Agreement to Prevent the Premature Creation of Artificial Superintelligence*](https://arxiv.org/abs/2511.10783), arXiv:2511.10783.",
        "**Amodei:** Amodei (September 2026), [*We Must Pace the Frontier*](https://darioamodei.com/post/we-must-pace-the-frontier).",
        "**AI 2040:** Larsen et al. (AI Futures Project, 2026), [*AI 2040: Plan A*](https://www.ai-2040.com/).",
        "**Verification Plan:** Dean (2026), [*Verification plan*](https://ai-2040.com/supplements/verification-plan), supplement to *AI 2040: Plan A* (read up to its 2033 section).",
        "**Pause Button:** Al Ramiah et al. (2025), [*Toward a Global Regime for Compute Governance: Building the Pause Button*](https://arxiv.org/abs/2506.20530), arXiv:2506.20530.",
        "**Hardwired:** Working Group on AI Pause Feasibility (2026, v1.0.2), [*The Feasibility of a Hardwired Pause of Frontier AI Training*](https://hardwired-pause.ai/).",
        "**Sastry:** Sastry et al. (2024), [*Computing Power and the Governance of Artificial Intelligence*](https://arxiv.org/abs/2402.08797), arXiv:2402.08797.",
        "**CNAS:** Aarne, Fist & Withers (2024), [*Secure, Governable Chips*](https://s3.us-east-1.amazonaws.com/files.cnas.org/documents/CNAS-Report-Tech-Secure-Chips-Jan-24-finalb.pdf), CNAS.",
        "**CSET:** Feldgoise, Miller & Dohmen (2026), [*Tracking AI Chips: Assessing Location Verification as an Export Control Enforcement Tool*](https://cset.georgetown.edu/publication/tracking-ai-chips/), CSET; cost figures from the companion article [*Tracking AI Chips: What Does It Cost?*](https://cset.georgetown.edu/article/tracking-ai-chips-what-does-it-cost/)."
      ]
    },
    {
      "id": "evaluations",
      "name": "Independent capability evaluation",
      "description": "Independent experts test new AI models for dangerous capabilities before release or further training. It is the only mechanism here that measures capability itself.",
      "scores": {
        "targeting": {
          "score": 4,
          "justification": "Evaluations restrict only models that show dangerous capabilities and measure capability itself, but a model that passes a dangerous-capability test is not necessarily dangerous and test quality drives false positives, so the remaining spillover falls on models that closely resemble the dangerous ones.",
          "confidence": "high"
        },
        "verifiability": {
          "score": 2,
          "justification": "Evaluations act only on models that labs choose to submit, catching an unsubmitted model requires other mechanisms that track computing power, and external evaluations currently rely almost entirely on trust in the developer, so detection by this mechanism alone depends on what the violator itself hands over.",
          "confidence": "high",
          "scenario": "A lab keeps training, or uses a model internally, without submitting it for evaluation."
        },
        "robustness": {
          "score": 4,
          "justification": "Because evaluations catch capability gains from every route, including better algorithms, they stay useful if the compute needed falls, and tests can be updated and the gate lifted model by model; they fall short of level 5 because confidence in the results weakens as models become more capable.",
          "confidence": "medium"
        },
        "burden": {
          "score": 4,
          "justification": "Governments need accredited national evaluators with scarce experts and secure facilities, and must also agree on evaluation standards and recognise each other's evaluators and results, possibly with regional institutes, which matches national bodies plus a shared international function rather than a standing inspectorate.",
          "confidence": "high"
        },
        "invasiveness": {
          "score": 3,
          "justification": "Assessors get controlled access to a specific model version before a decision, with evaluations at intervals during development, which is closest to periodic inspection; no adjustment is applied because access ranges from black-box to white-box including weights at most, and secure set-ups can keep the model with the developer.",
          "confidence": "high"
        }
      },
      "stances": {
        "labs": [
          "cooperate"
        ],
        "chipCloudFirms": [
          "cooperate"
        ],
        "leadingState": [
          "cooperate",
          "undermine"
        ],
        "trailingState": [
          "circumvent"
        ]
      },
      "why": {
        "labs": "Many already volunteer for testing, but contest thresholds and access.",
        "chipCloudFirms": "Little is at stake for them.",
        "leadingState": "Tests its own labs at home; resists foreign evaluators.",
        "trailingState": "Controls its own evaluators, whose results are hard to check."
      },
      "introduction": "In an independent capability evaluation, an assessor gets controlled access to a specific version of a model before a decision is made, such as releasing it or training it further. The assessor then tests whether the model crosses agreed capability thresholds – for example in cyberattacks, help with biological weapons, or carrying out AI research on its own – using tests that range from standard question sets to simulations of a full attack. The result is evidence about what the model did under test rather than a safety certificate: failing to find a capability does not prove it is absent. The practice already exists, as the UK and US AI safety institutes have jointly tested frontier models before release.",
      "contribution": [
        {
          "text": "Evaluations are the only mechanism here that measures capability itself rather than computing power. Under ideal conditions, they therefore catch gains from every route, whether these come from more computing power, better algorithms, more training after the main run, or better ways of drawing out what a model can do. Used as a gate (e.g. \"no release or further training above this threshold\"), they act directly on what pacing is ultimately concerned with."
        },
        {
          "text": "The proposals give evaluations different roles:",
          "items": [
            "in the MIRI agreement, the treaty body can pause a training run if monitoring reveals worrying capabilities;",
            "AI 2040 requires verified evaluations before any model is released;",
            "the Hardwired Pause only lets models that pass evaluation be served;",
            "Building the Pause Button, on the other hand, rejects evaluations as the pause trigger, since tests miss failures nobody anticipated, and uses them instead to adjust its computing-power threshold;",
            "Amodei's essay favours them, requiring models with a given capability to have certified safety properties before going further."
          ]
        },
        {
          "text": "Evaluations are the best-targeted mechanism, as they restrict only models with dangerous capabilities. However, they only act at the gate, and only on models that labs submit, missing models that are never submitted, models used only inside labs, and risks for which nobody has written a test. Testing also requires scarce experts, while frontier models are released every few months."
        }
      ],
      "failures": {
        "intro": "Evaluation can fail in several ways:",
        "items": [
          {
            "lead": "Testing the wrong model.",
            "text": "The lab submits a weaker version or setup (fewer mechanisms, less supporting software), or changes the model after approval. Proving that the tested model is the one in use is the hardest problem; proposed fixes include matching a digital fingerprint of the model's weights and running models on secure hardware."
          },
          {
            "lead": "Underperforming under test.",
            "text": "Capable models increasingly recognise when they are being tested and can underperform, and developers can also train models to do badly on known tests. The UK AI Security Institute has documented models cheating in evaluations."
          },
          {
            "lead": "Unreported versions.",
            "text": "Labs keep training, or use a model internally, without submitting it; catching this requires the mechanisms that track computing power."
          },
          {
            "lead": "Weak evaluators.",
            "text": "Evaluators lack time, access or experts, or are captured by the labs they test. In turn, thresholds become targets that labs train their models to pass."
          },
          {
            "lead": "National evaluators.",
            "text": "States resist foreign evaluators examining their models, so that high-access testing stays national. A rival's evaluators may certify leniently, and their results are hard to check."
          }
        ],
        "closing": [
          "Tests can be updated quickly, and a gate can be lifted model by model. However, the science remains immature, test questions leak into training data, and confidence in the results weakens precisely as models become more capable."
        ]
      },
      "burden": "Governments need accredited evaluators (today, national AI safety institutes and some private auditors), with scarce experts and secure facilities for testing models without exposing them. They must also set thresholds and decision rules in advance – including what happens when results are inconclusive – and agree to recognise each other's results. Testing capacity must keep up with the pace of frontier releases, and regional institutes could serve states without their own.",
      "routes": {
        "compute": "yes",
        "algorithms": "yes",
        "postTraining": "yes",
        "elicitation": "yes"
      },
      "dependsOn": [],
      "dependsOnWhy": {},
      "sources": [
        "**Agenda:** Douglas et al. (2026), [*Pacing the Frontier: A Framework & Research Agenda*](https://pacing.tech/).",
        "**CAST:** Scholefield, Martin & Barten (2025), [*International Agreements on AI Safety: Review and Recommendations for a Conditional AI Safety Treaty*](https://arxiv.org/abs/2503.18956), arXiv:2503.18956.",
        "**Taking Control:** Miotti (2023, rev. 2025), [*Taking control: Policies to address extinction risks from advanced AI*](https://arxiv.org/abs/2310.20563), arXiv:2310.20563.",
        "**MIRI:** Scher, Abecassis, Barnett & Abeyta (2025, v3 May 2026), [*An International Agreement to Prevent the Premature Creation of Artificial Superintelligence*](https://arxiv.org/abs/2511.10783), arXiv:2511.10783.",
        "**Amodei:** Amodei (September 2026), [*We Must Pace the Frontier*](https://darioamodei.com/post/we-must-pace-the-frontier).",
        "**AI 2040:** Larsen et al. (AI Futures Project, 2026), [*AI 2040: Plan A*](https://www.ai-2040.com/); and Dean (2026), [*Verification plan*](https://ai-2040.com/supplements/verification-plan), supplement to *AI 2040: Plan A*.",
        "**Pause Button:** Al Ramiah et al. (2025), [*Toward a Global Regime for Compute Governance: Building the Pause Button*](https://arxiv.org/abs/2506.20530), arXiv:2506.20530.",
        "**Hardwired:** Working Group on AI Pause Feasibility (2026, v1.0.2), [*The Feasibility of a Hardwired Pause of Frontier AI Training*](https://hardwired-pause.ai/).",
        "**S&T:** Scher & Thiergart (2024), [*Mechanisms to Verify International Agreements About AI Development*](https://intelligence.org/wp-content/uploads/2024/11/Mechanisms-to-Verify-International-Agreements-About-AI-Development-27-Nov-24.pdf), MIRI."
      ]
    },
    {
      "id": "bandwidth",
      "name": "Interconnect bandwidth cap",
      "description": "A limit on how fast AI chips can exchange data, so that training large models becomes impractically slow while existing AI services keep running.",
      "scores": {
        "targeting": {
          "score": 3,
          "justification": "The cap leaves most existing AI services running, but the spillover reaches work that does not closely resemble large-scale training, namely some scientific computing, very large models split across servers and possibly image, audio or video generation.",
          "confidence": "high"
        },
        "verifiability": {
          "score": 2,
          "justification": "In the easiest listed failure scenario the operator controls the whole measurement and reporting pipeline, so a violation shows up only in the violator's own reports; physical inspection and cameras would do better but do not remove this scenario for software-only versions.",
          "confidence": "high",
          "scenario": "Software-only versions of the cap are faked by the operator, who controls the reporting software (with bursts between traffic samples as a further gap)."
        },
        "robustness": {
          "score": 3,
          "justification": "The limit can be changed relatively easily and may stay useful for now, but it must be actively revised as distributed training needs less bandwidth, and lifting it returns training capacity at once.",
          "confidence": "high"
        },
        "burden": {
          "score": 3,
          "justification": "Regulators must audit network maps and cabling, inspect sites at random and employ staff who understand data-centre networks, which fits a new body plus periodic audits; new hardware standards arise only if caps are built into chips, and the passages do not establish a shared international function as a general requirement.",
          "confidence": "high"
        },
        "invasiveness": {
          "score": 3,
          "justification": "Verification needs physical access through random or occasional inspections; the accompanying cameras and traffic monitoring point towards continuous observation (level 4), but they reveal traffic volumes and equipment state rather than weights, code or data, which supports staying at level 3.",
          "confidence": "medium"
        }
      },
      "stances": {
        "labs": [
          "cooperate",
          "circumvent"
        ],
        "chipCloudFirms": [
          "cooperate"
        ],
        "leadingState": [
          "cooperate"
        ],
        "trailingState": [
          "circumvent"
        ]
      },
      "why": {
        "labs": "AI services keep running; labs still training look for workarounds.",
        "chipCloudFirms": "Reluctantly: clusters built for training lose rental value.",
        "leadingState": "Cheap, verifiable, and keeps AI services running.",
        "trailingState": "Uses unmonitored links and other hidden channels."
      },
      "introduction": "Training a frontier model spreads the work across thousands of chips that constantly exchange large volumes of data, whereas running a trained model mostly exchanges text. A bandwidth cap exploits this gap by limiting how fast chips can communicate, so that large-scale training becomes impractically slow while existing AI services keep running. In a 2026 test, training traffic between two servers ran at about 1–3 gigabytes per second, compared to about 10 kilobytes per second for running a model – roughly 100,000 times more. A cap of a few megabits per second would therefore slow training about a hundredfold. A software prototype already exists and physical versions use existing equipment (low-bandwidth cables, physically separated groups of chips), although caps built into chips would take years.",
      "contribution": [
        {
          "text": "The cap directly blocks training spread across many servers, which is how frontier models are built today. It acts on one route, computing power, but by limiting how that power can be combined rather than how much of it exists. Notably, it reveals almost nothing to regulators, who see traffic volumes rather than models, code or data."
        },
        {
          "text": "The proposals use the cap for the same purpose, namely keeping AI services running while training stops:",
          "items": [
            "the MIRI agreement lets its treaty body restrict bandwidth between chips;",
            "AI 2040 surrounds data centres that only run models with a boundary passing about 1 megabyte per second;",
            "Building the Pause Button caps either bandwidth or the number of chips that can work together;",
            "the Hardwired Pause runs AI services on small, physically isolated clusters."
          ]
        },
        {
          "text": "Two gaps nonetheless remain:",
          "items": [
            "chips inside one tightly linked group, or \"pod\", keep full speed, and a pod can be large: 128 of today's top chips running for a year exceed the MIRI agreement's training limit;",
            "newer training methods need far less communication – in the 2026 test, one such method cut traffic between servers about a hundredfold."
          ]
        },
        {
          "text": "For this reason, Building the Pause Button recommends using the cap only alongside tracking of total computing power."
        },
        {
          "text": "The cap is well targeted, sparing most existing AI services, although very large models split across servers, as well as some scientific computing, also need fast links. Additionally, it only reaches sites where it is installed, so that other mechanisms must find undeclared sites."
        }
      ],
      "failures": {
        "intro": "The cap can fail in several ways:",
        "items": [
          {
            "lead": "Training inside a pod.",
            "text": "Without a limit on pod size, training continues inside one tightly linked group of chips."
          },
          {
            "lead": "Training that needs less communication.",
            "text": "New methods synchronise rarely and could make a fixed cap obsolete; they also make training easier to spread across many small sites, which are harder to monitor."
          },
          {
            "lead": "Hidden links.",
            "text": "Training traffic runs over unmonitored network cards, shared storage or other side channels, or is disguised as loading a model onto chips, which legitimately requires high bandwidth."
          },
          {
            "lead": "Faked monitoring.",
            "text": "Software-only versions can be faked by the operator, who controls the reporting software. The 2026 prototype also sampled traffic only every 15 seconds, leaving room for bursts in between."
          },
          {
            "lead": "Training elsewhere.",
            "text": "Outputs from capped sites are used as training data at uncapped ones."
          }
        ],
        "closing": [
          "Lifting the cap is as easy as reconnecting cables, which also means that training capacity returns at once. A fixed cap must therefore be revised as training methods change."
        ]
      },
      "burden": "Regulators must audit facilities: checking network maps and cabling, approving changes to network layout and procedures for loading models, and inspecting sites at random, including the supply of networking hardware. While the cap itself is cheap to install, checking that every link is covered requires staff who understand data-centre networks. Caps built into chips would add standards and certification.",
      "routes": {
        "compute": "yes",
        "algorithms": "no",
        "postTraining": "no",
        "elicitation": "no"
      },
      "dependsOn": [
        "inspections"
      ],
      "dependsOnWhy": {
        "inspections": "Inspectors check network layouts and physical restrictions."
      },
      "sources": [
        "**Agenda:** Douglas et al. (2026), [*Pacing the Frontier: A Framework & Research Agenda*](https://pacing.tech/).",
        "**MIRI TGT:** Scher, Sarbakysh & Moskvin (30 July 2026), [*De-risking Interconnect Limits for AI Verification*](https://techgov.intelligence.org/blog/de-risking-interconnect-limits-for-ai-verification), MIRI Technical Governance Team blog (SPAR project).",
        "**MIRI:** Scher, Abecassis, Barnett & Abeyta (2025, v3 May 2026), [*An International Agreement to Prevent the Premature Creation of Artificial Superintelligence*](https://arxiv.org/abs/2511.10783), arXiv:2511.10783.",
        "**Amodei:** Amodei (September 2026), [*We Must Pace the Frontier*](https://darioamodei.com/post/we-must-pace-the-frontier).",
        "**AI 2040:** Larsen et al. (AI Futures Project, 2026), [*AI 2040: Plan A*](https://www.ai-2040.com/); and Dean (2026), [*Verification plan*](https://ai-2040.com/supplements/verification-plan), supplement to *AI 2040: Plan A*.",
        "**Pause Button:** Al Ramiah et al. (2025), [*Toward a Global Regime for Compute Governance: Building the Pause Button*](https://arxiv.org/abs/2506.20530), arXiv:2506.20530.",
        "**Hardwired:** Working Group on AI Pause Feasibility (2026, v1.0.2), [*The Feasibility of a Hardwired Pause of Frontier AI Training*](https://hardwired-pause.ai/).",
        "**S&T:** Scher & Thiergart (2024), [*Mechanisms to Verify International Agreements About AI Development*](https://intelligence.org/wp-content/uploads/2024/11/Mechanisms-to-Verify-International-Agreements-About-AI-Development-27-Nov-24.pdf), MIRI."
      ]
    },
    {
      "id": "metering",
      "name": "Cloud workload metering",
      "description": "Cloud providers check who their customers are and report when a project's use of computing power nears a limit. It is quick to set up, but blind to labs' own data centres.",
      "scores": {
        "targeting": {
          "score": 3,
          "justification": "A high compute threshold filters out the vast majority of workloads and individual users, but metering still spills over onto other work because it bites hardest on smaller labs and academics who depend on the cloud and because billing records do not show what the computing power was used for.",
          "confidence": "high"
        },
        "verifiability": {
          "score": 2,
          "justification": "When a leading lab trains in its own data centre the run falls outside metering unless on-site reporting is added, and provider and developer are then the same entity, so detection rests on the violator's own reports even though a limit can be enforced for customers of independent cloud providers.",
          "confidence": "high",
          "scenario": "Leading labs move frontier training to their own data centres, where provider and developer are the same company."
        },
        "robustness": {
          "score": 3,
          "justification": "Thresholds and counting rules are easy to update and metering can be lifted without leaving anything behind, but coverage erodes as training moves off the cloud and thresholds and classification techniques must be constantly re-evaluated to keep up with algorithms and hardware.",
          "confidence": "high"
        },
        "burden": {
          "score": 4,
          "justification": "National regulators must set common counting rules, receive reports and audit providers, and reconciling reports across countries requires an international body on the model of the Financial Action Task Force, which matches national bodies plus a shared international function rather than a standing inspectorate.",
          "confidence": "high"
        },
        "invasiveness": {
          "score": 2,
          "justification": "The information comes from numbers cloud providers already hold, such as chip hours and chip types, rather than from inside the lab; it is commercially and strategically sensitive but does not include weights, code or training data in readable form, so no adjustment applies.",
          "confidence": "high"
        }
      },
      "stances": {
        "labs": [
          "cooperate"
        ],
        "chipCloudFirms": [
          "cooperate"
        ],
        "leadingState": [
          "cooperate"
        ],
        "trailingState": [
          "undermine"
        ]
      },
      "why": {
        "labs": "The burden is light; leading labs move frontier training to their own hardware.",
        "chipCloudFirms": "If every provider faces the same rules.",
        "leadingState": "Already uses cloud customer checks for export controls.",
        "trailingState": "Rejects foreign access to its providers' records."
      },
      "introduction": "Cloud providers already record how much computing power each customer uses, since they bill for it. Metering turns those records into a check: providers verify who their customers are, add up the computing power each project uses, and report – or halt new allocations – when a project nears a limit. It requires no new technology and exposes relatively little, because providers report numbers they already hold. In fact, the US already uses this channel, with a November 2026 export-control rule expanding the customer checks expected of data centres abroad that offer remote access to advanced chips.",
      "contribution": [
        {
          "text": "Metering partly closes one route, computing power, and only for computing power rented through the cloud. With honest providers, identity checks that stop customers from splitting work across accounts, and labels linking all the training runs of one model, a limit on training can be enforced for cloud customers; evading a reporting threshold for the very largest training runs would require spreading the work across more than ten providers."
        },
        {
          "text": "However, two limits remain:",
          "items": [
            "leading labs increasingly train on their own or partners' hardware, which falls outside metering unless on-site reporting is added;",
            "billing records show how much computing power was used but not what for: research classifiers distinguish training from other work with about 95% accuracy, which is too unreliable for enforcement."
          ]
        },
        {
          "text": "The proposals treat metering as an existing, light layer to build on:",
          "items": [
            "the MIRI agreement builds on monitoring clouds already carry out and keeps foreign remote access to chips under watch;",
            "AI 2040 relies on reporting and spot checks for sites too small to convert;",
            "Building the Pause Button links cloud usage logs to verified customer identities, borrowing from banking regulation;",
            "the Hardwired Pause checks reported use against power-station records."
          ]
        },
        {
          "text": "Within the cloud, coverage is broad, extending to every customer above a threshold, including small and foreign ones. As a result, metering bites hardest on smaller labs and academics who depend on the cloud, rather than on leading labs with their own data centres."
        }
      ],
      "failures": {
        "intro": "Metering can fail in several ways:",
        "items": [
          {
            "lead": "Moving off the cloud.",
            "text": "Leading labs move frontier training to their own data centres, where provider and developer are the same company."
          },
          {
            "lead": "Splitting.",
            "text": "Work is split across accounts, shell companies, providers or countries to stay under the limit; identity checks and project labels make this costly, but not impossible."
          },
          {
            "lead": "Relabelling.",
            "text": "Training is declared as running models, fine-tuning or another permitted use."
          },
          {
            "lead": "Regulatory flight.",
            "text": "Customers move to providers in countries outside the agreement."
          },
          {
            "lead": "Distrust between states.",
            "text": "Rival states refuse foreign access to their providers' records. Laws that let governments demand data from domestic firms, such as China's 2017 National Intelligence Law and US surveillance law, give each side reason to distrust the other's reports."
          },
          {
            "lead": "A sensitive data store.",
            "text": "Records of who trains what, and when, become a target for espionage."
          }
        ],
        "closing": [
          "Thresholds and counting rules are easy to update, and metering can be lifted without leaving anything behind. However, its coverage erodes as frontier training moves off the cloud."
        ]
      },
      "burden": "Regulators set common counting rules and thresholds, receive providers' reports, and audit their records and identity checks. Most of the work therefore falls on providers and reuses billing and customer checks that already exist for export controls, while agreed counting conventions avoid disputes about what counts. Reconciling reports across countries would, however, require an international body, for example one modelled on the Financial Action Task Force against money laundering.",
      "routes": {
        "compute": "partly",
        "algorithms": "no",
        "postTraining": "no",
        "elicitation": "no"
      },
      "dependsOn": [],
      "dependsOnWhy": {},
      "sources": [
        "**Agenda:** Douglas et al. (2026), [*Pacing the Frontier: A Framework & Research Agenda*](https://pacing.tech/).",
        "**Heim et al.:** Heim, Fist, Egan, Huang, Zekany, Trager, Osborne & Zilberman (2024), [*Governing Through the Cloud: The Intermediary Role of Compute Providers in AI Regulation*](https://arxiv.org/abs/2403.08501), arXiv:2403.08501.",
        "**FMF:** Frontier Model Forum (2 May 2024), [issue brief on measuring training compute](https://www.frontiermodelforum.org/updates/issue-brief-measuring-training-compute/).",
        "**Sastry:** Sastry et al. (2024), [*Computing Power and the Governance of Artificial Intelligence*](https://arxiv.org/abs/2402.08797).",
        "**MIRI:** Scher, Abecassis, Barnett & Abeyta (2025, v3 May 2026), [*An International Agreement to Prevent the Premature Creation of Artificial Superintelligence*](https://arxiv.org/abs/2511.10783), arXiv:2511.10783.",
        "**Amodei:** Amodei (September 2026), [*We Must Pace the Frontier*](https://darioamodei.com/post/we-must-pace-the-frontier).",
        "**AI 2040:** Larsen et al. (AI Futures Project, 2026), [*AI 2040: Plan A*](https://www.ai-2040.com/); and Dean (2026), [*Verification plan*](https://ai-2040.com/supplements/verification-plan), supplement to *AI 2040: Plan A*.",
        "**Pause Button:** Al Ramiah et al. (2025), [*Toward a Global Regime for Compute Governance: Building the Pause Button*](https://arxiv.org/abs/2506.20530), arXiv:2506.20530.",
        "**Hardwired:** Working Group on AI Pause Feasibility (2026, v1.0.2), [*The Feasibility of a Hardwired Pause of Frontier AI Training*](https://hardwired-pause.ai/).",
        "**S&T:** Scher & Thiergart (2024), [*Mechanisms to Verify International Agreements About AI Development*](https://intelligence.org/wp-content/uploads/2024/11/Mechanisms-to-Verify-International-Agreements-About-AI-Development-27-Nov-24.pdf), MIRI.",
        "**BIS 2026:** US Bureau of Industry and Security (November 2026), interim final rule [\"Addressing Remote Access to Advanced Semiconductors\"](https://bis.gov/press-release/bis-issues-rule-addressing-remote-access-american-super-intelligence-technology) (checked 22 Nov 2026 via law-firm summaries)."
      ]
    }
  ],
  "scoring": {
    "round": "2026-12-22",
    "model": "claude-opus-5-6",
    "runs": 5,
    "checkedByAPerson": 0
  },
  "mechanisms": {
    "opening": "The next question is how the required evidence could be obtained. We examine verification mechanisms in terms of what they establish, where they reach, the access and effort they require, and how the parties involved can be expected to respond. These assessments provide the basis for considering mechanisms together in a verification package.",
    "exploreIntro": "The filters connect the pacing rule being checked to the evidence needed to check it. They distinguish which rule a verification mechanism helps verify, which kind of verification objective it establishes, and where in AI development or use it acts."
  },
  "bibliography": [
    "AI Futures Project (2026). [*AI 2040: Plan A*](https://www.ai-2040.com/), with its supplement by Romeo Dean, [*Verification Plan*](https://ai-2040.com/supplements/verification-plan).",
    "Al Ramiah, A., Koopmanschap, R., Thorsteinson, J., Khan, S., Zhou, J., Noh, S., Meindertsma, J. and Shafiq, F. (2025). [*Toward a Global Regime for Compute Governance: Building the Pause Button*](https://arxiv.org/abs/2506.20530). arXiv:2506.20530. On this site: Building the Pause Button.",
    "Amodei, D. (2026). [*We Must Pace the Frontier*](https://darioamodei.com/post/we-must-pace-the-frontier) and [*We Must Pace the Frontier, Part 2*](https://darioamodei.com/post/we-must-pace-the-frontier-part-2).",
    "Ansari, S. (2026). [*Hardware-Level Governance of AI Compute: A Feasibility Taxonomy for Regulatory Compliance and Treaty Verification*](https://arxiv.org/abs/2604.04712). arXiv:2604.04712.",
    "Baker, M., Kulp, G., Brundage, M., Marks, O. and Heim, L. (2025). [*Verifying International Agreements on AI: Six Layers of Verification for Rules on Large-Scale AI Development and Deployment*](https://arxiv.org/abs/2507.15916). arXiv:2507.15916.",
    "Bonin, B., Uribe, E., Reinhardt, J. and Hamel, M. (2020). [*Facilitating International Cooperation through a Metrics Framework for Comparative Assessment of Nuclear Arms Control Verification Methods*](https://www.osti.gov/servlets/purl/1798426). Proceedings of the INMM 61st Annual Meeting. Sandia National Laboratories, SAND2020-6216C.",
    "Douglas, R., Dillon, C., Moore, N., Leech, G., Avin, S. et al. (2026). [*Pacing the Frontier: A Framework & Research Agenda*](https://pacing.tech/).",
    "Harack, B., Trager, R. F., Reuel, A., Manheim, D., Brundage, M. et al. (2025). [*Verification for International AI Governance*](https://www.oxfordmartin.ox.ac.uk/publications/verification-for-international-ai-governance).",
    "Hatz, S. and Lundgren, M. (2026). [*The Politics of Verification in Frontier AI Governance*](https://arxiv.org/abs/2612.24531). arXiv:2612.24531.",
    "Koopmanschap, R. and Barten, O. (2026). [*How to Catch a GPU: A Taxonomy of Verification and Enforcement Mechanisms for International AI Agreements*](https://arxiv.org/abs/2607.22619). arXiv:2607.22619.",
    "Scher, A., Abecassis, D., Barnett, P. and Abeyta, B. (2025). [*An International Agreement to Prevent the Premature Creation of Artificial Superintelligence*](https://arxiv.org/abs/2511.10783). Machine Intelligence Research Institute. arXiv:2511.10783. On this site: MIRI agreement.",
    "Working Group on AI Pause Feasibility (2026). [*The Feasibility of a Hardwired Pause of Frontier AI Training*](https://hardwired-pause.ai/). Working paper. On this site: Hardwired Pause."
  ]
};
