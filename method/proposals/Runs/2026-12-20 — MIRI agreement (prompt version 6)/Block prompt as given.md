You are drafting the entry of one proposal for a website that compares ways of verifying agreements to pace frontier AI development. Its readers are policymakers who have not read the proposal.

Use only the files named below. Do not use anything else you know about the proposal or its authors, and do not look anything up.

The proposal is: MIRI agreement. Its source files, as text with a marker at the start of each page, are:

- <working folder>/miri/MIRI agreement.pdf.txt (the file is named "MIRI agreement.pdf" in your answer)

Three readers have each read the proposal separately. Each listed the obligations it would impose and, for each, the verification the proposal itself names. Their lists:

Reader run-1:
- O1. Each Party bans training runs above the Strict Threshold of 10^24 FLOP, and neither conducts them nor permits any entity in its jurisdiction to conduct them. Verification named: locating and tracking AI chips and continuous verification of chip use at declared clusters
- O2. Each Party bans post-training runs above the Strict Post-training Threshold of 10^23 FLOP, including post-training of models trained before the agreement. Verification named: locating and tracking AI chips and continuous verification of chip use at declared clusters
- O3. Each Party reports every training run above the Monitored Threshold of 10^22 FLOP to the CTB before it starts, with all training code, all training data and a FLOP estimate, and the run may begin only with written approval from U.S. and PRC inspectors physically present at the facility. Verification named: inspectors present at the facility, supervised CTB access to code and data, and CTB monitoring with model checkpoints on request
- O4. Training runs above the Monitored Threshold (10^22 FLOP) may use only techniques on the AI Technique Whitelist maintained by the CTB. Verification named: inspectors check that the training code uses only whitelisted techniques
- O5. The CTB may order a monitored training run, or a class of runs, to pause when monitoring shows worrisome capabilities or behaviours, until it deems it safe to proceed. Verification named: CTB monitoring of the training run
- O6. A Party that discovers a training run above the thresholds must report it to the CTB and halt it, and it may resume only with CTB approval. Verification named: the Party's own verification efforts
- O7. Within 120 days, each Party locates, inventories and consolidates every covered chip cluster (more than 16 H100-equivalents) into facilities declared to the CTB and subject to monitoring, and all entities must report such clusters to domestic authorities. Verification named: on-site inspections, document and inventory checks, accompanied transfers, chain-of-custody records and challenge inspections
- O8. Within 120 days each Party submits to the CTB a register of its covered chip clusters (location, type, quantity, serial numbers, interconnects) and updates it at least every 90 days. Verification named: none named
- O9. Parties give the CTB at least 14 days' notice of any planned transfer of AI chips, domestic or international, and the CTB must approve it; Parties also make reasonable efforts to monitor chip sales and aggregation so new clusters are detected. Verification named: inspectors may observe transfers
- O10. Broken, surplus or decommissioned AI chips are treated as functional until their destruction is certified, and Parties do not destroy AI chips without oversight. Verification named: destruction under oversight with CTB-approved methods and a destruction certificate
- O11. The CTB coordinates monitoring of AI chip production facilities and key inputs so that every newly produced AI chip is tracked until installed in a declared cluster. Verification named: monitoring of production, sale, transfer and installation, starting at fabrication
- O12. AI chip production is halted at any facility where tracking and monitoring is not feasible or not implemented, until the CTB declares acceptable measures are in place. Verification named: none named
- O13. No Party sells or transfers AI chips or chip manufacturing equipment except as authorised and tracked by the CTB; transfers of equipment need Executive Council consensus, transfers to non-Parties are presumed denied, and non-AI advanced chips and equipment go to non-Parties only with CTB authorisation. Verification named: CTB tracking of sales and transfers
- O14. The Executive Council may impose limits on total annual production of AI chips, allowing replacement of ageing chips and modest expansion while preventing stockpiling. Verification named: none named
- O15. As an alternative if monitoring production were infeasible, all production of new AI chips could be banned (shutting down new chip production). Verification named: monitoring of chip production facilities
- O16. As an alternative, existing AI chips could be destroyed. Verification named: none named
- O17. Parties accept continuous on-site verification of total chip usage at declared covered chip clusters, by methods the CTB sets. Verification named: in-person inspectors, tamper-proof cameras, power/thermal/network measurements, on-chip mechanisms, workload declarations and reruns
- O18. Where the CTB judges that verification cannot give sufficient assurance, the AI hardware must be powered off and its non-operation continually verified. Verification named: in-person inspectors or other CTB-approved mechanisms verify non-operation
- O19. The CTB may restrict how chips operate (inter-chip bandwidth and latency, FLOP/s or memory bandwidth, numerical precision) to distinguish permitted inference from prohibited training. Verification named: none named
- O20. Each Party does not conduct, and prohibits and prevents, prohibited research that would materially advance toward ASI or undermine verification (for example improvements to training methods or distributed training to evade thresholds), and does not assist, fund, teach or publish such research. Verification named: intelligence gathering, interviews with researchers, whistleblower programmes, and checks that approved training uses no novel methods
- O21. Research restrictions extend to AI hardware: advances in fabricating AI-relevant chips and the design of more performant or efficient AI chips are restricted. Verification named: intelligence gathering, interviews with researchers, whistleblower programmes
- O22. Each Party monitors controlled research in its jurisdiction and makes it available to the CTB's Research Controls division for review. Verification named: review by the Research Controls division
- O23. Each Party creates or empowers a domestic agency that keeps relationships with researchers in adjacent areas, imposes deterrent penalties on restricted research (enacting laws as needed), and runs secure reporting of inadvertent discoveries. Verification named: reports of inadvertent discoveries shared with the Research Controls division
- O24. Parties, especially the U.S. and China, assist research-restriction verification: interviews of researchers, monitoring of their employment status, and embedded auditors in high-risk organisations. Verification named: interviews, employment monitoring and embedded auditors
- O25. Each Party uses national technical means for verification, does not interfere with other Parties' national technical means, and does not use deliberate concealment that impedes them. Verification named: national technical means (satellite, signals, cyber and other remote sensing)
- O26. Parties protect whistleblowers who report violations: they prohibit retaliation, void contractual gags, keep identities confidential and offer asylum. Verification named: secure, confidential and optionally anonymous reporting channels
- O27. Parties grant access to suspected sites within 24 hours of the Executive Council calling a challenge inspection, up to 20 inspections per Party per year. Verification named: challenge inspections by inspectors approved by both Parties
- O28. A Party whose compliance is questioned acknowledges within 36 hours and clarifies within 5 days; if the Executive Council finds a violation it may require more monitoring, relinquishment of AI hardware or sanctions. Verification named: challenge inspections on request
- O29. Parties may take necessary and proportionate Protective Actions (from sanctions up to sabotage or military disabling of AI hardware) against actors developing ASI in violation of the agreement, and do not treat measured Protective Actions by others as provocative. Verification named: credible evidence; Executive Council review of each action
- O30. For models trained within the Article IV limits, the CTB may require evaluations and other tests, run at CTB facilities or monitored clusters, to inform whether thresholds need revising. Verification named: CTB evaluations of models
- O31. Models should not be trained for specifically dangerous tasks such as automating AI research, which CTB reviews could check by looking at training data. Verification named: CTB review of training data
- O32. Each Party does not develop or seek ASI, prohibits and prevents it in its jurisdiction, and does not engage in or permit activities that materially advance toward ASI; only Parties may own or operate AI chips and manufacturing capability that could lead to ASI. Verification named: none named
- O33. In the staged path, the U.S. and PRC pre-notify each other of major training runs and deployments above agreed thresholds and make annual confidential disclosures on high-consequence AI systems, hardware and data centre locations. Verification named: none named
- O34. During consolidation, a firmware update requirement mandates location tracking for chips receiving performance or security patches. Verification named: none named
- O35. Restrictions on non-Parties could be extended to ban them from renting AI chips in Parties via the cloud or from accessing AI models via APIs. Verification named: none named

