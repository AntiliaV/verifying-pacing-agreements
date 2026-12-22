#!/usr/bin/env python3
"""Check the pacing explorer's data files against their sources.

Run from anywhere:

    python3 tools/validate_data.py

Standard library only. It reads files and changes none.

Sources it compares against (kept in a private drafting folder, not in this repository):
  - Website text.md                       all wording shown on the site, with its links
  - Scoring/Rounds/<round>/Scores for the site.json   every score, with its justification, its
                                          confidence and its failure scenario; the round is the one
                                          named in data/interventions.js ("scoring"), and its
                                          scales.json gives the five levels of each criterion
  - Background mapping of ... .md (x5)    stances and the sources list

Local settings. The validator reads tools/local_settings.json, which is git-ignored
because it describes the private drafting folder. Its format:

    {
      "drafting_folder": "/absolute/path/to/the/drafting/folder",
      "leave_out_of_justifications": ["a marker the mappings use but the site omits"],
      "leave_out_of_sources": ["the start of a source entry the site omits"],
      "must_not_appear": ["wording that must appear nowhere in the data files"]
    }

The three lists may be empty.

What it checks
  (a) Site text. Every piece of wording in data/interventions.js, data/method.js and
      data/glossary.js that comes from "Website text.md" is identical to it. That covers
      the introduction above the tool boxes (section 5), the package section (section 7:
      its paragraphs, the line before the list of supporting measures, that list and the
      closing paragraph), the executive summary (section 2: its paragraphs and the three
      questions), both tables of section 4 (what each proposal says; how much each relies on
      each tool), the "Where the proposals sit" paragraph, the rules section (section 5: its
      paragraphs and the rules table),
      the one-line reason for each dependency (dependsOnWhy: the second
      sentence of the matching bullet in section 7's "Supporting measures" list) and every
      glossary definition. Exempt:
      only the interface labels set in the build brief (section titles on tool pages, meter
      labels, Low/Medium/High and Light/Moderate/Heavy, stance names,
      "Learn more →", "← All tools", "Sources", "Glossary"). Links are part of the text:
      "[text](url)" in Website text.md must appear unchanged in the data.
  (b) Every score, justification, confidence and failure scenario equals the one in the
      scoring round's "Scores for the site.json", and the key under "How we score" gives each
      criterion's five levels word for word as that round's scales.json has them. Every
      stance equals the one in the tool's mapping ("Step 1" table).
  (c) Every tool's sources list equals the mapping's "# Sources" list, links included,
      except the entries listed in "leave_out_of_sources".
  Proposals. Each proposal is one record in data/interventions.js ("proposalRecords") and one
  block under "Proposal records" in Website text.md; the two must be identical. The tables
  about proposals (filters, what each proposal names, the ranked mechanisms, which proposals
  impose each pacing rule) are stored nowhere: the site builds them from the records, and so
  does this script before it runs the checks above.
  Also: every dependsOn id exists, no tool depends on itself or in a circle, every
  field the pages need is present (including each tool's "routes" and the rules table,
  which the package builder reads), the optional "article" link of a tool is an http(s)
  address, and nothing listed in "must_not_appear" appears in the data files.

Exit code 0: no errors (warnings do not change it). Exit code 1: at least one error.
"""

import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SITE = HERE.parent
SETTINGS_FILE = HERE / "local_settings.json"
# Filled in by load_settings() from tools/local_settings.json.
DOCS = None
WEBSITE_TEXT = None

# Tool id -> the mapping that supplies its scores. (To add a tool, add a line here.)
MAPPINGS = {
    "ledger": "Background mapping of chip production ledgers.md",
    "inspections": "Background mapping of physical chip inspections.md",
    "evaluations": "Background mapping of independent capability evaluations.md",
    "bandwidth": "Background mapping of interconnect bandwidth caps.md",
    "metering": "Background mapping of cloud workload metering.md",
}

CRITERIA = ["targeting", "verifiability", "robustness", "burden", "invasiveness"]
CONFIDENCE = ["high", "medium", "low"]
ACTORS = ["labs", "chipCloudFirms", "leadingState", "trailingState"]
ACTOR_WEBSITE = {"labs": "AI labs", "chipCloudFirms": "Chip and cloud firms",
                 "leadingState": "A leading state", "trailingState": "A trailing state"}
ACTOR_MAPPING = {"labs": "Labs", "chipCloudFirms": "Chip and cloud firms",
                 "leadingState": "Leading state", "trailingState": "Trailing state"}
STANCES = ["cooperate", "circumvent", "undermine"]
# Words in a "Supporting measures" bullet's bold lead-in that identify each tool, e.g.
# "**Physical chip inspection is linked to the chip ledger.**" -> inspections depends on ledger.
TOOL_KEYWORDS = {"ledger": ["ledger"], "inspections": ["inspection"], "evaluations": ["evaluation"],
                 "bandwidth": ["interconnect", "bandwidth"], "metering": ["metering"]}
# Top-level fields of data/interventions.js (anything else is left over from an older version).
DATA_KEYS = ["siteTitle", "introduction", "methodology", "summary", "proposals", "proposalRecords", "bibliography", "ranking", "rules", "builder", "strategy", "mechanisms", "requirements", "asks", "objectives", "interventions", "scoring"]
# Section titles in data/method.js.
TITLE_KEYS = ["summary", "methodology", "proposals", "tools", "builder", "appendix", "howWeScore", "glossary"]
# The four routes to more capable AI (Agenda section 3.2), as the "routes" field of each tool names them,
# and the values it may hold.
ROUTES = ["compute", "algorithms", "postTraining", "elicitation"]
ROUTE_VALUES = ["yes", "partly", "no"]
# The rules table (section 5): rule, what it means, tools to directly verify, complementary tools.
RULES_HEADER = ["Rule", "What it means", "Proposals that impose it as a main limit"]
# The second table: the pacing rules a proposal contains without being built around them.
RULES_ALSO_TITLE = "Pacing rules a proposal also contains"
RULES_ALSO_HEADER = ["Rule", "Proposals that also contain it"]
# The proposals table (section 4): each cell item is "rule → verification named" or "rule → ?"
# (nothing named), and an item ending in ":" is a group label ("Part 1:").
SAYS_HEADER = ["Proposal", "Rules it would impose → verification it names"]
# The h3 titles inside section 3.
CONSIDERED_TITLE = "Explore proposals"
STRATEGIC_TITLE = "Strategic differences between proposals"
INVASIVENESS_TITLE = "Invasiveness differences between proposals"
# The h3 titles inside section 4.
SAYS_TITLE = "Implicit gaps in pacing proposals"
DECOMPOSE_TITLE = "Decomposing pacing proposals into pacing rules"
# One block per proposal in Website text.md, one record per proposal in the data.
RECORDS_TITLE = "Proposal records"
RECORD_FIELDS_HEADER = ["Field", "Value"]
RECORD_SAYS_HEADER = ["Pacing rule it would impose", "Verification it names"]
RECORD_MAIN, RECORD_ALSO = "Main limits", "Also contains"
RECORD_CHART = {"slow": "Chart: how far it would slow the frontier (1 to 3)", "scope": "Chart: who it would bind (1 to 3)"}
RANKING_VALUES = ["Core", "Partial", "Option", "\u2014"]
STRATEGIC_HEADER = ["Proposal", "What continues while society buys time", "Trust in safety evidence", "How to handle software progress",
                    "Keep or remove the physical capacity to accelerate"]
RULES_TITLE = "The rules"
RELIES_TITLE = "Verification mechanisms most core to the proposals"
EXPLORE_TOOLS_TITLE = "Explore verification mechanisms"
STRATEGY_TITLE = "Strategic considerations"
BUILDER_TEXT_TITLE = "Package builder: how it works, and supporting measures"
# The filters of "Explore proposals": one value per proposal and per filter, from a fixed list.
FILTERS_TITLE = "Filters for proposals"
FILTERS_HEADER = ["Proposal", "How it handles physical compute", "How it handles software progress", "Who it binds"]
FILTER_OPTIONS = [["Kept unconditionally", "Kept with restrictions", "Removed"], ["Not targeted directly", "Restricted"],
                  ["One company's commitment", "National law", "Agreement between states"]]
