#!/usr/bin/env python3
"""Scoring rounds for the pacing project: the mechanical steps around the model's runs.

The procedure is in "../Scoring method.md" (Part 2, section 5). This script does
what needs no judgement:

  python3 scoring.py new-round 2026-12-20        make Rounds/2026-12-20/ with the scales and prompts as used
  python3 scoring.py prepare Rounds/2026-12-20 ledger TEXTDIR   write the mechanism's sources as text into TEXTDIR and fill the evidence prompt
                                                 (the sources of each mechanism are listed in "Source files.json")
  python3 scoring.py check-quotes SHEET.json     confirm every passage of an evidence sheet is in its source file
  python3 scoring.py run-prompt Rounds/2026-12-20 ledger        fill the scoring-run prompt from the frozen evidence sheet
  python3 scoring.py combine Rounds/2026-12-20   combine the runs (median, confidence, flags) and build the page for the human check
  python3 scoring.py apply-check Rounds/2026-12-20 "Human check (2026-12-20).json"   write the final table
  python3 scoring.py site Rounds/2026-12-20      write "Scores for the site.json": for each score, the level, the confidence
                                                 and the published justification (and the human changes, once the check is made)
  python3 scoring.py demo                        build "Check tool/Check scores (demo).html" from invented data

It gives no scores and changes none. Needs Python 3 only (pdftotext for PDF sources).
"""
import json, plistlib, re, shutil, statistics, subprocess, sys, html
from pathlib import Path

HERE = Path(__file__).resolve().parent
METHOD = HERE.parent / "Scoring method.md"
INPUTS = HERE.parent.parent / "0. Inputs"
WEBSITE_TEXT = HERE.parent / "Website text.md"
MODEL = "claude-opus-5-6"
RUNS = 5
# Criteria where 5 is the heaviest, as the method says under the table.
REVERSE = {"regulatory-burden", "invasiveness-for-labs"}


def slug(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def parse_scales():
    """The setting, the five scales and the rules of use, word for word from Part 2 of the method."""
    text = METHOD.read_text(encoding="utf-8")
    draft = text[text.index("## Part 2. Revised method"):]
    setting = re.search(r"^> (.+)$", draft, flags=re.M).group(1).strip()
    rows = [l for l in draft.splitlines() if l.startswith("| ")]
    start = next(i for i, l in enumerate(rows) if l.startswith("| Criterion | 1 | 2 | 3 | 4 | 5 |"))
    criteria = []
    for line in rows[start + 1:]:
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) != 6:
            break
        criteria.append({"id": slug(cells[0]), "name": cells[0], "levels": cells[1:], "reverse": slug(cells[0]) in REVERSE})
    block = draft[draft.index("Two rules of use:"):]
    block = block[:block.index("\n### ")]
    rules = [re.sub(r"\*\*", "", l[2:]).strip() for l in block.splitlines() if l.startswith("- ")]
    if len(criteria) != 5 or len(rules) != 2:
        sys.exit("Could not read five scales and two rules of use from %s" % METHOD.name)
    return {"setting": setting, "criteria": criteria, "rules": rules}


def new_round(name):
    folder = HERE / "Rounds" / name
    if folder.exists():
        sys.exit("%s already exists; a round is never overwritten." % folder)
    (folder / "runs").mkdir(parents=True)
    (folder / "evidence").mkdir()
    (folder / "scales.json").write_text(json.dumps(parse_scales(), indent=2, ensure_ascii=False), encoding="utf-8")
    shutil.copyfile(HERE / "Prompts.md", folder / "Prompts as used.md")
    (folder / "round.json").write_text(json.dumps({"id": name, "model": MODEL, "runs": RUNS}, indent=2), encoding="utf-8")
    print("Made %s. Next: put the frozen evidence sheets in evidence/, the runs in runs/, then run combine." % folder)


MARKER = "===== page %d ====="
PER_CRITERION = 12


def scales_text(scales):
    out = []
    for c in scales["criteria"]:
        out.append("**%s** (id: `%s`; 5 is the %s)" % (c["name"], c["id"], "heaviest" if c.get("reverse") else "best"))
        out += ["- Level %d: %s" % (i + 1, level) for i, level in enumerate(c["levels"])]
        out.append("")
    return "\n".join(out).strip()


