#!/usr/bin/env python3
"""Reading a pacing proposal for the site: the mechanical steps around the model's runs.

The model's prompt is in "Prompts.md". This script does what needs no judgement:

  python3 proposals.py new-run "MIRI agreement" TEXTDIR "MIRI agreement.pdf"
        make Runs/<today> — MIRI agreement (prompt version N)/ with the prompt as given, and write the source
        files as text with page markers into TEXTDIR (any folder outside the project)
  python3 proposals.py check-quotes RUN.json
        confirm every passage of one run is in its source file, word for word
  python3 proposals.py combine "Runs/<today> — MIRI agreement (prompt version N)"
        check every run's passages, put the runs side by side, and, for a proposal already on
        the site, set them against what the site says; writes combined.json and
        "Combined (to check).md" for the one human check

  python3 proposals.py new-block "Runs/<today> — MIRI agreement (prompt version N)" TEXTDIR
        after the three reading runs: fill "Block prompt.md" for one more run, which drafts the
        description, the pairs of Table 1 and how central each verification mechanism is; save
        its answer as block.json in the run's folder
  python3 proposals.py record "Runs/<today> — MIRI agreement (prompt version N)"
        print the proposal's block for "Website text.md" as far as the runs settle it, with
        notes on what to check

It classifies nothing and changes nothing on the site. Needs Python 3 and pdftotext.
"""
import datetime, json, re, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
INPUTS = HERE.parent.parent / "0. Inputs"
WEBSITE_TEXT = HERE.parent / "Website text.md"
MODEL = "claude-opus-5-6"
RUNS = 3
MARKER = "===== page %d of %s ====="
CLASSES = [("physical_compute", "How it handles physical compute"),
           ("software_progress", "How it handles software progress"),
           ("who_it_binds", "Who it binds")]


def table_after(text, header_start):
    """The rows of the Markdown table whose header line starts with header_start."""
    lines = text.splitlines()
    start = next(i for i, l in enumerate(lines) if l.startswith(header_start))
    rows = []
    for line in lines[start + 2:]:
        if not line.startswith("|"):
            break
        rows.append([c.strip() for c in line.strip().strip("|").split("|")])
    return rows


def record_blocks(text):
    """The proposal blocks of Website text.md ("## Proposal records"): name -> the lines of its block."""
    start = text.index("## Proposal records")
    end = text.find("\n## ", start + 5)
    blocks = {}
    for part in re.split(r"(?m)^### ", text[start:end if end != -1 else len(text)])[1:]:
        name, _, body = part.partition("\n")
        blocks[name.strip()] = body
    return blocks


def site():
    """What the site already says: the pacing rules, and each proposal's record."""
    text = WEBSITE_TEXT.read_text(encoding="utf-8")
    rules = table_after(text, "| Rule | What it means |")
    filters, named, main, also = {}, {}, {}, {}
    for name, body in record_blocks(text).items():
        fields = dict((r[0], r[1]) for r in table_after(body, "| Field | Value |"))
        filters[name] = {key: fields[label] for key, label in CLASSES}
        for store, label in ((main, "Main limits"), (also, "Also contains")):
            store[name] = [x.strip() for x in fields[label].split(";") if x.strip() not in ("", "\u2014")]
        named[name] = [" \u2192 ".join(c for c in r if c) for r in table_after(body, "| Pacing rule it would impose | Verification it names |")]
    return {"rules": [{"name": r[0], "meaning": r[1], "proposals": [n for n in main if r[0] in main[n]], "also": [n for n in also if r[0] in also[n]]} for r in rules],
            "filters": filters, "named": named}


VALUES = ["Core", "Partial", "Option", "\u2014"]


def site_mechanisms(text):
    """The verification mechanisms and their one-paragraph descriptions, and the meanings of
    Core, Partial and Option, as Website text.md gives them."""
    start = text.index("### Explore verification mechanisms")
    body = text[start:text.index("\n## ", start)]
    found = re.findall(r"(?m)^\*\*(.+?)\.\*\* (.+)$", body)
    legend = next(l for l in text.splitlines() if l.startswith("**Core:**"))
    return found, legend