LIFECYCLE = ["Inputs and infrastructure", "Capability development", "Use and distribution"]
# What must be established to verify each rule (section 6): one table per rule.
OBJECTIVES_TITLE = "What must be established to verify each rule"
# What each tool requires (section 6): the facts the explorer can set as conditions.
REQUIREMENTS_TITLE = "What each mechanism requires"
ASKS_TITLE = "What each mechanism asks of each party"
ASKS_HEADER = ["Mechanism", "Governments", "AI developers", "Infrastructure providers", "Parties to the agreement"]
REQUIREMENTS_HEADER = ["Mechanism", "Available", "Works under one state's law alone", "Needs the cooperation of the state being verified", "Acts on", "Basis"]
REQUIREMENT_VALUES = [["Now", "In 1–3 years", "In 3+ years"], ["Yes", "Partly", "No"], ["Yes", "Partly", "No"]]
OBJECTIVES_HEADER = ["Objective", "Kind", "Established by", "Supported by", "What stays open"]
OBJECTIVE_KINDS = ["Inventory", "Declared activity", "Compliance", "Completeness at declared sites", "Completeness elsewhere"]
# Wording the site must not show, and what to leave out of the mappings when comparing
# (both read from tools/local_settings.json).
FORBIDDEN = []
LEAVE_OUT_OF_JUSTIFICATIONS = []
LEAVE_OUT_OF_SOURCES = []


def load_settings():
    """Read tools/local_settings.json. Return an error message, or None if all is well."""
    global DOCS, WEBSITE_TEXT, FORBIDDEN, LEAVE_OUT_OF_JUSTIFICATIONS, LEAVE_OUT_OF_SOURCES
    if not SETTINGS_FILE.exists():
        return "local settings not found: %s (see the top of this file for its format)" % SETTINGS_FILE
    try:
        settings = json.loads(SETTINGS_FILE.read_text(encoding="utf-8"))
        DOCS = Path(settings["drafting_folder"]).expanduser()
        FORBIDDEN = list(settings.get("must_not_appear", []))
        LEAVE_OUT_OF_JUSTIFICATIONS = list(settings.get("leave_out_of_justifications", []))
        LEAVE_OUT_OF_SOURCES = list(settings.get("leave_out_of_sources", []))
    except (ValueError, KeyError, TypeError) as exc:
        return "could not read %s: %r" % (SETTINGS_FILE.name, exc)
    WEBSITE_TEXT = DOCS / "Website text.md"
    return None


def leave_out_markers(text):
    """Remove each marker in LEAVE_OUT_OF_JUSTIFICATIONS, with the spaces before it."""
    for marker in LEAVE_OUT_OF_JUSTIFICATIONS:
        text = re.sub(r"\s*" + re.escape(marker), "", text)
    return text

LEAD_INTRO = "**Introduction.** "
LEAD_WHY = "**Expected behaviours (why).** "
LEAD_IDEAL = "**Under ideal conditions, how does this contribute to pacing?** "
LEAD_FAIL = "**Failure scenarios.** "
LEAD_BURDEN = "**Regulatory burden.** "

errors = []
warnings = []


def error(msg):
    errors.append(msg)
    print("  ERROR    " + msg)


def warn(msg):
    warnings.append(msg)
    print("  WARNING  " + msg)


def ok(msg):
    print("  ok       " + msg)


# ------------------------------------------------------------------ reading the data files

def strip_line_comments(text):
    """Remove // comments, leaving anything inside double-quoted strings alone."""
    out = []
    i = 0
    in_string = False
    while i < len(text):
        ch = text[i]
        if in_string:
            out.append(ch)
            if ch == "\\" and i + 1 < len(text):
                out.append(text[i + 1])
                i += 2
                continue
            if ch == '"':
                in_string = False
        elif ch == '"':
            in_string = True
            out.append(ch)
        elif ch == "/" and text[i + 1:i + 2] == "/":
            while i < len(text) and text[i] != "\n":
                i += 1
            continue
        else:
            out.append(ch)
        i += 1
    return "".join(out)


def load_js_json(path, variable):
    """Read `window.<variable> = <JSON>;` from a data file (JSON with // comments allowed)."""
    body = strip_line_comments(path.read_text(encoding="utf-8"))
    marker = "window." + variable
    start = body.find(marker)
    if start == -1:
        raise ValueError("could not find 'window.%s =' in %s" % (variable, path.name))
    eq = body.find("=", start)
    first = min(i for i in (body.find("{", eq), body.find("[", eq)) if i != -1)
    value, _ = json.JSONDecoder().raw_decode(body[first:])
    return value


# ------------------------------------------------------------------ reading Website text.md

def unescape(s):
    """Markdown writes a dollar sign as \\$ ; the site shows $."""
    return re.sub(r"\\(.)", r"\1", s)


def squash(s):
    return re.sub(r"\s+", " ", s).strip()


def md_blocks(lines):
    """Group lines into blocks: ("p", text), ("table", [rows]), ("li", text) or ("oli", text)."""
    blocks = []
    para = []
    table = []

    def flush():
        nonlocal para, table
        if para:
            blocks.append(("p", unescape(squash(" ".join(para)))))
            para = []
        if table:
            rows = []
            for line in table:
                cells = [unescape(squash(c)) for c in line.strip().strip("|").split("|")]
                if all(re.fullmatch(r":?-{2,}:?", c.replace(" ", "")) for c in cells):
                    continue
                rows.append(cells)
            blocks.append(("table", rows))
            table = []

    for line in lines:
        s = line.strip()
        if not s:
            flush()
        elif s.startswith("|"):
            if para:
                flush()
            table.append(s)
        elif s.startswith("- ") and not para:
            flush()
            blocks.append(("li", unescape(squash(s[2:]))))
        elif re.match(r"\d+\.\s", s) and not para:
            flush()
            blocks.append(("oli", unescape(squash(re.sub(r"^\d+\.\s+", "", s)))))
        else:
            if table:
                flush()
            para.append(s)
    flush()
    return blocks


def parse_website(path):
    text = path.read_text(encoding="utf-8")
    sections = []     # (h2, h3, [lines])
    h2 = h3 = None
    current = []
    for line in text.splitlines():
        if line.startswith("## "):
            sections.append((h2, h3, current))
            h2, h3, current = line[3:].strip(), None, []
        elif line.startswith("### "):
            sections.append((h2, h3, current))
            h3, current = line[4:].strip(), []
        elif line.startswith("# "):
            continue
        else:
            current.append(line)
    sections.append((h2, h3, current))

    web = {"headings": [], "tools": {}}
    for h2, h3, lines in sections:
        if h2 is None:
            continue
        blocks = md_blocks(lines)
        paras = [b[1] for b in blocks if b[0] == "p"]
        if h2 not in web["headings"]:
            web["headings"].append(h2)
        if h2 == "Site title":
            web["site_title"] = paras[0]
        elif h2 == "1. Introduction":
            web["introduction"] = paras
        elif h2 == "2. Methodology" and h3 is None:
            web["methodology"] = {"opening": "\n\n".join(paras), "parts": []}
        elif h2 == "2. Methodology":
            web["methodology"]["parts"].append({"title": h3, "text": "\n\n".join(("- " + b[1]) if b[0] == "li" else b[1] for b in blocks if b[0] in ("p", "li"))})
        elif h2 == "Executive summary":
            web["summary"] = {"paragraphs": paras, "doors": [b[1] for b in blocks if b[0] == "li"]}
        elif h2.startswith("3.") and h3 is None:
            web["proposals_opening"] = "\n\n".join(paras)
        elif h2.startswith("4.") and h3 is None:
            web["mechanisms_opening"] = "\n\n".join(paras)
        elif h2.startswith("5.") and h3 is None:
            web["builder_opening"] = "\n\n".join(("- " + b[1]) if b[0] == "li" else b[1] for b in blocks if b[0] in ("p", "li"))
        elif h3 == CONSIDERED_TITLE:
            web["proposals"] = parse_proposals(blocks)
        elif h3 == FILTERS_TITLE:
            web["filters"] = [b[1] for b in blocks if b[0] == "table"][0]
        elif h3 == STRATEGIC_TITLE:
            web["strategic"] = {"intro": paras[0]}
        elif h3 == INVASIVENESS_TITLE:
            web["map"] = paras
        elif h3 == SAYS_TITLE:
            # A paragraph before Table 1 and one after it; "[Table 1: ...]" marks where the table goes.
            text = [p for p in paras if not p.startswith("[Table")]
            web.setdefault("ranking", {}).update({"summary_intro": text[0], "summary_closing": text[1]})
        elif h3 == DECOMPOSE_TITLE:
            web["decompose"] = [p for p in paras if not p.startswith("[Table")][0]
        elif h2 == RECORDS_TITLE and h3:
            web.setdefault("records", []).append(parse_record(h3, blocks))
        elif h3 == RULES_TITLE:
            web["rules"] = {"intro": paras[0], "table": [b[1] for b in blocks if b[0] == "table"][0], "closing": paras[1]}
        elif h3 == RULES_ALSO_TITLE:
            web["rules_also"] = [b[1] for b in blocks if b[0] == "table"][0]
        elif h3 == RELIES_TITLE:
            web.setdefault("ranking", {}).update({"intro": "\n\n".join(paras[:-1]) if len(paras) > 1 else None, "legend": paras[-1]})
        elif h3 == STRATEGY_TITLE:
            web["strategy"] = paras
        elif h3 == EXPLORE_TOOLS_TITLE:
            web["tools_intro"] = [p for p in paras if not p.startswith("**")]
            web["tool_descriptions"] = paras
        elif h2.startswith("5.") and h3 == REQUIREMENTS_TITLE:
            web["requirements"] = {"intro": paras, "table": [b[1] for b in blocks if b[0] == "table"][0]}
        elif h2.startswith("5.") and h3 == ASKS_TITLE:
            web["asks"] = [b[1] for b in blocks if b[0] == "table"][0]
        elif h2.startswith("5.") and h3 == OBJECTIVES_TITLE:
            web["objectives"] = parse_objectives(blocks)
        elif h3 == BUILDER_TEXT_TITLE:
            web["builder"] = parse_builder(blocks)
        elif h2 == "Mechanism pages" and h3:
            web["tools"][h3] = parse_tool(blocks)
        elif h2.startswith("6.") and h3 == "How we score":
            web["how_we_score"] = {"blocks": blocks}
        elif h2.startswith("6.") and h3 == "Sources":
            web["bibliography"] = [b[1] for b in blocks if b[0] == "li"]
        elif h2.startswith("6.") and h3 == "Glossary":
            terms = []
            for kind, value in blocks:
                m = re.fullmatch(r"\*\*(.+?):\*\* (.+)", value) if kind == "li" else None
                if m:
                    terms.append((m.group(1), m.group(2)))
            web["glossary"] = terms
    return web