def mechanism_page(name):
    """A mechanism's page in Website text.md, without its tables (so that no score is visible)."""
    text = WEBSITE_TEXT.read_text(encoding="utf-8")
    start = text.index("## Mechanism pages")
    at = text.index("### %s\n" % name, start)
    end = re.search(r"^##+ ", text[at + 4:], flags=re.M)
    body = text[at:at + 4 + end.start()] if end else text[at:]
    return "\n".join(l for l in body.splitlines() if not l.startswith("|"))


def one_liners():
    """Each mechanism's one-paragraph description, from "Explore verification mechanisms"."""
    text = WEBSITE_TEXT.read_text(encoding="utf-8")
    start = text.index("### Explore verification mechanisms")
    return re.findall(r"(?m)^\*\*(.+?)\.\*\* (.+)$", text[start:text.index("\n## ", start)])


def prepare(folder, mechanism, text_dir):
    """Write a mechanism's sources as text (a marker at the start of each page) into text_dir, and
    the evidence prompt, filled in, into the round's folder."""
    folder = Path(folder)
    entry = json.loads((HERE / "Source files.json").read_text(encoding="utf-8"))[mechanism]
    scales = json.loads((folder / "scales.json").read_text(encoding="utf-8"))
    target = Path(text_dir).resolve() / mechanism / "sources"
    target.mkdir(parents=True, exist_ok=True)
    (target / (WEBSITE_TEXT.name + ".txt")).write_text(mechanism_page(entry["name"]), encoding="utf-8")
    listed = ["- %s (named \"%s\" in your answer; give the section as \"where\")" % (target / (WEBSITE_TEXT.name + ".txt"), WEBSITE_TEXT.name)]
    for name in entry["files"]:
        text = source_text(name)
        if text is None:
            sys.exit("No file named %s under %s" % (name, INPUTS))
        pages = text.split("\f") if "\f" in text else [text]
        body = "\n".join((MARKER % (i + 1)) + "\n" + page for i, page in enumerate(pages) if page.strip()) if len(pages) > 1 else text
        (target / (name.replace("/", "-") + ".txt")).write_text(body, encoding="utf-8")
        listed.append("- %s (named \"%s\" in your answer)" % (target / (name.replace("/", "-") + ".txt"), name))
    full = (HERE / "Prompts.md").read_text(encoding="utf-8")
    prompt = full[full.index("You are preparing evidence"):full.index("## B. Scoring run")].strip()
    others = "\n".join("- %s: %s" % (n, d) for n, d in one_liners() if n != entry["name"])
    for key, value in [("{mechanism name}", entry["name"]), ("{mechanism id}", mechanism), ("{inputs folder}", str(target)),
                       ("{the five scales, copied from scales.json}", scales_text(scales)),
                       ("{the other mechanisms, each with its one-line description}", others)]:
        prompt = prompt.replace(key, value)
    prompt += ("\n\nThe files, as text. The mechanism's page comes first; the others are its sources, each with a marker line at the start of every page "
               "(the marker is not part of the text; use its number for \"where\"):\n\n" + "\n".join(listed)
               + "\n\nGive at most %d passages for each criterion: where there are more, keep those that bear most directly on the wording of the levels, in both directions. "
                 "Use each criterion's id, as given in brackets above, in \"criterion\"." % PER_CRITERION)
    (folder / ("Evidence prompt as given (%s).md" % mechanism)).write_text(prompt, encoding="utf-8")
    print("Wrote the evidence prompt for %s and %d source files as text in %s." % (entry["name"], len(entry["files"]) + 1, target))