def write_texts(text_dir, files):
    """The source files as text with page markers, in text_dir. Returns the list for a prompt and the word count."""
    text_dir = Path(text_dir).resolve()
    text_dir.mkdir(parents=True, exist_ok=True)
    listed, words = [], 0
    for name in files:
        body = "\n".join((MARKER % (i + 1, name)) + "\n" + page for i, page in enumerate(pages(name)) if page.strip())
        target = text_dir / (name + ".txt")
        target.write_text(body, encoding="utf-8")
        words += len(body.split())
        listed.append("- %s (the file is named \"%s\" in your answer)" % (target, name))
    return listed, words


def new_block(folder, text_dir):
    """Fill Block prompt.md for a proposal whose three reading runs are in the folder."""
    folder = Path(folder)
    meta = json.loads((folder / "run.json").read_text(encoding="utf-8"))
    files = sorted((folder / "runs").glob("run-*.json"))
    if len(files) < RUNS:
        sys.exit("%s needs its %d reading runs first." % (folder, RUNS))
    if (folder / "Block prompt as given.md").exists():
        sys.exit("%s already has a block prompt; a run is never overwritten." % folder)
    full = (HERE / "Block prompt.md").read_text(encoding="utf-8")
    version = int(re.search(r"version (\d+)", full.splitlines()[0]).group(1))
    prompt = full[full.index("You are drafting the entry"):]
    listed, words = write_texts(text_dir, meta["files"])
    lists = []
    for f in files:
        run = json.loads(f.read_text(encoding="utf-8"))
        lines = ["Reader %s:" % f.stem]
        for o in run.get("obligations", []):
            lines.append("- %s. %s Verification named: %s" % (o["id"], o.get("text", "").strip(), (o.get("verification_named") or "none named").strip()))
        lists.append("\n".join(lines))
    mechanisms, legend = site_mechanisms(WEBSITE_TEXT.read_text(encoding="utf-8"))
    values = "\n".join("- " + part.strip().replace("**", "\"", 1).replace(":**", "\":", 1) for part in re.split(r"(?<=\.) (?=\*\*)", legend))
    for key, value in [("{proposal name}", meta["proposal"]), ("{the source files}", "\n".join(listed)), ("{the readers' lists}", "\n\n".join(lists)),
                       ("{the verification mechanisms, each with its description}", "\n".join("- %s: %s" % m for m in mechanisms)),
                       ("{the values and their meanings}", values), ("{first mechanism}", mechanisms[0][0])]:
        prompt = prompt.replace(key, value)
    (folder / "Block prompt as given.md").write_text(prompt, encoding="utf-8")
    meta["block_prompt_version"] = version
    (folder / "run.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")
    print("Wrote \"Block prompt as given.md\" in %s (%s words of source).\nNext: give it to one run of %s, save the answer as block.json in the same folder, then run record." % (folder, words, MODEL))


def cell(text):
    """Text for a table cell: one line, no bar."""
    return re.sub(r"\s+", " ", str(text)).replace("|", "/").strip()