def parse_record(name, blocks):
    """One proposal's block: its description, then a table of fields, then a table pairing
    what it requires with the verification it names."""
    first_table = next(i for i, b in enumerate(blocks) if b[0] == "table")
    tables = [b[1] for b in blocks if b[0] == "table"]
    if len(tables) != 2 or tables[0][0] != RECORD_FIELDS_HEADER or tables[1][0] != RECORD_SAYS_HEADER:
        error("Website text.md, proposal %r: expected a 'Field | Value' table and a '%s' table" % (name, " | ".join(RECORD_SAYS_HEADER)))
    return {"name": name, "description": rich_blocks(blocks[:first_table]),
            "fields": [(r[0], r[1]) for r in tables[0][1:]],
            "says": [[r[0], r[1]] if len(r) > 1 and r[1] else [r[0]] for r in tables[1][1:]]}


def slug(name):
    return re.sub(r"^-+|-+$", "", re.sub(r"[^a-z0-9]+", "-", name.lower()))


def records_from_website(web, data):
    """The proposal blocks of Website text.md, in the form the data file stores them."""
    rule_id = {it["name"]: it["id"] for it in data.get("rules", {}).get("items", [])}
    tool_id = {iv["name"]: iv["id"] for iv in data.get("interventions", [])}
    out = []
    for rec in web.get("records", []):
        n, fields = rec["name"], dict(rec["fields"])
        labels = [f[0] for f in rec["fields"]]
        # The four strategic fields and the two chart positions are optional (neither is shown on the site).
        has_strategic = STRATEGIC_HEADER[1] in fields
        has_chart = RECORD_CHART["slow"] in fields
        wanted = FILTERS_HEADER[1:] + [RECORD_MAIN, RECORD_ALSO] + list(tool_id) + (STRATEGIC_HEADER[1:] if has_strategic else []) + ([RECORD_CHART["slow"], RECORD_CHART["scope"]] if has_chart else [])
        if labels != wanted:
            error("Website text.md, proposal %r: the fields must be, in order, %s" % (n, wanted))
            continue
        m = re.match(r"\[\*\*([^*]+)\*\*\]", rec["description"][0]["text"]) if rec["description"] else None
        if not m or m.group(1) != n:
            error("Website text.md, proposal %r: the description must start with its linked name, [**%s**](address)" % (n, n))

        def rules(label):
            names = [] if fields[label] == "\u2014" else fields[label].split("; ")
            for name in names:
                if name not in rule_id:
                    error("Website text.md, proposal %r, %s: %r is not one of the pacing rules" % (n, label, name))
            return [rule_id[name] for name in names if name in rule_id]

        record = {"id": slug(n), "name": n, "description": rec["description"], "filters": [fields[h] for h in FILTERS_HEADER[1:]],
                  "rules": {"main": rules(RECORD_MAIN), "also": rules(RECORD_ALSO)}, "says": rec["says"],
                  "mechanisms": {tool_id[name]: fields[name] for name in tool_id}}
        if has_strategic:
            record["strategic"] = [fields[h] for h in STRATEGIC_HEADER[1:]]
        if has_chart:
            record["chart"] = {key: int(fields[label]) if fields[label] in ("1", "2", "3") else fields[label] for key, label in RECORD_CHART.items()}
        out.append(record)
    return out


def tables_from_records(records, data):
    """The tables the site builds from the proposal records (js/builder.js, expandProposals)."""
    names = [r["name"] for r in records]

    def holders(rule, key):
        found = [r["name"] for r in records if rule in r["rules"][key]]
        return "; ".join(found) if found else "\u2014"

    items = data.get("rules", {}).get("items", [])
    return {
        "items": [r["description"] for r in records],
        "filters": [[r["name"]] + r["filters"] for r in records],
        "strategic": [[r["name"]] + r["strategic"] for r in records if r.get("strategic")],
        "points": [{"name": r["name"], "slow": r["chart"]["slow"], "scope": r["chart"]["scope"]} for r in records if r.get("chart")],
        "says": [[r["name"], "; ".join(" \u2192 ".join(pair) for pair in r["says"])] for r in records],
        "ranking_header": names,
        "ranking": [[iv["name"]] + [r["mechanisms"].get(iv["id"], "\u2014") for r in records] for iv in data.get("interventions", [])],
        "rules": [[it["name"], it["text"], holders(it["id"], "main")] for it in items],
        "also": [[it["name"], holders(it["id"], "also")] for it in items],
    }


def apply_records(data, web):
    """Check the proposal records, compare them with Website text.md, then build the tables
    from them on both sides, so that the checks below read the same tables as the site."""
    records = data.get("proposalRecords")
    if not isinstance(records, list) or not records:
        error("data.proposalRecords must be a non-empty list, one record per proposal")
        return
    rule_ids = [it["id"] for it in data.get("rules", {}).get("items", [])]
    tool_ids = [iv["id"] for iv in data.get("interventions", [])]
    seen = set()
    for r in records:
        n = r.get("name")
        for key, kind in (("id", str), ("name", str), ("description", list), ("filters", list), ("rules", dict), ("says", list), ("mechanisms", dict), ("strategic", list), ("chart", dict)):
            if key in ("strategic", "chart") and key not in r:
                continue
            if not isinstance(r.get(key), kind) or not r.get(key):
                error("data.proposalRecords (%r): '%s' is missing or of the wrong kind" % (n, key))
                return
        if r["id"] != slug(n) or r["id"] in seen:
            error("data.proposalRecords (%r): the id must be made from the name (%r) and used once" % (n, slug(n)))
        seen.add(r["id"])
        for key in ("main", "also"):
            for rule in r["rules"].get(key, []):
                if rule not in rule_ids:
                    error("data.proposalRecords (%r): %r is not the id of a pacing rule" % (n, rule))
        if set(r["rules"].get("main", [])) & set(r["rules"].get("also", [])):
            error("data.proposalRecords (%r): a pacing rule is listed both as a main limit and as also contained" % n)
        if sorted(r["mechanisms"]) != sorted(tool_ids):
            error("data.proposalRecords (%r): 'mechanisms' needs one entry per verification mechanism: %s" % (n, tool_ids))
        for tool, value in r["mechanisms"].items():
            if value not in RANKING_VALUES:
                error("data.proposalRecords (%r): %r for %r should be one of %s" % (n, value, tool, RANKING_VALUES))
        for pair in r["says"]:
            if not isinstance(pair, list) or not 1 <= len(pair) <= 2:
                error("data.proposalRecords (%r): each entry of 'says' is [what it requires, the verification it names] or [a label]" % n)
    if errors:
        return
    wanted = records_from_website(web, data)
    if [r["name"] for r in records] != [r["name"] for r in wanted]:
        error("the proposals of data.proposalRecords %s differ from the blocks of '%s' in Website text.md %s" % ([r["name"] for r in records], RECORDS_TITLE, [r["name"] for r in wanted]))
        return
    for got, want in zip(records, wanted):
        for key in sorted(set(want) | set(got)):
            if got.get(key) != want.get(key):
                error("MISMATCH proposal %r, '%s'\n               site:   %r\n               source: %r" % (got["name"], key, got.get(key), want.get(key)))
    for target, tables, is_data in ((data, tables_from_records(records, data), True), (web, tables_from_records(wanted, data), False)):
        if is_data:
            prop, rk, ru = target["proposals"], target["ranking"], target["rules"]
            for key in ("items", "opening"):
                if key in prop:
                    error("data.proposals.%s is no longer stored: it is built from data.proposalRecords" % key)
            for holder, key in ((prop.get("filters", {}), "rows"), (prop.get("strategic", {}), "rows"), (prop.get("map", {}), "points"), (rk.get("summary", {}), "rows"), (rk, "rows"), (ru, "rows"), (ru.get("also", {}), "rows")):
                if key in holder:
                    error("a table of proposals is stored in the data file (%r); it is built from data.proposalRecords" % key)
            prop["items"] = tables["items"]
            prop["filters"]["rows"] = tables["filters"]
            prop["strategic"]["rows"] = tables["strategic"]
            prop["map"]["points"] = tables["points"]
            rk["summary"]["rows"] = tables["says"]
            rk["header"] = rk["header"][:1] + tables["ranking_header"]
            rk["rows"] = tables["ranking"]
            ru["rows"] = tables["rules"]
            ru["also"]["rows"] = tables["also"]
        else:
            target["proposals"]["items"] = tables["items"]
            target["filters"] = [FILTERS_HEADER] + tables["filters"]
            target["strategic"]["table"] = [STRATEGIC_HEADER] + tables["strategic"]
            target["ranking"]["summary"] = [SAYS_HEADER] + tables["says"]
            target["ranking"]["table"] = [["Mechanism"] + tables["ranking_header"]] + tables["ranking"]
            if target["rules"]["table"][0] != RULES_HEADER[:2] or [r[:2] for r in target["rules"]["table"][1:]] != [r[:2] for r in tables["rules"]]:
                error("Website text.md, '%s': the table must have the columns %s and one row per pacing rule, as in the data" % (RULES_TITLE, RULES_HEADER[:2]))
            target["rules"]["table"] = [RULES_HEADER] + tables["rules"]
            target["rules_also"] = [RULES_ALSO_HEADER] + tables["also"]