Reader run-2:
- O1. Each Party does not develop or deploy artificial superintelligence and does not engage in or permit activities that materially advance toward it. Verification named: none named
- O2. Each Party bans training runs above the Strict Threshold of 10^24 FLOP and does not conduct or permit them within its jurisdiction. Verification named: continuous on-site verification of chip use at declared covered chip clusters
- O3. Each Party bans post-training runs above the Strict Post-training Threshold of 10^23 FLOP, including of models trained before the agreement. Verification named: continuous on-site verification of chip use at declared covered chip clusters
- O4. Each Party reports every training run above the Monitored Threshold of 10^22 FLOP to the Coalition Technical Body before it starts, including all training code, all training data and an estimate of total FLOP. Verification named: supervised access for CTB staff to the data and code, on-site or through approved secure mechanisms
- O5. Training runs between 10^22 and 10^24 FLOP need prior written approval from U.S. and PRC inspectors physically present at the training facility, who may withhold approval or require modifications. Verification named: inspectors present at the facility; CTB monitoring of the run and access to checkpoints
- O6. Training runs above the Monitored Threshold of 10^22 FLOP may use only techniques on the AI Technique Whitelist maintained by the Coalition Technical Body. Verification named: inspectors check that the training code uses only whitelisted techniques
- O7. The Coalition Technical Body can order a monitored training run, or a class of runs, paused when monitoring shows worrisome capabilities or behaviours, until it deems it safe to proceed. Verification named: CTB monitoring of training runs and checkpoints
- O8. A Party that discovers a training run above the thresholds must report it to the Coalition Technical Body and halt it; it may resume only with CTB approval. Verification named: none named
- O9. Each Party locates, inventories and consolidates, within 120 days, all covered chip clusters (more than 16 H100-equivalents) into facilities declared to the Coalition Technical Body, where the chips are monitored and accessible to inspection. Verification named: on-site inspections, document and inventory checks, accompaniment of transfers, chain-of-custody records and challenge inspections
- O10. Each Party submits within 120 days a register of its covered chip clusters (location, type, quantity, serial numbers, interconnects) and updates it at least every 90 days. Verification named: none named
- O11. All individuals and organisations with clusters above 16 H100-equivalents must declare them to domestic authorities, and chips receiving patches must accept location-tracking firmware. Verification named: supply-chain records cross-checked against declarations
- O12. Parties give the Coalition Technical Body at least 14 days' notice of any planned transfer of AI chips, and the CTB must approve each transfer. Verification named: inspectors may observe transfers; CTB verifies emergency transfers
- O13. Decommissioned AI chips are treated as functional until their destruction is certified, and Parties do not destroy AI chips without oversight. Verification named: destruction under oversight with CTB-approved methods and a destruction certificate
- O14. Chips outside covered clusters must not be aggregated, rotated or used for prohibited training, and Parties make reasonable efforts to monitor chip sales and aggregation to detect new clusters. Verification named: none named
- O15. AI chip production facilities and key inputs are monitored so that every new AI chip is tracked until installed in a declared cluster; production halts where tracking is not in place. Verification named: monitoring of production, sale, transfer and installation, starting with fabrication
- O16. No Party sells or transfers AI chips or chip manufacturing equipment except as authorised and tracked by the Coalition Technical Body, with a presumption of denial for non-Parties; only Parties may own or operate such chips and manufacturing capabilities. Verification named: tracking of sales and transfers by the CTB
- O17. The Executive Council may impose limits on total annual production of AI chips, allowing replacement of ageing chips and modest expansion while preventing stockpiling. Verification named: monitoring of chip production facilities coordinated by the CTB
- O18. Banning all production of new AI chips is named as an alternative approach if monitoring production and preventing smuggling were infeasible. Verification named: monitoring of chip production facilities to ensure only non-AI chips are produced or plants are decommissioned
- O19. Shutting down all AI chips or destroying existing chips is named as an alternative approach, which the authors do not adopt. Verification named: none named
- O20. Parties accept continuous on-site verification of chip use at declared clusters, by methods the Coalition Technical Body sets (inspectors, cameras, power and network measurements, on-chip mechanisms, workload declarations and reruns). Verification named: in-person inspectors, tamper-proof cameras, off-chip and on-chip mechanisms, workload declarations and reruns
- O21. Where verification cannot give sufficient assurance that hardware is not used for prohibited activities, the hardware must be powered off and its non-operation continually verified. Verification named: in-person inspectors or other CTB-approved mechanisms verify non-operation
- O22. The Coalition Technical Body may restrict how chips operate (inter-chip bandwidth and latency, FLOP/s or memory bandwidth, numerical precision) to distinguish permitted inference from prohibited training. Verification named: none named
- O23. Each Party does not conduct and prohibits research that would materially advance toward ASI or undermine verification, including improvements to training methods, distributed training, and advances in AI chip fabrication and design, and does not assist, fund, publish or share such prohibited research. Verification named: intelligence gathering, interviews with researchers, employment monitoring, embedded auditors and whistleblower programmes
- O24. Each Party monitors controlled research in its jurisdiction and makes it available to the Research Controls division for review. Verification named: review by the Research Controls division
- O25. Each Party creates or empowers a domestic agency that tracks researchers in adjacent areas, imposes deterrent penalties for restricted research (enacting statutes as needed) and contains inadvertent discoveries. Verification named: none named
- O26. Parties, in particular the U.S. and China, assist in research-verification mechanisms such as researcher interviews, monitoring of researchers' employment and embedded auditors in high-risk organisations. Verification named: none named
- O27. Each Party does not interfere with other Parties' national technical means of verification and does not use deliberate concealment that impedes them. Verification named: none named
- O28. Parties prohibit retaliation against whistleblowers who report violations, maintain reporting channels and offer them asylum. Verification named: none named
- O29. A Party must grant access to a suspected site within 24 hours of the Executive Council calling a challenge inspection, up to 20 inspections per Party per year. Verification named: none named
- O30. The Coalition Technical Body may require evaluations and other tests of models trained within the Article IV limits, to inform whether thresholds need revising. Verification named: evaluations at CTB facilities or monitored clusters by CTB officials
- O31. CTB reviews could check training data to ensure models are not being trained for specifically dangerous tasks such as automating AI research. Verification named: CTB review of training data
- O32. A State Party may take necessary and proportionate Protective Actions against any actor credibly developing ASI in violation of the agreement, and Parties do not treat such measured actions as provocative. Verification named: none named
- O33. A Party whose compliance is questioned must acknowledge within 36 hours and clarify within 5 days, and on a finding of violation the Executive Council can require more monitoring, relinquishment of AI hardware or sanctions. Verification named: none named