def record(folder):
    """Print the proposal's block for Website text.md, as far as the runs settle it: the three filter
    values and the pacing rules from the reading runs and, when block.json is there, the description,
    how central each verification mechanism is, and the pairs of Table 1. Changes nothing."""
    folder = Path(folder)
    c = json.loads((folder / "combined.json").read_text(encoding="utf-8"))
    block = json.loads((folder / "block.json").read_text(encoding="utf-8")) if (folder / "block.json").exists() else None
    text = WEBSITE_TEXT.read_text(encoding="utf-8")
    mechanisms, _ = site_mechanisms(text)
    out, notes = [], []
    out.append("### %s\n" % c["proposal"])
    if block:
        found, total, missing = check_quotes(block, quiet=True)
        notes.append("Passages of the block run: %d of %d found word for word in the source files." % (found, total))
        notes += ["NOT FOUND " + m for m in missing]
        words = len(block.get("description", "").split())
        out.append("[**%s**](address to add) (authors and year to add). %s\n" % (c["proposal"], block.get("description", "").strip()))
        if not 80 <= words <= 130:
            notes.append("The description has %d words (asked: 80 to 130)." % words)
    else:
        out.append("(description: to write)\n")
    out.append("| Field | Value |\n|----|----|")
    for key, label in CLASSES:
        values = c["classifications"][key]
        out.append("| %s | %s |" % (label, values[0] if len(set(values)) == 1 else "? (the runs differ: %s)" % "; ".join(values)))
    for label, key in (("Main limits", "main"), ("Also contains", "also")):
        out.append("| %s | %s |" % (label, "; ".join(c["proposed"][key]) or "\u2014"))
    for name, _ in mechanisms:
        value = ((block or {}).get("mechanisms", {}).get(name) or {}).get("value", "?")
        if block and value not in VALUES:
            notes.append("%s: the value %r is not one of %s." % (name, value, ", ".join(VALUES)))
        out.append("| %s | %s |" % (name, value))
    out.append("\n| Pacing rule it would impose | Verification it names |\n|----|----|")
    group = None
    for pair in (block or {}).get("pairs", []):
        if pair.get("group") and pair["group"] != group:
            group = pair["group"]
            out.append("| %s: | |" % cell(group).rstrip(":"))
        out.append("| %s | %s |" % (cell(pair.get("requires", "")), cell(pair.get("names", "")) or "?"))
        merged = sum(1 for ids in (pair.get("readers") or {}).values() if ids)
        if merged < 2:
            notes.append("Pair \"%s\": listed by %d of the %d readers." % (cell(pair.get("requires", ""))[:60], merged, c["runs"]))
    print("\n".join(out))
    blocks = record_blocks(text)
    if block and c["proposal"] in blocks:
        fields = dict((r[0], r[1]) for r in table_after(blocks[c["proposal"]], "| Field | Value |"))
        same = [name for name, _ in mechanisms if fields.get(name) == block["mechanisms"].get(name, {}).get("value")]
        notes.append("Against the site: %d of %d mechanism values are the same." % (len(same), len(mechanisms)))
        for name, _ in mechanisms:
            if name not in same:
                notes.append("  %s: the site has %s, the run has %s (%s)" % (name, fields.get(name), block["mechanisms"].get(name, {}).get("value"), block["mechanisms"].get(name, {}).get("why", "")))
        on_site = [r for r in table_after(blocks[c["proposal"]], "| Pacing rule it would impose | Verification it names |") if len(r) > 1 and r[1]]
        notes.append("Against the site: the run has %d pairs (%d with no check named); the site has %d (%d with no check named)." % (
            len(block["pairs"]), sum(1 for p in block["pairs"] if p.get("names", "?").strip() == "?"), len(on_site), sum(1 for r in on_site if r[1] == "?")))
    print("\n--- Notes (not part of the block) ---")
    if not block:
        notes.append("No block.json: the description, the mechanism values and the pairs are still to fill (see new-block).")
    notes.append("Not drafted by any run, and optional: the four strategic fields and the two chart positions.")
    print("\n".join(notes))


def find_source(name):
    found = [p for p in INPUTS.rglob("*") if p.name == name]
    if not found:
        sys.exit("No file named %s under %s" % (name, INPUTS))
    return found[0]


def pages(name):
    """The text of each page of a PDF source, in order."""
    out = subprocess.run(["pdftotext", str(find_source(name)), "-"], capture_output=True, text=True).stdout
    return out.split("\f")


def squash(text):
    """Text as compared: quotes and dashes made plain, line-end hyphens joined, spaces dropped, lower case."""
    text = text.replace("\u00ad", "").replace("\ufb01", "fi").replace("\ufb02", "fl")
    text = re.sub(r"[\u2018\u2019\u201c\u201d\"'`*_]", "", text)
    text = re.sub(r"[\u2010-\u2015-]\s*\n\s*", "", text)
    text = re.sub(r"[\u2010-\u2015]", "-", text)
    return re.sub(r"\s+", "", text).lower()


def new_run(proposal, text_dir, files):
    full = (HERE / "Prompts.md").read_text(encoding="utf-8")
    version = int(re.search(r"version (\d+)", full.splitlines()[0]).group(1))
    # The folder's name: no colon, which Finder cannot show; the prompt version, so that a rerun gets its own folder.
    folder = HERE / "Runs" / ("%s \u2014 %s (prompt version %d)" % (datetime.date.today().isoformat(), proposal.replace(":", ""), version))
    if folder.exists():
        sys.exit("%s already exists; a run is never overwritten." % folder)
    (folder / "runs").mkdir(parents=True)
    listed, words = write_texts(text_dir, files)
    prompt = (HERE / "Prompts.md").read_text(encoding="utf-8")
    prompt = prompt[prompt.index("You are one of several readers"):]
    rules = "\n".join("- %s: %s" % (r["name"], r["meaning"]) for r in site()["rules"])
    for key, value in [("{proposal name}", proposal), ("{the source files}", "\n".join(listed)),
                       ("{the pacing rules, each with its meaning}", rules)]:
        prompt = prompt.replace(key, value)
    (folder / "Prompt as given.md").write_text(prompt, encoding="utf-8")
    (folder / "Prompts as used.md").write_text((HERE / "Prompts.md").read_text(encoding="utf-8"), encoding="utf-8")
    (folder / "run.json").write_text(json.dumps({"proposal": proposal, "files": files, "model": MODEL, "runs": RUNS, "prompt_version": version,
                                                 "date": datetime.date.today().isoformat()}, indent=2, ensure_ascii=False), encoding="utf-8")
    print("Made %s (%s words of source).\nNext: give \"Prompt as given.md\" to %d separate runs of %s, save each answer as runs/run-N.json, then run combine." % (folder, words, RUNS, MODEL))