def parse_objectives(blocks):
    """Section 6, objectives: the paragraphs, then one "#### Rule name" line and one table per rule."""
    intro, rules, name = [], [], None
    for kind, value in blocks:
        if kind == "p" and value.startswith("#### "):
            name = value[5:].strip()
        elif kind == "p":
            intro.append(value)
        elif kind == "table" and name:
            rules.append({"name": name, "header": value[0], "rows": value[1:]})
            name = None
    return {"intro": intro, "rules": rules}


def tools_in_cell(cell, names):
    """Tool names in a cell of the objectives table: "Name (note); Name". None if an item names no tool."""
    if cell == "\u2014":
        return []
    found = []
    for item in cell.split("; "):
        match = [n for n in names if item == n or (item.startswith(n + " (") and item.endswith(")"))]
        if len(match) != 1:
            return None
        found.append(match[0])
    return found


def parse_builder(blocks):
    """Section 7: paragraphs, the line that introduces the list of supporting measures,
    the list itself (one bullet per dependency), and the paragraphs after it."""
    first_li = next(i for i, (kind, _) in enumerate(blocks) if kind == "li")
    before = [text for kind, text in blocks[:first_li] if kind == "p"]
    items = [text for kind, text in blocks[first_li:] if kind == "li"]
    after = [text for kind, text in blocks[first_li:] if kind == "p"]
    return {"intro": before[:-1], "supportingLead": before[-1], "supporting": items, "closing": after}


def tool_in(phrase):
    """The one tool id whose keywords appear in a phrase, or None."""
    hits = [tid for tid, words in TOOL_KEYWORDS.items() if any(w in phrase.lower() for w in words)]
    return hits[0] if len(hits) == 1 else None


def dependency_reasons(items):
    """{(dependent id, supporting id): reason} from the "Supporting measures" bullets.
    Each bullet reads "**<dependent> is linked to <supporting measure>.** <reason>. <more>";
    the reason is the sentence right after the bold lead-in."""
    out = {}
    for item in items:
        m = re.fullmatch(r"\*\*(.+?) is linked to (.+?)\.\*\* (.+)", item)
        if not m:
            error("Website text.md: cannot read the supporting-measure bullet %r" % item[:70])
            continue
        dependent, supporting = tool_in(m.group(1)), tool_in(m.group(2))
        if not dependent or not supporting:
            error("Website text.md: cannot tell which tools the bullet %r links (see TOOL_KEYWORDS)" % item[:70])
            continue
        reason = re.match(r"(.+?\.)(?=\s|$)", m.group(3)).group(1)
        out[(dependent, supporting)] = reason
    return out


def rich_blocks(blocks):
    """Paragraphs and lists as {"type": "p"|"ul"|"ol", ...}; neighbouring items of one kind join one list."""
    out = []
    for kind, text in blocks:
        if kind == "p":
            out.append({"type": "p", "text": text})
        elif kind in ("li", "oli"):
            t = "ul" if kind == "li" else "ol"
            if out and out[-1]["type"] == t:
                out[-1]["items"].append(text)
            else:
                out.append({"type": t, "items": [text]})
    return out


def parse_proposals(blocks):
    """Section 3: an intro paragraph, then one group of paragraphs and lists per proposal.
    A proposal starts at a paragraph that begins with a linked bold name, "[**Name**](url)"."""
    groups = []
    for kind, text in blocks[1:]:
        if kind == "p" and text.startswith("[**"):
            groups.append([])
        if groups:
            groups[-1].append((kind, text))
    return {"intro": blocks[0][1], "items": [rich_blocks(g) for g in groups]}


def flatten_text(blocks):
    """All the text of rich blocks, for the glossary check."""
    out = []
    for b in blocks:
        out.append(b["text"] if b["type"] == "p" else " ".join(b["items"]))
    return " ".join(out)


def split_why(items):
    """The "Expected behaviours (why)" list: one bullet per actor, "AI labs: reason"."""
    out = {}
    for item in items:
        m = re.match(r"(AI labs|Chip and cloud firms|A leading state|A trailing state): (.+)", item)
        if m:
            out[m.group(1)] = m.group(2).strip()
    return out


def parse_tool(blocks):
    """A tool page: paragraphs and bullet lists under the five bold lead-ins."""
    fields = {}
    current = None
    for kind, text in blocks:
        if kind == "p":
            for key, lead in (("intro", LEAD_INTRO), ("why", LEAD_WHY), ("ideal", LEAD_IDEAL),
                              ("fail", LEAD_FAIL), ("burden", LEAD_BURDEN)):
                if text == lead.strip() or text.startswith(lead):
                    current = key
                    fields[key] = [("p", text[len(lead):].strip())]
                    break
            else:
                if current:
                    fields[current].append(("p", text))
        elif kind == "li" and current:
            fields[current].append(("li", text))

    contribution = []
    for kind, text in fields["ideal"]:
        if kind == "p":
            contribution.append({"text": text})
        else:
            contribution[-1].setdefault("items", []).append(text)

    fail = fields["fail"]
    items, closing = [], []
    for kind, text in fail[1:]:
        if kind == "li":
            m = re.fullmatch(r"\*\*(.+?)\*\* (.+)", text)
            items.append({"lead": m.group(1), "text": m.group(2)} if m else {"lead": "", "text": text})
        else:
            closing.append(text)
    return {
        "introduction": fields["intro"][0][1],
        "why": split_why([t for k, t in fields["why"] if k == "li"]),
        "contribution": contribution,
        "failures": {"intro": fail[0][1], "items": items, "closing": closing},
        "burden": fields["burden"][0][1],
    }


def tool_descriptions(web):
    out = {}
    for p in web.get("tool_descriptions", []):
        m = re.fullmatch(r"\*\*(.+?)\.\*\* (.+)", p)
        if m:
            out[m.group(1)] = m.group(2)
    return out


# ------------------------------------------------------------------ reading a mapping

def parse_mapping(path):
    """Return {header, row, bullets, sources} from a background mapping.
    The markers in LEAVE_OUT_OF_JUSTIFICATIONS are removed from the bullets, and the
    entries starting with anything in LEAVE_OUT_OF_SOURCES from the sources."""
    lines = path.read_text(encoding="utf-8").splitlines()
    start = next(i for i, l in enumerate(lines) if l.strip().startswith("++Step 1"))
    end = next(i for i, l in enumerate(lines) if l.strip().startswith("++Step 2"))
    table = []
    bullets = {}
    for l in lines[start:end]:
        s = l.strip()
        if s.startswith("|"):
            cells = [squash(unescape(c)) for c in s.strip("|").split("|")]
            if not all(re.fullmatch(r":?-{2,}:?", c.replace(" ", "")) for c in cells):
                table.append(cells)
        elif s.startswith("- **"):
            s = re.sub(r"\\$", "", s).rstrip()
            m = re.fullmatch(r"- \*\*(.+?):\*\* (.+)", s)
            if m:
                bullets[m.group(1)] = leave_out_markers(unescape(squash(m.group(2))))
    header, row = None, None
    for cells in table:
        if any("effectiveness" in c.lower() for c in cells):
            header = cells
        elif header and row is None:
            row = cells
    sources = []
    in_sources = False
    for l in lines:
        if l.startswith("# "):
            in_sources = l.strip() == "# Sources"
            continue
        if in_sources and l.strip().startswith("- "):
            item = unescape(squash(re.sub(r"\\$", "", l.strip())[2:]))
            if any(item.startswith(prefix) for prefix in LEAVE_OUT_OF_SOURCES):
                continue
            sources.append(item)
    return {"header": header, "row": row, "bullets": bullets, "sources": sources}