def run_prompt(folder, mechanism):
    """Fill the scoring-run prompt for a mechanism from its frozen evidence sheet."""
    folder = Path(folder)
    sheet = json.loads((folder / "evidence" / (mechanism + ".json")).read_text(encoding="utf-8"))
    scales = json.loads((folder / "scales.json").read_text(encoding="utf-8"))
    full = (HERE / "Prompts.md").read_text(encoding="utf-8")
    prompt = full[full.index("You are one of several scorers"):]
    prompt = prompt[:prompt.index("Return only this, as JSON:")]
    lines = []
    for c in scales["criteria"]:
        lines.append("Filed under %s:\n" % c["name"])
        for p in sheet["passages"]:
            if p["criterion"] == c["id"]:
                also = " [also about: %s]" % p["also_about"] if p.get("also_about") else ""
                lines.append("- %s (%s, %s)%s: \u201c%s\u201d" % (p["id"], p["file"], p.get("where", ""), also, " ".join(p["quote"].split())))
        lines.append("")
    for key, value in [("{the setting sentence, copied from scales.json}", "> " + scales["setting"]),
                       ("{the five scales, copied from scales.json}", scales_text(scales)),
                       ("{the two rules of use, copied from scales.json}", "\n".join("- " + r for r in scales["rules"])),
                       ("{mechanism name}", sheet["name"]), ("{the passages of the frozen evidence sheet}", "\n".join(lines).strip())]:
        prompt = prompt.replace(key, value)
    ids = ", ".join(c["id"] for c in scales["criteria"])
    prompt += ('Return only this, as JSON, and make sure it is valid JSON (no comma before a closing brace):\n\n'
               '{"mechanism": "%s", "run": RUN_NUMBER, "model": "<the exact model name you are running as, if you know it, otherwise \\"unknown\\">", "scores": {\n'
               '  "<criterion id>": {"level": 3, "passages": ["P1", "P4"], "justification": "...", "scenario": "..."}\n}}\n\n'
               'Use "level": null when you cannot score a criterion. Leave out "scenario" except for verifiability. The five criterion ids are: %s.\n' % (mechanism, ids))
    (folder / ("Run prompt as given (%s).md" % mechanism)).write_text(prompt, encoding="utf-8")
    print("Wrote the run prompt for %s (%d passages)." % (sheet["name"], len(sheet["passages"])))


def source_text(name):
    """The text of a source file, found by name under the project's inputs (or the site's text)."""
    if name == WEBSITE_TEXT.name:
        return WEBSITE_TEXT.read_text(encoding="utf-8")
    found = [p for p in INPUTS.rglob("*") if p.name == name]
    if not found:
        return None
    path = found[0]
    if path.suffix == ".pdf":
        return subprocess.run(["pdftotext", str(path), "-"], capture_output=True, text=True).stdout
    if path.suffix == ".webarchive":
        raw = plistlib.load(open(path, "rb"))["WebMainResource"]["WebResourceData"].decode("utf-8", "ignore")
        return html.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", raw, flags=re.S)))
    return path.read_text(encoding="utf-8", errors="ignore")


def squash(text):
    """Text as compared: quotes and dashes made plain, line-end hyphens joined, spaces dropped, lower case."""
    text = text.replace("\u00ad", "").replace("\ufb01", "fi").replace("\ufb02", "fl")
    text = re.sub(r"[\u2018\u2019\u201c\u201d\"'`*_]", "", text)
    text = re.sub(r"[\u2010-\u2015-]\s*\n\s*", "", text)
    text = re.sub(r"[\u2010-\u2015]", "-", text)
    return re.sub(r"\s+", "", text).lower()


def check_quotes(sheet_path):
    sheet = json.loads(Path(sheet_path).read_text(encoding="utf-8"))
    cache, missing = {}, 0
    for p in sheet["passages"]:
        if p["file"] not in cache:
            text = source_text(p["file"])
            cache[p["file"]] = None if text is None else squash(text)
        if cache[p["file"]] is None:
            print("NO FILE   %s: %s" % (p["id"], p["file"])); missing += 1
        elif squash(p["quote"]) not in cache[p["file"]] and squash(p["quote"]).replace("-", "") not in cache[p["file"]].replace("-", ""):
            # The second test ignores dashes: a dash that ends a line in the source is dropped by squash
            # as if it were a line-end hyphen, while the same dash inside a copied passage is kept.
            print("NOT FOUND %s in %s: %s..." % (p["id"], p["file"], p["quote"][:70])); missing += 1
    print("%d of %d passages found word for word." % (len(sheet["passages"]) - missing, len(sheet["passages"])))
    return missing == 0