Reader run-3:
- O1. Each Party bans, and neither conducts nor permits within its jurisdiction, any training run above the Strict Threshold of 10^24 FLOP and any post-training run (e.g., of models trained before the agreement) above the Strict Post-training Threshold of 10^23 FLOP. Verification named: continuous on-site verification of chip use at declared chip clusters (inspectors, cameras, power/thermal/network measurements, on-chip mechanisms, workload declarations and reruns)
- O2. Each Party reports to the CTB, before it starts, any training run above the Monitored Threshold of 10^22 FLOP by the Party or any entity in its jurisdiction, including all training code, all training data and an estimate of total FLOP. Verification named: CTB staff supervised access to the data and code, on-site or through approved secure mechanisms
- O3. Training runs between the Monitored Threshold (10^22 FLOP) and the Strict Threshold (10^24 FLOP) may start only with written approval from U.S. and PRC inspectors physically present at the training facility, who may withhold approval or require modifications, and may use only techniques on the CTB's AI Technique Whitelist. Verification named: inspectors on site check the training code against the Whitelist; CTB monitoring and model checkpoints on request
- O4. Parties pause a monitored training run, or a class of training runs, when the CTB orders it because monitoring shows worrisome capabilities or behaviours, until the CTB deems it safe to proceed. Verification named: CTB monitoring of the training run and model checkpoints
- O5. A Party that discovers a training run above the thresholds must report it to the CTB and halt it if ongoing; it may resume only with CTB approval. Verification named: none named
- O6. Within 120 days, each Party locates, inventories and consolidates all covered chip clusters (more than 16 H100-equivalents) into facilities declared to the CTB and subject to monitoring, accessible to inspection, without disaggregating or concealing chips, and consolidates further on CTB request. Verification named: CTB-coordinated monitoring of the consolidation: on-site inspections, document and inventory checks, accompanied transfers, chain-of-custody records, challenge inspections
- O7. Chips outside covered clusters (under 16 H100-equivalents) may stay outside declared facilities only if not aggregated, networked or rotated to evade monitoring, and Parties make reasonable efforts to monitor chip sales and aggregation to detect new clusters. Verification named: none named
- O8. Within 120 days, each Party submits to the CTB a register of its covered chip clusters (location, type, quantity, identifiers, interconnects) and updates it at least every 90 days. Verification named: none named
- O9. Parties give the CTB at least 14 days' notice of any planned domestic or international transfer of AI chips, and the transfer proceeds only with CTB approval. Verification named: inspectors may observe the transfer; CTB verifies emergency transfers
- O10. Decommissioned AI chips are treated as functional until their destruction is certified, and Parties destroy chips only under oversight with CTB-approved methods; salvage or resale needs CTB authorisation. Verification named: oversight of destruction with a destruction certificate submitted to the CTB
- O11. AI chip production facilities and key inputs are monitored so that all newly produced AI chips are tracked until installed in declared clusters, and production of AI chips is halted at facilities where tracking and monitoring is not feasible or implemented. Verification named: CTB-coordinated monitoring of production, sale, transfer and installation, starting at fabrication
- O12. No Party sells or transfers AI chips or AI chip manufacturing equipment except as authorised and tracked by the CTB; transfers to non-Parties are presumed denied, and transfers of manufacturing equipment between Parties need Executive Council consensus. Verification named: tracking of sales and transfers by the CTB
- O13. The Executive Council may impose limits on total annual production of AI chips, allowing replacement of aging chips and modest expansion while preventing stockpiling. Verification named: none named
- O14. Parties accept continuous on-site verification of total chip usage at declared covered chip clusters, by methods the CTB sets (inspectors, tamper-proof cameras, power/thermal/network measurements, on-chip mechanisms including remote deactivation, workload declarations and reruns). Verification named: continuous on-site verification by CTB-set methods
- O15. Where the CTB judges that verification cannot give sufficient assurance, AI hardware must be powered off and its non-operation continually verified. Verification named: in-person inspectors or other CTB-approved mechanisms verify non-operation
- O16. The CTB may restrict how chips operate (interconnect bandwidth and latency, FLOP/s or memory bandwidth, numerical precision) to distinguish permitted inference from prohibited training. Verification named: none named
- O17. Each Party does not develop or deploy artificial superintelligence, prohibits and prevents such development in its jurisdiction, and does not engage in or permit activities that materially advance toward ASI. Verification named: none named
- O18. Each Party does not conduct, and prohibits and prevents within its jurisdiction, prohibited research that would materially advance toward ASI or undermine verification (improvements to general-purpose training methods or compute efficiency, distributed training to evade thresholds, advances in AI chip fabrication, more performant or efficient AI chip designs), and does not assist, fund, publish or share it. Verification named: intelligence gathering, interviews with researchers, monitoring of researchers' employment, embedded auditors, whistleblower programs
- O19. Each Party monitors controlled research in its jurisdiction and makes it available to the CTB's Research Controls division for review. Verification named: review by the Research Controls division
- O20. Each Party creates or empowers a domestic agency that keeps contact with researchers in adjacent areas, imposes deterrent penalties for restricted research (enacting statutes as needed), and runs secure reporting and containment of inadvertent discoveries. Verification named: reports shared with the Research Controls division
- O21. Parties, in particular the U.S. and China, assist in research-verification mechanisms: interviews of researchers, monitoring of researchers' employment and embedded auditors in high-risk organisations. Verification named: interviews, employment monitoring and embedded auditors, compiled into reports for the Executive Council
- O22. Each Party does not interfere with other Parties' National Technical Means of verification and does not use deliberate concealment that impedes them. Verification named: none named
- O23. Parties protect whistleblowers who report violations: they prohibit and prevent retaliation, void contracts that limit protected disclosures, keep reporting channels, and offer asylum and safe conduct. Verification named: none named
- O24. A Party grants access to a suspected site within 24 hours of the Executive Council calling a challenge inspection, up to 20 such inspections per year in its territory. Verification named: none named
- O25. Models from declared training within the Article IV limits may be required by the CTB to undergo evaluations and tests that inform whether thresholds should be revised. Verification named: none named
- O26. Parties assist, or do not impede, measures to prevent ASI development in non-Party states, and do not treat measured Protective Actions (from sanctions up to sabotage or military disablement of AI hardware) by another Party as provocation or answer them with reprisals. Verification named: none named
- O27. A Party asked about possible non-compliance acknowledges the concern within 36 hours and provides clarification within 5 days. Verification named: none named
- O28. All individuals and organisations with clusters above the covered-cluster threshold must declare them to domestic authorities. Verification named: supply chain tracking (sales records) cross-checked against declarations
- O29. From day 1 of consolidation, a firmware update requirement mandates location tracking for any chips receiving performance or security patches. Verification named: none named
- O30. In the staged path (Stage Two), the U.S. and PRC pre-notify each other of major AI training runs and deployments exceeding agreed thresholds. Verification named: none named