def mapping_stances(cell):
    """{actor: [stance words in the order they appear]} from the Incentive compatibility cell."""
    labels = [ACTOR_MAPPING[a] + ": " for a in ACTORS]
    spots = []
    for a, label in zip(ACTORS, labels):
        i = cell.find(label)
        if i == -1:
            return None
        spots.append((i, a, label))
    spots.sort()
    out = {}
    for n, (i, a, label) in enumerate(spots):
        end = spots[n + 1][0] if n + 1 < len(spots) else len(cell)
        segment = re.sub(r"\([^)]*\)", "", cell[i + len(label):end])
        out[a] = [w.lower() for w in re.findall(r"\b(cooperate|circumvent|undermine)\b", segment, flags=re.IGNORECASE)]
    return out


# ------------------------------------------------------------------ comparison helper

def compare(label, got, want):
    if got == want:
        return True
    g, w = str(got), str(want)
    i = next((k for k in range(min(len(g), len(w))) if g[k] != w[k]), min(len(g), len(w)))
    lo = max(0, i - 25)
    error("MISMATCH %s\n               site:   ...%s\n               source: ...%s" % (label, g[lo:i + 45], w[lo:i + 45]))
    return False


def present(label, value, kind=str):
    if not isinstance(value, kind) or (kind is str and not value.strip()) or (kind in (list, dict) and not value):
        error("%s: missing or empty" % label)
        return False
    return True


# ------------------------------------------------------------------ the checks

def check_structure(data, method, glossary):
    print("\n1. Structure of the data files")
    before = len(errors)
    items = data.get("interventions")
    if not isinstance(items, list) or not items:
        error("'interventions' must be a non-empty list")
        return []
    for key in ("siteTitle",):
        present("data." + key, data.get(key))
    for key in ("introduction",):
        present("data." + key, data.get(key), list)
    for key in data:
        if key not in DATA_KEYS:
            error("data.%s: not used by the site (left over from an older version?)" % key)
    st = data.get("summary")
    if present("data.summary", st, dict):
        present("data.summary.paragraphs", st.get("paragraphs"), list)
        doors = st.get("doors")
        if present("data.summary.doors", doors, list):
            for i, d in enumerate(doors):
                present("data.summary.doors[%d].text" % i, (d or {}).get("text"))
                href = (d or {}).get("href", "")
                if not isinstance(href, str) or not href.startswith("#"):
                    error("data.summary.doors[%d].href: must point into the main page (start with #), found %r" % (i, href))
    sg = data.get("proposals", {}).get("strategic")
    if present("data.proposals.strategic", sg, dict):
        present("data.proposals.strategic.intro", sg.get("intro"))
        present("data.proposals.strategic.header", sg.get("header"), list)
        present("data.proposals.strategic.rows", sg.get("rows"), list)
    mp = data.get("proposals", {}).get("map")
    if present("data.proposals.map", mp, dict):
        present("data.proposals.map.paragraphs", mp.get("paragraphs"), list)
        for key in ("slowAxis", "scopeAxis"):
            if not isinstance(mp.get(key), dict) or not isinstance(mp[key].get("steps"), list) or len(mp[key]["steps"]) != 3:
                error("data.proposals.map.%s: needs a label and exactly three steps" % key)
        pts = mp.get("points")
        if present("data.proposals.map.points", pts, list):
            for pt in pts:
                for key in ("slow", "scope"):
                    v = (pt or {}).get(key)
                    if isinstance(v, bool) or not isinstance(v, int) or not 1 <= v <= 3:
                        error("data.proposals.map.points (%r).%s: must be 1, 2 or 3" % ((pt or {}).get("name"), key))
    sm = data.get("ranking", {}).get("summary")
    if present("data.ranking.summary", sm, dict):
        if sm.get("header") != SAYS_HEADER:
            error("data.ranking.summary.header: must be %s" % SAYS_HEADER)
        rows = sm.get("rows")
        if present("data.ranking.summary.rows", rows, list):
            for r in rows:
                if len(r) != 2:
                    error("data.ranking.summary.rows (%r): expected 2 cells" % r[0]); continue
                for item in r[1].split("; "):
                    if item.endswith(":"):
                        continue
                    if " \u2192 " not in item:
                        error("data.ranking.summary.rows (%r): item %r needs 'rule \u2192 verification' or 'rule \u2192 ?'" % (r[0], item))
    ru = data.get("rules")
    if present("data.rules", ru, dict):
        present("data.rules.intro", ru.get("intro"))
        present("data.rules.closing", ru.get("closing"), list)
        rule_items = ru.get("items")
        if present("data.rules.items", rule_items, list):
            rids = [(r or {}).get("id") for r in rule_items]
            for dup in {i for i in rids if rids.count(i) > 1}:
                error("data.rules.items: id %r is used more than once" % dup)
            for r in rule_items:
                for f in ("id", "name", "text"):
                    present("data.rules.items (%r).%s" % ((r or {}).get("name"), f), (r or {}).get(f))
        if ru.get("header") != RULES_HEADER:
            error("data.rules.header: must be %s" % RULES_HEADER)
        rows = ru.get("rows")
        if present("data.rules.rows", rows, list) and isinstance(rule_items, list):
            if [r[0] for r in rows] != [(r or {}).get("name") for r in rule_items]:
                error("data.rules.rows: the first column must name the rules in the order of data.rules.items")
            if [r[1] for r in rows] != [(r or {}).get("text") for r in rule_items]:
                error("data.rules.rows: the second column must repeat the definitions in data.rules.items")
            for r in rows:
                if len(r) != len(RULES_HEADER):
                    error("data.rules.rows (%r): expected %d cells" % (r[0], len(RULES_HEADER)))
    bd = data.get("builder")
    if present("data.builder", bd, dict):
        for key in ("intro", "supporting", "closing"):
            present("data.builder." + key, bd.get(key), list)
        present("data.builder.supportingLead", bd.get("supportingLead"))
    titles = method.get("sectionTitles", {})
    if sorted(titles) != sorted(TITLE_KEYS):
        error("method.js sectionTitles has %s; expected %s" % (sorted(titles), sorted(TITLE_KEYS)))
    ids = [iv.get("id") for iv in items]
    for dup in {i for i in ids if ids.count(i) > 1}:
        error("id %r is used more than once" % dup)
    criteria_ids = [c.get("id") for c in method.get("criteria", [])]
    if sorted(criteria_ids) != sorted(CRITERIA):
        error("method.js criteria %s do not match %s" % (criteria_ids, CRITERIA))

    for iv in items:
        n = iv.get("id", "?")
        for f in ("id", "name", "description", "introduction", "burden"):
            present("%s.%s" % (n, f), iv.get(f))
        for c in CRITERIA:
            e = iv.get("scores", {}).get(c)
            if not isinstance(e, dict):
                error("%s.scores.%s: missing" % (n, c))
                continue
            s = e.get("score")
            if isinstance(s, bool) or not isinstance(s, int) or not 1 <= s <= 5:
                error("%s.scores.%s.score: must be a whole number from 1 to 5, found %r" % (n, c, s))
            present("%s.scores.%s.justification" % (n, c), e.get("justification"))
            if e.get("confidence") not in CONFIDENCE:
                error("%s.scores.%s.confidence: must be one of %s, found %r" % (n, c, CONFIDENCE, e.get("confidence")))
        for a in ACTORS:
            st = iv.get("stances", {}).get(a)
            if not isinstance(st, list) or not st or any(x not in STANCES for x in st):
                error("%s.stances.%s: must be a non-empty list drawn from %s, found %r" % (n, a, STANCES, st))
            present("%s.why.%s" % (n, a), iv.get("why", {}).get(a))
        present("%s.contribution" % n, iv.get("contribution"), list)
        fl = iv.get("failures", {})
        present("%s.failures.intro" % n, fl.get("intro"))
        present("%s.failures.items" % n, fl.get("items"), list)
        present("%s.sources" % n, iv.get("sources"), list)
        routes = iv.get("routes")
        if not isinstance(routes, dict) or sorted(routes) != sorted(ROUTES):
            error("%s.routes: must name the four routes %s" % (n, ROUTES))
        else:
            for r, v in routes.items():
                if v not in ROUTE_VALUES:
                    error("%s.routes.%s: must be one of %s, found %r" % (n, r, ROUTE_VALUES, v))
        art = iv.get("article")
        if art is not None:
            if not isinstance(art, dict) or not isinstance(art.get("url"), str) or not re.match(r"https?://", art["url"]) or not art.get("label"):
                error("%s.article: when present, needs a label and an http(s) url" % n)
        deps = iv.get("dependsOn")
        if not isinstance(deps, list):
            error("%s.dependsOn: must be a list (it may be empty)" % n)
            continue
        why = iv.get("dependsOnWhy", {})
        for d in deps:
            if d not in ids:
                error("%s.dependsOn: unknown id %r" % (n, d))
            if d == n:
                error("%s.dependsOn: a tool cannot depend on itself" % n)
            present("%s.dependsOnWhy.%s" % (n, d), why.get(d))
        for d in why:
            if d not in deps:
                error("%s.dependsOnWhy: %r is not in dependsOn" % (n, d))

    names = [iv.get("name") for iv in items]
    # What each tool requires: one row per tool, in the order of the tools, with known values.
    rq = data.get("requirements")
    if present("data.requirements", rq, dict):
        present("data.requirements.title", rq.get("title"))
        present("data.requirements.intro", rq.get("intro"), list)
        if rq.get("header") != REQUIREMENTS_HEADER:
            error("data.requirements.header should be %r" % REQUIREMENTS_HEADER)
        if [r[0] for r in rq.get("rows", []) if r] != [iv.get("name") for iv in items]:
            error("data.requirements.rows should have one row per tool, in the order of the tools")
        for r in rq.get("rows", []):
            if len(r) != len(REQUIREMENTS_HEADER):
                error("data.requirements.rows (%r): expected %d cells" % (r[:1], len(REQUIREMENTS_HEADER)))
                continue
            for cell, allowed, column in zip(r[1:4], REQUIREMENT_VALUES, REQUIREMENTS_HEADER[1:4]):
                if cell not in allowed:
                    error("data.requirements.rows (%r): %r should be one of %r, found %r" % (r[0], column, allowed, cell))
            for stage in r[4].split("; "):
                if stage not in LIFECYCLE:
                    error("data.requirements.rows (%r): 'Acts on' should list stages from %r, found %r" % (r[0], LIFECYCLE, stage))

    # What must be established to verify each rule: one table per rule, tools named by name.
    # It is the only place that says which tools bear on a rule; the rules table's last two
    # columns are computed from it on the page.
    ob = data.get("objectives")
    if present("data.objectives", ob, dict):
        present("data.objectives.title", ob.get("title"))
        present("data.objectives.intro", ob.get("intro"), list)
        if ob.get("header") != OBJECTIVES_HEADER:
            error("data.objectives.header should be %r" % OBJECTIVES_HEADER)
        tool_names = [iv.get("name") for iv in items]
        rule_items = (data.get("rules") or {}).get("items", [])
        rule_ids = [r.get("id") for r in rule_items]
        listed_rules = [r.get("rule") for r in ob.get("rules", [])]
        if listed_rules != rule_ids:
            error("data.objectives.rules should list every rule once, in the order of data.rules.items; found %r" % listed_rules)
        implied = {}
        for entry in ob.get("rules", []):
            establishes, supports = [], []
            if not entry.get("rows"):
                error("data.objectives (%r): no rows" % entry.get("rule"))
            for row in entry.get("rows", []):
                if len(row) != len(OBJECTIVES_HEADER):
                    error("data.objectives (%r): a row should have %d cells: %r" % (entry.get("rule"), len(OBJECTIVES_HEADER), row[:1]))
                    continue
                if row[1] not in OBJECTIVE_KINDS:
                    error("data.objectives (%r): unknown kind %r" % (entry.get("rule"), row[1]))
                for col, bucket in ((2, establishes), (3, supports)):
                    found = tools_in_cell(row[col], tool_names)
                    if found is None:
                        error("data.objectives (%r): %r should name tools by their exact names, each with an optional note in brackets, separated by '; '" % (entry.get("rule"), row[col]))
                    else:
                        bucket.extend(found)
            implied[entry.get("rule")] = (
                [n for n in tool_names if n in establishes],
                [n for n in tool_names if n in supports and n not in establishes])

    # No circular dependencies.
    by_id = {iv.get("id"): iv for iv in items}

    def walk(node, trail):
        for d in by_id.get(node, {}).get("dependsOn", []):
            if d in trail:
                error("circular dependency: %s" % " -> ".join(trail + [d]))
                return
            walk(d, trail + [d])
    for i in ids:
        walk(i, [i])

    # Wording the site must not show.
    def strings(x):
        if isinstance(x, str):
            yield x
        elif isinstance(x, dict):
            for v in x.values():
                yield from strings(v)
        elif isinstance(x, list):
            for v in x:
                yield from strings(v)
    for name, obj in (("interventions.js", data), ("method.js", method), ("glossary.js", glossary)):
        for text in strings(obj):
            for word in FORBIDDEN:
                if word in text:
                    error("%s contains %r: %s..." % (name, word, text[:60]))

    if len(errors) == before:
        ok("all fields present and well formed; every dependsOn id exists; no circular dependencies; no forbidden wording")
    return items