def combine_scores(runs, criterion):
    """One criterion of one mechanism: the median of the runs, the confidence and any flag."""
    got = [{"run": r["run"], **r["scores"].get(criterion, {"level": None, "justification": "No answer for this criterion."})} for r in runs]
    levels = [g["level"] for g in got if isinstance(g.get("level"), int)]
    unscored = len(got) - len(levels)
    level = statistics.median_low(levels) if len(levels) * 2 > len(got) else None
    spread = (max(levels) - min(levels)) if levels else None
    confidence = "low" if (level is None or unscored or spread > 1) else ("high" if spread == 0 else "medium")
    flag = ("%d of %d runs could not score it" % (unscored, len(got))) if unscored else ("the runs differ by more than one level" if confidence == "low" else "")
    return {"level": level, "confidence": confidence, "flagged": bool(flag), "flag": flag, "runs": got}


def build_page(data, target):
    template = (HERE / "Check tool" / "Check scores (template).html").read_text(encoding="utf-8")
    payload = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
    target.write_text(template.replace("/*ROUND_DATA*/null", payload), encoding="utf-8")


def combine(folder):
    folder = Path(folder)
    meta = json.loads((folder / "round.json").read_text(encoding="utf-8"))
    scales = json.loads((folder / "scales.json").read_text(encoding="utf-8"))
    mechanisms = []
    for sheet_path in sorted((folder / "evidence").glob("*.json")):
        sheet = json.loads(sheet_path.read_text(encoding="utf-8"))
        runs = sorted((json.loads(p.read_text(encoding="utf-8")) for p in (folder / "runs").glob(sheet["mechanism"] + "-run*.json")), key=lambda r: r["run"])
        if len(runs) != meta["runs"]:
            sys.exit("%s: %d runs found, %d expected." % (sheet["mechanism"], len(runs), meta["runs"]))
        mechanisms.append({"id": sheet["mechanism"], "name": sheet["name"], "passages": sheet["passages"],
                           "scores": {c["id"]: combine_scores(runs, c["id"]) for c in scales["criteria"]}})
    data = dict(meta, scales=scales, mechanisms=mechanisms)
    (folder / "combined.json").write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")
    build_page(data, folder / "Check scores.html")
    flagged = sum(s["flagged"] for m in mechanisms for s in m["scores"].values())
    print("Combined %d mechanisms; %d scores flagged. Open '%s' to check them." % (len(mechanisms), flagged, folder / "Check scores.html"))