MODAL = re.compile(r"\b(could|might|may|possibly|perhaps|one possible|for example)\b", re.I)


def weight(o):
    """Main, secondary or option, worked out from the three answers (or read as given by an earlier prompt version)."""
    if o.get("weight"):
        return o["weight"]
    if o.get("status") == "option":
        return "option"
    return "main" if (o.get("status"), o.get("phase"), o.get("coverage")) == ("adopted", "start", "all") else "secondary"


def passages(run):
    """Every passage of a run, with a label saying where it sits."""
    for o in run.get("obligations", []):
        for q in o.get("quotes", []):
            yield o["id"], q
        for q in o.get("verification_quotes", []):
            yield o["id"] + " (verification)", q
        if (o.get("status_quote") or {}).get("quote"):
            yield o["id"] + " (status)", o["status_quote"]
    for key, c in run.get("classifications", {}).items():
        yield key, c
    # A block run (Block prompt.md): the description, the pairs and the mechanisms.
    for i, q in enumerate(run.get("description_quotes", [])):
        yield "description, passage %d" % (i + 1), q
    for i, pair in enumerate(run.get("pairs", [])):
        for q in pair.get("quotes", []):
            yield "pair %d" % (i + 1), q
        for q in pair.get("names_quotes", []):
            yield "pair %d (verification)" % (i + 1), q
    for name, c in run.get("mechanisms", {}).items():
        if c.get("quote"):
            yield name, c


def check_quotes(run, quiet=False):
    """Returns (found, total, [labels of passages not found])."""
    cache, missing, total = {}, [], 0
    for label, q in passages(run):
        total += 1
        name = q.get("file", "")
        if name not in cache:
            cache[name] = [squash(p) for p in pages(name)]
        text = squash(q.get("quote", ""))
        page = q.get("page")
        on_page = isinstance(page, int) and 1 <= page <= len(cache[name]) and text in cache[name][page - 1]
        whole = "".join(cache[name])
        anywhere = text and text in whole
        if text and not anywhere and text.replace("-", "") in whole.replace("-", ""):
            # A dash that ends a line in the source is dropped by squash as if it were a line-end hyphen,
            # while the same dash inside a copied passage is kept. Compared again without dashes.
            anywhere = True
            q["page_note"] = "found once dashes are ignored (a dash ends a line in the source)"
        if text and not anywhere:
            # A passage that runs across a page break: its two parts are both there, close together.
            for k in range(30, len(text) - 30):
                at = whole.find(text[:k])
                if at != -1 and text[k:] in whole[at + k:at + k + 4000]:
                    anywhere = True
                    q["page_note"] = "found in two parts, on either side of a page break"
                    break
        if not anywhere:
            missing.append("%s: not in %s: %s..." % (label, name, q.get("quote", "")[:70]))
        elif not on_page and "page_note" not in q:
            q["page_note"] = "found in the file, across a page break or on another page than given"
    if not quiet:
        for m in missing:
            print("NOT FOUND " + m)
        print("%d of %d passages found word for word." % (total - len(missing), total))
    return total - len(missing), total, missing