def check_site_text(data, method, glossary, web):
    """(a) Wording on the site equals Website text.md."""
    print("\n2. Site text against Website text.md  [check (a)]")
    before = len(errors)
    n_compared = 0

    def eq(label, got, want):
        nonlocal n_compared
        n_compared += 1
        compare(label, got, want)

    eq("site title", data.get("siteTitle"), web["site_title"])
    eq("introduction (paragraphs)", data.get("introduction"), web["introduction"])
    eq("methodology (opening and subsections)", data.get("methodology"), web.get("methodology"))
    for page in ("index.html", "tool.html"):
        html = (SITE / page).read_text(encoding="utf-8")
        m = re.search(r"<title>(.*?)</title>", html, flags=re.S)
        eq("<title> of %s (the site title)" % page, m.group(1).strip() if m else None, web["site_title"])

    st = data.get("summary", {})
    eq("executive summary: paragraphs (section 2)", st.get("paragraphs"), web["summary"]["paragraphs"])
    eq("executive summary: the three questions (section 2)", [d.get("text") for d in st.get("doors", [])], web["summary"]["doors"])

    prop = data.get("proposals", {})
    eq("appendix: the list of sources", data.get("bibliography"), web.get("bibliography"))
    eq("proposals: paragraph of '%s'" % DECOMPOSE_TITLE, (prop.get("decompose") or {}).get("intro"), web.get("decompose"))
    eq("proposals: intro", prop.get("intro"), web["proposals"]["intro"])
    eq("proposals: the five proposals (paragraphs, lists and links)", prop.get("items"), web["proposals"]["items"])
    proposal_names = [re.match(r"\[\*\*([^*]+)\*\*\]", g[0]["text"]).group(1) for g in web["proposals"]["items"]]
    eq("proposals: strategic differences, intro", prop.get("strategic", {}).get("intro"), web["strategic"]["intro"])
    eq("proposals: strategic differences, table header", prop.get("strategic", {}).get("header"), web["strategic"]["table"][0])
    eq("proposals: strategic differences, table rows", prop.get("strategic", {}).get("rows"), web["strategic"]["table"][1:])
    eq("proposals: the strategic table names every proposal that has strategic fields, in order", [r[0] for r in prop.get("strategic", {}).get("rows", [])],
       [r["name"] for r in data.get("proposalRecords", []) if r.get("strategic")])
    eq("proposals: 'Invasiveness differences' paragraphs", prop.get("map", {}).get("paragraphs"), web["map"])
    point_names = [p.get("name") for p in prop.get("map", {}).get("points", [])]
    eq("proposals: the map places every proposal, in order", point_names, proposal_names)

    rk = data.get("ranking", {})
    eq("ranking: paragraph before the table", rk.get("intro"), web["ranking"]["intro"])
    eq("ranking: table header", rk.get("header"), web["ranking"]["table"][0])
    eq("ranking: table rows", rk.get("rows"), web["ranking"]["table"][1:])
    eq("ranking: legend", rk.get("legend"), web["ranking"]["legend"])
    sm = rk.get("summary", {})
    eq("ranking: paragraph before the proposals table", sm.get("intro"), web["ranking"]["summary_intro"])
    eq("ranking: paragraph after the proposals table", sm.get("closing"), web["ranking"]["summary_closing"])
    eq("ranking: proposals table header", sm.get("header"), web["ranking"]["summary"][0])
    eq("ranking: proposals table rows", sm.get("rows"), web["ranking"]["summary"][1:])

    ru, wr = data.get("rules", {}), web["rules"]
    eq("rules: intro (section 5)", ru.get("intro"), wr["intro"])
    eq("rules: table header", ru.get("header"), wr["table"][0])
    eq("rules: table rows", ru.get("rows"), wr["table"][1:])
    eq("rules: closing paragraph", ru.get("closing"), [wr["closing"]])
    wa = web.get("rules_also")
    if wa is None:
        error("Website text.md: no '%s' subsection" % RULES_ALSO_TITLE)
    else:
        al = ru.get("also") or {}
        eq("rules: header of the second table", al.get("header"), wa[0])
        eq("rules: rows of the second table", al.get("rows"), wa[1:])
        if wa[0] != RULES_ALSO_HEADER:
            error("Website text.md: the header of '%s' must be %s" % (RULES_ALSO_TITLE, RULES_ALSO_HEADER))
        if [r[0] for r in wa[1:]] != [r[0] for r in wr["table"][1:]]:
            error("'%s' must list the rules in the order of the rules table" % RULES_ALSO_TITLE)

    me = data.get("mechanisms", {})
    eq("mechanisms: section opening", me.get("opening"), web.get("mechanisms_opening"))
    eq("mechanism explorer: lead paragraph", me.get("exploreIntro"), "\n\n".join(web["tools_intro"]))
    bd, wb = data.get("builder", {}), web["builder"]
    eq("package builder: section opening", bd.get("opening"), web.get("builder_opening"))
    eq("package section: paragraphs before the list", bd.get("intro"), wb["intro"])
    eq("package section: line before the list", bd.get("supportingLead"), wb["supportingLead"])
    eq("package section: supporting measures list", bd.get("supporting"), wb["supporting"])
    eq("package section: closing paragraph(s)", bd.get("closing"), wb["closing"])
    wf = web.get("filters")
    fl = (data.get("proposals") or {}).get("filters", {})
    if not wf:
        error("Website text.md: section 1 has no '%s' table" % FILTERS_TITLE)
    else:
        eq("proposal filters: header", fl.get("header"), wf[0])
        eq("proposal filters: rows", fl.get("rows"), wf[1:])
        if wf[0] != FILTERS_HEADER:
            error("proposal filters: the header should be %r" % FILTERS_HEADER)
        for row in wf[1:]:
            for cell, allowed, column in zip(row[1:], FILTER_OPTIONS, FILTERS_HEADER[1:]):
                if cell not in allowed:
                    error("proposal filters (%r): %r should be one of %r, found %r" % (row[0], column, allowed, cell))
        eq("proposal filters: the options offered", method.get("proposalFilterOptions"), FILTER_OPTIONS)
    rq, wq = data.get("requirements", {}), web.get("requirements")
    if not wq:
        error("Website text.md: section 6 has no '%s' subsection" % REQUIREMENTS_TITLE)
    else:
        eq("requirements: title", rq.get("title"), REQUIREMENTS_TITLE)
        eq("requirements: paragraphs", rq.get("intro"), wq["intro"])
        eq("requirements: table header", rq.get("header"), wq["table"][0])
        eq("requirements: table rows", rq.get("rows"), wq["table"][1:])
    ak, wa = data.get("asks", {}), web.get("asks")
    if not wa:
        error("Website text.md: section 3 has no '%s' subsection" % ASKS_TITLE)
    else:
        eq("asks: title", ak.get("title"), ASKS_TITLE)
        eq("asks: table header", ak.get("header"), wa[0])
        eq("asks: table rows", ak.get("rows"), wa[1:])
        if ak.get("header") != ASKS_HEADER:
            error("data.asks.header should be %r" % ASKS_HEADER)
        if [r[0] for r in ak.get("rows", []) if r] != [iv.get("name") for iv in data.get("interventions", [])]:
            error("data.asks.rows should have one row per mechanism, in the order of the mechanisms")
    ob, wo = data.get("objectives", {}), web.get("objectives")
    if not wo:
        error("Website text.md: section 6 has no '%s' subsection" % OBJECTIVES_TITLE)
    else:
        eq("objectives: title", ob.get("title"), OBJECTIVES_TITLE)
        eq("objectives: paragraphs", ob.get("intro"), wo["intro"])
        name_by_id = {r.get("id"): r.get("name") for r in data.get("rules", {}).get("items", [])}
        eq("objectives: the rules, in order", [name_by_id.get(e.get("rule")) for e in ob.get("rules", [])], [r["name"] for r in wo["rules"]])
        for entry, source in zip(ob.get("rules", []), wo["rules"]):
            eq("objectives (%s): table header" % source["name"], ob.get("header"), source["header"])
            eq("objectives (%s): table rows" % source["name"], entry.get("rows"), source["rows"])

    # Reasons for dependencies: the sentence after each bullet's bold lead-in in section 7.
    expected_reasons = dependency_reasons(wb["supporting"])
    for iv in data["interventions"]:
        for d in iv.get("dependsOn", []):
            if (iv["id"], d) not in expected_reasons:
                error("%s depends on %s, but section 7 of Website text.md has no supporting-measure bullet for it" % (iv["id"], d))
            else:
                eq("%s: reason for needing %s (dependsOnWhy)" % (iv["id"], d),
                   iv.get("dependsOnWhy", {}).get(d), expected_reasons[(iv["id"], d)])
    for (a, b) in expected_reasons:
        if b not in next(iv for iv in data["interventions"] if iv["id"] == a).get("dependsOn", []):
            error("section 7 of Website text.md links %s to %s, but dependsOn does not list it" % (a, b))

    descriptions = tool_descriptions(web)
    names = [iv.get("name") for iv in data["interventions"]]
    eq("tool order on the cards (section 5)", names, list(descriptions.keys()))
    for iv in data["interventions"]:
        n = iv.get("id")
        if iv.get("name") not in web["tools"]:
            error("%s: no tool page named %r in Website text.md" % (n, iv.get("name")))
            continue
        src = web["tools"][iv["name"]]
        eq("%s: short description" % n, iv.get("description"), descriptions.get(iv["name"]))
        eq("%s: introduction" % n, iv.get("introduction"), src["introduction"])
        for a in ACTORS:
            eq("%s: why (%s)" % (n, ACTOR_WEBSITE[a]), iv.get("why", {}).get(a), src["why"].get(ACTOR_WEBSITE[a]))
        eq("%s: contribution to pacing" % n, iv.get("contribution"), src["contribution"])
        eq("%s: failure scenarios" % n, iv.get("failures"), src["failures"])
        eq("%s: regulatory burden" % n, iv.get("burden"), src["burden"])

    # The centrality matrix has one row per tool, in card order; the page ranks them.
    if [row[0] for row in rk.get("rows", [])] != names:
        error("ranking: the rows must name the tools in card order: %s" % names)
    for row in rk.get("rows", []):
        for cell in row[1:]:
            if cell not in ("Core", "Partial", "Option", "\u2014"):
                error("ranking (%r): cell %r is not Core, Partial, Option or \u2014" % (row[0], cell))

    # Section headings: the headings of Website text.md without numbers and bracketed notes.
    wanted = {}
    for h in web["headings"]:
        clean = re.sub(r"^\d+\.\s*", "", h)
        clean = re.sub(r"\s*\([^)]*\)\s*$", "", clean)
        wanted[h] = clean
    titles = method.get("sectionTitles", {})
    expect = {
        "summary": "Executive summary",
        "methodology": next(v for k, v in wanted.items() if k.startswith("2.")),
        "proposals": next(v for k, v in wanted.items() if k.startswith("3.")),
        "tools": next(v for k, v in wanted.items() if k.startswith("4.")),
        "builder": next(v for k, v in wanted.items() if k.startswith("5.")),
        "appendix": next(v for k, v in wanted.items() if k.startswith("6.")),
        "howWeScore": "How we score",
    }
    labels = method.get("labels", {})
    eq("strategic considerations: paragraphs", (data.get("strategy") or {}).get("paragraphs"), web.get("strategy"))
    for key, want in (("exploreProposals", CONSIDERED_TITLE), ("whatEachSays", SAYS_TITLE), ("decompose", DECOMPOSE_TITLE), ("reliesOn", RELIES_TITLE), ("strategicConsiderations", STRATEGY_TITLE), ("exploreMechanisms", EXPLORE_TOOLS_TITLE)):
        eq("subsection title '%s'" % key, labels.get(key), want)
    for key, want in expect.items():
        eq("section title '%s'" % key, titles.get(key), want)

    # The appendix.
    how = method.get("howWeScore", {})
    blocks = web.get("how_we_score", {}).get("blocks", [])
    paras = [b[1] for b in blocks if b[0] == "p"]
    tables = [b[1] for b in blocks if b[0] == "table"]
    if len(paras) != 6 or len(tables) != 1:
        error("Website text.md: 'How we score' should hold six paragraphs and one table; found %d and %d" % (len(paras), len(tables)))
    else:
        eq("how we score: first paragraph", how.get("intro"), paras[0])
        eq("how we score: table header", how.get("table", {}).get("header"), tables[0][0])
        eq("how we score: table rows", how.get("table", {}).get("rows"), tables[0][1:])
        eq("how we score: the two rules", how.get("rules"), paras[1])
        eq("how we score: how a score is produced", how.get("procedure"), paras[2])
        eq("how we score: what has been checked", how.get("checked"), paras[3])
        eq("how we score: expected behaviours", how.get("expected"), paras[4])
        eq("how we score: our classifications", how.get("classifications"), paras[5])
        labels = [c.get("label") for c in method.get("criteria", [])]
        eq("how we score: the 'Shown as' column names the criteria, in order", [r[0] for r in tables[0][1:]], labels)

    # Glossary: the same terms as Website text.md, with word-for-word definitions.
    by_term = {g.get("term"): g for g in glossary}
    source_terms = [t for t, _ in web.get("glossary", [])]
    eq("glossary: the terms (as a sorted list)", sorted(by_term, key=str.lower), sorted(source_terms, key=str.lower))
    for term, definition in web.get("glossary", []):
        if term in by_term:
            eq("glossary: definition of %r" % term, by_term[term].get("definition"), definition)

    if len(errors) == before:
        ok("%d pieces of wording match Website text.md exactly" % n_compared)


