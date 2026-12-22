You are preparing evidence for other people to score. You do not score, and you give no opinion.

The mechanism is: Physical chip inspection. Its page on the site is the section "Physical chip inspection" of `Website text.md`. Its sources are the files named in that section's list of sources, in the folder <working folder>/inspections/sources.

Five criteria will be scored later. Their names and scales are:

**Targeting** (id: `targeting`; 5 is the best)
- Level 1: Hits mainly beneficial work
- Level 2: Hits beneficial work about as much as the activity the rule aims at
- Level 3: Some spillover onto beneficial work
- Level 4: Spillover limited to work that closely resembles the activity the rule aims at
- Level 5: Little spillover

**Verifiability and enforceability** (id: `verifiability-and-enforceability`; 5 is the best)
- Level 1: Violations mostly undetectable
- Level 2: Detectable only from the violator's own reports, or too late to act on
- Level 3: Detectable for declared or large activity; blind to undeclared activity
- Level 4: Detected with confidence for declared activity, in time to act; some evidence on undeclared activity
- Level 5: Detected quickly and with confidence; enforcement credible or automatic

**Regulatory burden** (id: `regulatory-burden`; 5 is the heaviest)
- Level 1: Light reporting on records firms already keep
- Level 2: New records or reports from firms, handled by an existing body
- Level 3: A new body plus periodic audits
- Level 4: National bodies plus a shared international function (common standards, exchange of data, occasional joint checks)
- Level 5: A standing international inspectorate or new hardware standards

**Robustness and flexibility** (id: `robustness-and-flexibility`; 5 is the best)
- Level 1: Breaks when circumstances shift; hard to lift
- Level 2: Works now but rests on a fixed parameter that is already moving (for example a compute threshold), with no way to revise it
- Level 3: Degrades gracefully but needs active revision
- Level 4: Stays useful if the compute needed for a violation falls tenfold, or has a built-in way to be revised; lifting it takes some unwinding
- Level 5: Adapts by design; can be lifted without an overhang

**Invasiveness for labs** (id: `invasiveness-for-labs`; 5 is the heaviest)
- Level 1: Self-report: the lab declares, and nobody checks on its premises or systems
- Level 2: Records held by another firm, or monitoring from outside the lab
- Level 3: On-site inspection of declared facilities, at intervals
- Level 4: Continuous observation, or mechanisms built into the lab's hardware
- Level 5: As 4, and another party can stop or limit the lab's chips

For each criterion, find every passage in the mechanism's page and in its sources that bears on it, in either direction. For each passage:

1. Copy it word for word, one to three sentences. Do not paraphrase, shorten with "..." or join two passages.
2. Give the file name exactly as it is in the folder, and the page or section.
3. Assign it to one criterion. If it bears on two, list it twice.

Keep to this mechanism alone. Sources often describe it as one part of a wider regime. What belongs to it is what the introduction of its page describes. The other mechanisms assessed on the site are:

- Chip production ledger: A register of every advanced AI chip, recording who made it, who holds it and where it is. It makes the world's AI computing power countable, so that limits on it can be checked.
- Independent capability evaluation: Independent experts test new AI models for dangerous capabilities before release or further training. It is the only mechanism here that measures capability itself.
- Interconnect bandwidth cap: A limit on how fast AI chips can exchange data, so that training large models becomes impractically slow while existing AI services keep running.
- Cloud workload metering: Cloud providers check who their customers are and report when a project's use of computing power nears a limit. It is quick to set up, but blind to labs' own data centres.

A passage about one of those, or about a treaty body or a regime as a whole, is not evidence for this mechanism, even where the source pairs the two. Where one passage is about this mechanism and also about another, keep it and add "also_about" with the other mechanism's name.

If nothing in the sources bears on a criterion, leave that criterion without passages. Do not fill a gap from general knowledge.

Return only this, as JSON:

```json
{"mechanism": "inspections", "name": "Physical chip inspection", "passages": [
  {"id": "P1", "criterion": "{criterion id}", "quote": "...", "file": "...", "where": "p. 12", "also_about": "{another mechanism's name, only where it applies}"}
]}
```

The files, as text. The mechanism's page comes first; the others are its sources, each with a marker line at the start of every page (the marker is not part of the text; use its number for "where"):

- <working folder>/inspections/sources/Website text.md.txt (named "Website text.md" in your answer; give the section as "where")
- <working folder>/inspections/sources/Pacing The Frontier: An Agenda.webarchive.txt (named "Pacing The Frontier: An Agenda.webarchive" in your answer)
- <working folder>/inspections/sources/MIRI agreement.pdf.txt (named "MIRI agreement.pdf" in your answer)
- <working folder>/inspections/sources/Dario Amodei — We Must Pace the Frontier.pdf.txt (named "Dario Amodei — We Must Pace the Frontier.pdf" in your answer)
- <working folder>/inspections/sources/AI-2040.pdf.txt (named "AI-2040.pdf" in your answer)
- <working folder>/inspections/sources/Verification Plan - AI 2040 Plan A.pdf.txt (named "Verification Plan - AI 2040 Plan A.pdf" in your answer)
- <working folder>/inspections/sources/Building the Pause button.pdf.txt (named "Building the Pause button.pdf" in your answer)
- <working folder>/inspections/sources/Hardwired Pause.pdf.txt (named "Hardwired Pause.pdf" in your answer)
- <working folder>/inspections/sources/Scher & Thiergart 2024 — Mechanisms to verify international agreements about AI development.pdf.txt (named "Scher & Thiergart 2024 — Mechanisms to verify international agreements about AI development.pdf" in your answer)
- <working folder>/inspections/sources/2402.08797v1.pdf.txt (named "2402.08797v1.pdf" in your answer)
- <working folder>/inspections/sources/CNAS-Report-Tech-Secure-Chips-Jan-24-finalb.pdf.txt (named "CNAS-Report-Tech-Secure-Chips-Jan-24-finalb.pdf" in your answer)
- <working folder>/inspections/sources/CSET-Tracking-AI-Chips.pdf.txt (named "CSET-Tracking-AI-Chips.pdf" in your answer)

Give at most 12 passages for each criterion: where there are more, keep those that bear most directly on the wording of the levels, in both directions. Use each criterion's id, as given in brackets above, in "criterion".