Read every page of every source file. Then do three things.

**1. The description.** Write "description": 80 to 130 words, in plain language and short sentences. Say who puts the proposal forward and what kind of text it is, what it aims at, and what it would require, keeping the proposal's own numbers and thresholds. Describe; do not praise, criticise or assess. Say nothing the source files do not say. In "description_quotes", give three to six passages that between them support every claim in the description. Copy each word for word, one to three sentences, with the file name exactly as above and the page number from the marker. Do not paraphrase, shorten with "..." or join two passages.

**2. What it requires, and the verification it names.** Write "pairs": one list for the whole proposal, drawn from the readers' lists and checked against the source files.

- Merge entries that are the same obligation. Keep an obligation that only one reader lists if the source files state it; drop it if they do not.
- Keep the obligations that matter for the pace of frontier AI development or for checking it: at most eight. Leave out how an institution is governed.
- "requires": the obligation as a short phrase of at most twenty words, with the proposal's own numbers and thresholds.
- "names": the check the proposal itself states for that obligation, as a short phrase of at most twenty words. If the proposal names no check for it, write "?". Do not supply a check that would be sensible.
- "readers": for each reader, the ids of the entries you merged into this pair, for example {"run-1": ["O2"], "run-2": ["O1", "O3"], "run-3": []}.
- "quotes": one or two passages that state the obligation; "names_quotes": one or two passages that state the check, or an empty list when "names" is "?". Word for word, as above.
- "group": leave empty, unless the proposal is made of clearly separate parts (two essays, two phases); then give the part's name, the same for every pair of that part.