def check_glossary(glossary, web):
    print("\n3. Glossary")
    before = len(errors)
    terms = [g.get("term") for g in glossary]
    for t in {t for t in terms if terms.count(t) > 1}:
        error("glossary: the term %r appears twice" % t)
    for g in glossary:
        if not g.get("term") or not g.get("definition") or not g.get("match"):
            error("glossary: every entry needs term, match (a list) and definition: %r" % g.get("term"))
    # Which terms appear in the site's text? A term nobody can see is only a warning.
    corpus = " ".join(
        [web["site_title"]] + web["introduction"] + [web["methodology"]["opening"]] + [x["text"] for x in web["methodology"]["parts"]] + web["summary"]["paragraphs"] + web["summary"]["doors"]
        + [web["proposals"]["intro"]] + [flatten_text(g) for g in web["proposals"]["items"]] + web["map"]
        + [web["strategic"]["intro"]] + [" ".join(r) for r in web["strategic"]["table"]]
        + [x for x in (web["ranking"]["intro"], web["ranking"]["legend"], web["ranking"]["summary_intro"]) if x] + [" ".join(r) for r in web["ranking"]["summary"]]
        + [web["rules"]["intro"], web["rules"]["closing"]] + [" ".join(r) for r in web["rules"]["table"]]
        + web["tool_descriptions"] + web["tools_intro"]
        + web["builder"]["intro"] + [web["builder"]["supportingLead"]] + web["builder"]["supporting"] + web["builder"]["closing"]
        + [b[1] for b in web["how_we_score"]["blocks"] if b[0] == "p"]
        + [" ".join(r) for b in web["how_we_score"]["blocks"] if b[0] == "table" for r in b[1]]
        + [" ".join(str(v) for v in json.dumps(web["tools"], ensure_ascii=False).split())]
    )
    for g in glossary:
        found = any(re.search(r"(^|[^A-Za-z0-9-])" + re.escape(m) + r"(?![A-Za-z0-9-])", corpus, flags=re.IGNORECASE)
                    for m in g.get("match", []))
        if not found:
            warn("glossary: %r is not matched anywhere in the site's text (it will appear only in the Glossary list)" % g.get("term"))
    if len(errors) == before:
        ok("%d terms, all with the definitions of Website text.md" % len(glossary))