def combine(folder):
    folder = Path(folder)
    meta = json.loads((folder / "run.json").read_text(encoding="utf-8"))
    files = sorted((folder / "runs").glob("run-*.json"))
    if not files:
        sys.exit("No runs in %s" % (folder / "runs"))
    runs = [json.loads(f.read_text(encoding="utf-8")) for f in files]
    checks = [check_quotes(r, quiet=True) for r in runs]
    s = site()
    rule_names = [r["name"] for r in s["rules"]]
    n = len(runs)

    # Which pacing rules each run found, and through which obligations.
    by_rule = {name: [[] for _ in runs] for name in rule_names}
    options = {name: [[] for _ in runs] for name in rule_names}
    modal = []
    also = {name: [[] for _ in runs] for name in rule_names}
    unknown = []
    for i, r in enumerate(runs):
        for o in r["obligations"]:
            rule = o.get("site_rule", "none")
            if rule in by_rule and weight(o) == "option":
                options[rule][i].append(o)
            elif rule in by_rule:
                by_rule[rule][i].append(o)
                if o.get("status") == "adopted" and any(MODAL.search(q.get("quote", "")) for q in o.get("quotes", [])):
                    modal.append("%s, %s (%s): marked as adopted, and a passage has a word such as \"could\" or \"may\"" % (files[i].name, o["id"], rule))
            elif rule.lower() != "none":
                unknown.append("%s, %s: \"%s\" is not one of the site's pacing rules" % (files[i].name, o["id"], rule))
            if o.get("also_fits") in also:
                also[o["also_fits"]][i].append(o)
    found = {name: sum(1 for per_run in by_rule[name] if per_run) for name in rule_names}
    main = {name: sum(1 for per_run in by_rule[name] if any(weight(o) == "main" for o in per_run)) for name in rule_names}
    # The same count if the phase were not asked: adopted and applying to all, from the start or later.
    main_any_phase = {name: sum(1 for per_run in by_rule[name] if any(o.get("weight") == "main" or (o.get("status"), o.get("coverage")) == ("adopted", "all") for o in per_run)) for name in rule_names}
    option_in = {name: sum(1 for per_run in options[name] if per_run) for name in rule_names}
    # What the site would list: a pacing rule every run found; a main limit when every run marks it so.
    proposed = {"main": [x for x in rule_names if found[x] == n and main[x] == n],
                "also": [x for x in rule_names if found[x] == n and main[x] < n]}
    classes = {key: [r["classifications"][key]["value"] for r in runs] for key, _ in CLASSES}

    on_site = meta["proposal"] in s["filters"]
    site_rules = [r["name"] for r in s["rules"] if meta["proposal"] in r["proposals"]]
    site_also = [r["name"] for r in s["rules"] if meta["proposal"] in r["also"]]
    flags = []
    for i, (ok, total, missing) in enumerate(checks):
        flags += ["%s: passage not found. %s" % (files[i].name, m) for m in missing]
    flags += unknown + modal
    flags += ["%s: raised as an option in %d of %d runs, and found as a rule in %d" % (name, option_in[name], n, found[name]) for name in rule_names if option_in[name]]
    flags += ["%s: found by %d of %d runs" % (name, found[name], n) for name in rule_names if 0 < found[name] < n]
    flags += ["%s: found by every run, marked as a main limit by %d of %d" % (name, main[name], n) for name in rule_names if found[name] == n and 0 < main[name] < n]
    flags += ["%s: the runs differ (%s)" % (label, "; ".join(classes[key])) for key, label in CLASSES if len(set(classes[key])) > 1]
    if on_site:
        flags += ["%s: found by %d of %d runs, not on the site for this proposal" % (name, found[name], n) for name in rule_names if found[name] and name not in site_rules + site_also]
        flags += ["%s: on the site for this proposal, found by no run" % name for name in rule_names if not found[name] and name in site_rules + site_also]
        flags += ["%s: the site says \"%s\", %d of %d runs say otherwise" % (label, s["filters"][meta["proposal"]][key], sum(1 for v in classes[key] if v != s["filters"][meta["proposal"]][key]), n)
                  for key, label in CLASSES if any(v != s["filters"][meta["proposal"]][key] for v in classes[key])]

    out = {"proposal": meta["proposal"], "model": meta["model"], "runs": n,
           "passages": [{"run": files[i].name, "found": c[0], "total": c[1]} for i, c in enumerate(checks)],
           "rules": {name: found[name] for name in rule_names}, "main": main, "main_any_phase": main_any_phase, "option": option_in, "proposed": proposed, "text_kind": [r.get("text_kind") for r in runs], "classifications": classes,
           "on_site": on_site, "site_rules": site_rules if on_site else None, "site_also": site_also if on_site else None,
           "site_classifications": s["filters"].get(meta["proposal"]), "flags": flags}
    (folder / "combined.json").write_text(json.dumps(out, indent=2, ensure_ascii=False), encoding="utf-8")

    def line(o):
        q = o["quotes"][0] if o.get("quotes") else {}
        answers = ", ".join(x for x in (o.get("status"), o.get("phase"), o.get("coverage")) if x)
        return "%s. [%s%s] %s (p. %s)" % (o["id"], weight(o), (": " + answers) if answers else "", o["text"], q.get("page", "?"))

    md = ["# %s: the runs side by side, for the one human check" % meta["proposal"], "",
          "*Made by `proposals.py combine` from %d runs of %s. Nothing here is on the site until a person has checked it.*" % (n, meta["model"]), "",
          "## Passages", ""]
    md += ["- %s: %d of %d passages found word for word in the source." % (files[i].name, c[0], c[1]) for i, c in enumerate(checks)]
    if any(r.get("text_kind") for r in runs):
        md += ["", "Kind of text, as each run gave it: " + "; ".join(str(r.get("text_kind")) for r in runs) + "."]
    md += ["", "## To look at first", ""] + (["- " + f for f in flags] if flags else ["Nothing is flagged: every passage was found, and the runs agree on the pacing rules and the three classifications."])
    md += ["", "## The site's pacing rules", "", "| Pacing rule | Found by | Main limit in | " + ("On the site for this proposal |" if on_site else ""), "|----|----|----|" + ("----|" if on_site else "")]
    for name in rule_names:
        md.append("| %s | %d of %d runs | %d of %d runs | %s" % (name, found[name], n, main[name], n, ("main limit |" if name in site_rules else "also contains |" if name in site_also else "no |") if on_site else ""))
    for name in rule_names:
        if not found[name] and not any(also[name]) and not option_in[name]:
            continue
        md += ["", "### " + name, ""]
        for i in range(n):
            for o in by_rule[name][i]:
                md.append("- %s: %s%s" % (files[i].stem, line(o), (" Also fits: %s." % o["also_fits"]) if o.get("also_fits") else ""))
            for o in options[name][i]:
                md.append("- %s: %s Raised as an option, so not counted." % (files[i].stem, line(o)))
            for o in also[name][i]:
                md.append("- %s: %s Filed under %s, with this rule as the second fit." % (files[i].stem, line(o), o.get("site_rule")))
    md += ["", "## Obligations filed under no pacing rule", ""]
    for i, r in enumerate(runs):
        for o in r["obligations"]:
            if o.get("site_rule", "none") not in by_rule:
                md.append("- %s: %s %s%s" % (files[i].stem, line(o), o.get("why", ""), (" Suggested rule: %s." % o["suggested_rule"]) if o.get("suggested_rule") else ""))
    md += ["", "## The verification the proposal names", ""]
    for i, r in enumerate(runs):
        md += ["### " + files[i].stem, ""]
        md += ["- %s \u2192 %s" % (o["text"], "?" if o.get("verification_named", "").lower().startswith("none") else o["verification_named"]) for o in r["obligations"]]
        md.append("")
    if on_site:
        md += ["### On the site", ""] + ["- " + x for x in s["named"].get(meta["proposal"], [])] + [""]
    md += ["## The three classifications", "", "| | " + " | ".join(f.stem for f in files) + (" | On the site |" if on_site else " |"),
           "|----|" + "----|" * n + ("----|" if on_site else "")]
    for key, label in CLASSES:
        md.append("| %s | %s | %s" % (label, " | ".join(classes[key]), (s["filters"][meta["proposal"]][key] + " |") if on_site else ""))
    (folder / "Combined (to check).md").write_text("\n".join(md) + "\n", encoding="utf-8")
    print("Wrote combined.json and \"Combined (to check).md\" in %s" % folder)
    print("\n".join(md[md.index("## To look at first"):md.index("## The site's pacing rules") + 3 + len(rule_names)]))


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) >= 4 and a[0] == "new-run":
        new_run(a[1], a[2], a[3:])
    elif len(a) == 2 and a[0] == "check-quotes":
        check_quotes(json.loads(Path(a[1]).read_text(encoding="utf-8")))
    elif len(a) == 3 and a[0] == "new-block":
        new_block(a[1], a[2])
    elif len(a) == 2 and a[0] == "record":
        record(a[1])
    elif len(a) == 2 and a[0] == "combine":
        combine(a[1])
    else:
        sys.exit(__doc__)