def apply_check(folder, check_path):
    folder = Path(folder)
    data = json.loads((folder / "combined.json").read_text(encoding="utf-8"))
    check = json.loads(Path(check_path).read_text(encoding="utf-8"))
    by_key = {(d["mechanism"], d["criterion"]): d for d in check["decisions"]}
    names = {c["id"]: c["name"] for c in data["scales"]["criteria"]}
    lines = ["# Final scores, round %s" % data["id"], "",
             "*Model: %s, %d runs per mechanism. Checked by one person: %d of %d scores checked, %d changed. She saw the model's score before judging, so the number changed understates disagreement.*"
             % (data["model"], data["runs"], check["summary"]["checked"], check["summary"]["scores"], check["summary"]["changed"]), "",
             "| Mechanism | Criterion | Final | Model | Confidence | Checked | Reason for a change |", "|----|----|----|----|----|----|----|"]
    for m in data["mechanisms"]:
        for cid, s in m["scores"].items():
            d = by_key.get((m["id"], cid), {})
            final = d.get("human_level") if d.get("checked") else s["level"]
            lines.append("| %s | %s | %s | %s | %s | %s | %s |" % (m["name"], names[cid], final if final is not None else "not scored", s["level"] if s["level"] is not None else "cannot score",
                                                                 s["confidence"], "yes" if d.get("checked") else "no", d.get("reason", "") if d.get("changed") else ""))
    (folder / "Final scores.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    shutil.copyfile(check_path, folder / "Human check.json")
    print("Wrote %s" % (folder / "Final scores.md"))


# References to passages of the evidence sheet, as "(P1, P2)", are left out of what the site shows.
PASSAGE_REFS = re.compile(r"\s*\(P\d+(?:(?:,\s*|\s+and\s+)P\d+)*\)")


def for_site(text):
    text = PASSAGE_REFS.sub("", text).strip()
    if re.search(r"\bP\d+\b", text):
        sys.exit("A reference to a passage is left in a text for the site; look at it: %s" % text)
    return text


def site_scores(folder):
    """The scores as the site shows them. The justification is that of the first run, in run order, that gave
    the median level (the method, Part 2, section 5, step 3). A score the human check changed takes the level
    and the reason given in the check."""
    folder = Path(folder)
    data = json.loads((folder / "combined.json").read_text(encoding="utf-8"))
    decisions = {}
    if (folder / "Human check.json").exists():
        check = json.loads((folder / "Human check.json").read_text(encoding="utf-8"))
        decisions = {(d["mechanism"], d["criterion"]): d for d in check["decisions"] if d.get("checked")}
    out = {"round": data["id"], "model": data["model"], "runs": data["runs"],
           "scores": sum(len(m["scores"]) for m in data["mechanisms"]), "checked_by_a_person": len(decisions), "mechanisms": {}}
    for m in data["mechanisms"]:
        entry = {}
        for cid, s in m["scores"].items():
            if s["level"] is None:
                sys.exit("%s, %s: the runs gave no level, so there is nothing to show." % (m["name"], cid))
            first = next(r for r in s["runs"] if r.get("level") == s["level"])
            item = {"level": s["level"], "confidence": s["confidence"], "justification": for_site(first["justification"])}
            if first.get("scenario"):
                item["scenario"] = for_site(first["scenario"])
            d = decisions.get((m["id"], cid))
            if d and d.get("changed"):
                item.update(level=d["human_level"], model_level=s["level"], justification=d.get("reason", ""))
            entry[cid] = item
        out["mechanisms"][m["id"]] = entry
    target = folder / "Scores for the site.json"
    target.write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print("Wrote %s: %d scores, %d checked by a person." % (target, out["scores"], out["checked_by_a_person"]))


def demo():
    scales = parse_scales()
    passages, scores = [], {}
    shapes = [[3, 3, 3, 3, 3], [2, 3, 3, 3, 2], [1, 2, 4, 4, 2], [4, 4, None, 4, 4], [5, 5, 5, 4, 5]]
    for i, c in enumerate(scales["criteria"]):
        ids = []
        for k in range(2):
            pid = "P%d" % (len(passages) + 1); ids.append(pid)
            passages.append({"id": pid, "criterion": c["id"], "quote": "Invented passage %s about %s, standing in for a sentence copied from a source." % (pid, c["name"].lower()),
                             "file": "Invented source %d.pdf" % (k + 1), "where": "p. %d" % (3 + i + k)})
        runs = [{"run": r + 1, "scores": {c["id"]: {"level": lvl, "passages": ids if lvl else [], "justification": ("Invented justification for level %d." % lvl) if lvl else "Invented: the passages do not allow a choice."}}} for r, lvl in enumerate(shapes[i])]
        scores[c["id"]] = combine_scores(runs, c["id"])
    data = {"id": "demonstration", "model": MODEL, "runs": RUNS, "demo": True, "scales": scales,
            "mechanisms": [{"id": "example", "name": "Example mechanism", "passages": passages, "scores": scores}]}
    build_page(data, HERE / "Check tool" / "Check scores (demo).html")
    print("Built the demonstration page.")


if __name__ == "__main__":
    args = sys.argv[1:]
    if args[:1] == ["new-round"] and len(args) == 2: new_round(args[1])
    elif args[:1] == ["check-quotes"] and len(args) == 2: sys.exit(0 if check_quotes(args[1]) else 1)
    elif args[:1] == ["prepare"] and len(args) == 4: prepare(args[1], args[2], args[3])
    elif args[:1] == ["run-prompt"] and len(args) == 3: run_prompt(args[1], args[2])
    elif args[:1] == ["combine"] and len(args) == 2: combine(args[1])
    elif args[:1] == ["apply-check"] and len(args) == 3: apply_check(args[1], args[2])
    elif args[:1] == ["site"] and len(args) == 2: site_scores(args[1])
    elif args == ["demo"]: demo()
    else: print(__doc__)