**3. How central each verification mechanism is.** The site assesses these verification mechanisms:

- Chip production ledger: A register of every advanced AI chip, recording who made it, who holds it and where it is. It makes the world's AI computing power countable, so that limits on it can be checked.
- Physical chip inspection: Inspectors visit facilities to check that the chips there match what was declared. Inspection keeps the ledger honest and can confirm that chips are switched off or sealed.
- Independent capability evaluation: Independent experts test new AI models for dangerous capabilities before release or further training. It is the only mechanism here that measures capability itself.
- Interconnect bandwidth cap: A limit on how fast AI chips can exchange data, so that training large models becomes impractically slow while existing AI services keep running.
- Cloud workload metering: Cloud providers check who their customers are and report when a project's use of computing power nears a limit. It is quick to set up, but blind to labs' own data centres.

For each, give "value", one of:

- "Core": central or required.
- "Partial": a broader or closely related check is discussed.
- "Option": described as a possibility, without commitment.
- "—": not discussed.

Judge by what the proposal says, not by what would be needed to make it work. Give one word-for-word passage that supports the value ("quote", "file", "page"), and the reason in one line in "why". For "—", give no passage.

Return only this, as JSON:

```json
{"proposal": "MIRI agreement",
 "description": "...",
 "description_quotes": [{"quote": "...", "file": "...", "page": 1}],
 "pairs": [
  {"group": "", "requires": "...", "names": "...",
   "readers": {"run-1": ["O1"], "run-2": ["O1"], "run-3": ["O2"]},
   "quotes": [{"quote": "...", "file": "...", "page": 12}],
   "names_quotes": [{"quote": "...", "file": "...", "page": 14}]}
 ],
 "mechanisms": {
  "Chip production ledger": {"value": "...", "quote": "...", "file": "...", "page": 3, "why": ""}
 }}
```

Give one entry in "mechanisms" for each verification mechanism listed above, under its name exactly as written. The JSON must be valid: straight double quotes around every name and text, a backslash before any double quote inside a passage, and no comma after the last item of a list.