def slug(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def check_scores(data, method, docs):
    """(b) every score against the scoring round the data names, and the key against that round's scales."""
    print("\n4. Scores against the scoring round  [check (b)]")
    before = len(errors)
    scoring = data.get("scoring") or {}
    folder = docs / "Scoring" / "Rounds" / str(scoring.get("round"))
    try:
        site = json.loads((folder / "Scores for the site.json").read_text(encoding="utf-8"))
        scales = json.loads((folder / "scales.json").read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        error("could not read the scoring round named in the data (%r): %s" % (scoring.get("round"), exc))
        return
    compare("scoring: the round, its model, its number of runs and how many scores a person has checked",
            scoring, {"round": site["round"], "model": site["model"], "runs": site["runs"], "checkedByAPerson": site["checked_by_a_person"]})
    levels = {c["id"]: c["levels"] for c in scales["criteria"]}
    key = {r[0]: r[1:] for r in method.get("howWeScore", {}).get("table", {}).get("rows", [])}
    for c in method.get("criteria", []):
        compare("how we score: the five levels of '%s' (site vs the round's scales)" % c.get("label"), key.get(c.get("label")), levels.get(slug(c.get("technical", ""))))
    for iv in data["interventions"]:
        n = iv.get("id")
        source = site["mechanisms"].get(n)
        if source is None:
            error("%s: not scored in round %s" % (n, site["round"]))
            continue
        for c in method.get("criteria", []):
            s = source.get(slug(c.get("technical", "")))
            if s is None:
                error("%s.%s: no score in round %s" % (n, c["id"], site["round"]))
                continue
            want = {"score": s["level"], "justification": s["justification"], "confidence": s["confidence"]}
            if "scenario" in s:
                want["scenario"] = s["scenario"]
            compare("%s.%s (site vs round %s)" % (n, c["id"], site["round"]), iv["scores"].get(c["id"]), want)
    if len(errors) == before:
        ok("%d mechanisms: every score, justification, confidence and failure scenario matches round %s (%s, %d runs; %d of %d scores checked by a person)"
           % (len(data["interventions"]), site["round"], site["model"], site["runs"], site["checked_by_a_person"], site["scores"]))


def check_mappings(data, docs):
    """Stances; (c) sources."""
    print("\n5. Stances and sources against the mappings  [checks (b) and (c)]")
    for iv in data["interventions"]:
        n = iv.get("id")
        before = len(errors)
        fname = MAPPINGS.get(n)
        if not fname:
            error("%s: no mapping is listed for this tool in tools/validate_data.py (MAPPINGS)" % n)
            continue
        path = docs / fname
        if not path.exists():
            error("%s: mapping not found: %s" % (n, fname))
            continue
        try:
            m = parse_mapping(path)
        except StopIteration:
            error("%s: no 'Step 1' scores table found in %s" % (n, fname))
            continue
        if not m["header"] or not m["row"]:
            error("%s: could not read the scores table in %s" % (n, fname))
            continue
        header, row = m["header"], m["row"]

        idx = next((i for i, h in enumerate(header) if "incentive" in h.lower()), None)
        stances = mapping_stances(row[idx]) if idx is not None else None
        if stances is None:
            error("%s: could not read the four actors' stances in %s" % (n, fname))
        else:
            for a in ACTORS:
                compare("%s.stances.%s (site vs %s)" % (n, a, fname), iv["stances"][a], stances[a])

        compare("%s: sources list (site vs %s)" % (n, fname), iv["sources"], m["sources"])
        if len(errors) == before:
            ok("%s: stances and %d sources match %s" % (n, len(m["sources"]), fname))


def main():
    problem = load_settings()
    if problem:
        print("\n  ERROR    " + problem)
        print("\nRESULT: FAILED (local settings missing or unreadable)")
        return 1
    print("Site folder:   %s" % SITE)
    print("Sources:       %s" % DOCS)
    try:
        data = load_js_json(SITE / "data" / "interventions.js", "PACING_DATA")
        method = load_js_json(SITE / "data" / "method.js", "PACING_METHOD")
        glossary = load_js_json(SITE / "data" / "glossary.js", "PACING_GLOSSARY")
    except (OSError, ValueError, KeyError) as exc:
        print("\n  ERROR    could not read a data file as JSON: %s" % exc)
        print("\nRESULT: FAILED (a data file could not be read)")
        return 1
    if not DOCS.exists() or not WEBSITE_TEXT.exists():
        print("\n  ERROR    source folder or Website text.md not found: %s" % DOCS)
        print("\nRESULT: FAILED (sources not found)")
        return 1
    try:
        web = parse_website(WEBSITE_TEXT)
    except (KeyError, IndexError, StopIteration) as exc:
        print("\n  ERROR    could not read Website text.md (a section is missing or renamed): %r" % exc)
        print("\nRESULT: FAILED (Website text.md could not be read)")
        return 1

    print("\n0. Proposal records")
    apply_records(data, web)
    if errors:
        print("\n  (The other checks are skipped until the proposal records are fixed.)")
        print("\nRESULT: FAILED with %d error(s) and %d warning(s)." % (len(errors), len(warnings)))
        return 1
    ok("%d proposals, each one record in the data and one block in Website text.md, identical" % len(data["proposalRecords"]))
    check_structure(data, method, glossary)
    if not errors:
        check_site_text(data, method, glossary, web)
        check_glossary(glossary, web)
        check_scores(data, method, DOCS)
        check_mappings(data, DOCS)
    else:
        print("\n  (The other checks are skipped until the structure is fixed.)")

    print()
    if errors:
        print("RESULT: FAILED with %d error(s) and %d warning(s)." % (len(errors), len(warnings)))
        return 1
    print("RESULT: PASSED with %d warning(s)." % len(warnings))
    return 0


if __name__ == "__main__":
    sys.exit(main())
