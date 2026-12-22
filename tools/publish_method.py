#!/usr/bin/env python3
"""Publish the method documents: copy them from the drafting folder into method/.

The site's method (how proposals are read, how mechanisms are scored) is written and kept in
a drafting folder outside this repository. This script copies the documents that describe it
into method/, so that the method can be read and checked by anyone.

    python3 tools/publish_method.py [drafting folder]

What it copies
  method/scoring/     the scoring method, the comparison with other projects that it rests on,
                      the two prompts, the script for the mechanical steps, the list of
                      sources for each mechanism, and the record of every scoring round
  method/proposals/   the two prompts for reading a proposal, the script for the mechanical
                      steps, and the record of the runs made with the prompt version in force

What it leaves out
  - Every passage quoted word for word from a source. The evidence sheets and the runs keep,
    for each passage, its file, its page and its length in words, not its text. Files that
    consist mainly of quoted passages (the filled scoring prompts, the pages for the human
    check, the side-by-side tables of runs) are not copied.
  - The source files themselves (papers and proposals), which are not ours to publish.

Local settings. Like tools/validate_data.py, it reads tools/local_settings.json, which is
git-ignored: "drafting_folder" (where the documents are), "must_not_appear" and
"method_must_not_appear" (wording that must not be published), and "method_replacements"
(pairs of text to replace, applied in order, for wording that is private to the drafting
folder). If anything listed as not to appear is still in a copied file, the script stops with
an error and names the file.

method/README.md is written by hand in this repository; the script does not touch it.
"""
import json
import re
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SITE = HERE.parent
TARGET = SITE / "method"
SETTINGS_FILE = HERE / "local_settings.json"

FILES = [
    ("Scoring method.md", "scoring/Scoring method.md"),
    ("Scoring criteria in other projects (review).md", "scoring/Scoring criteria in other projects (review).md"),
    ("Scoring/Prompts.md", "scoring/Prompts.md"),
    ("Scoring/scoring.py", "scoring/scoring.py"),
    ("Scoring/Source files.json", "scoring/Source files.json"),
    ("Scoring/Check tool/Check scores (template).html", "scoring/Check tool/Check scores (template).html"),
    ("Proposal workflow/Prompts.md", "proposals/Prompts.md"),
    ("Proposal workflow/Block prompt.md", "proposals/Block prompt.md"),
    ("Proposal workflow/proposals.py", "proposals/proposals.py"),
]
# Files that consist mainly of passages quoted from the sources.
SKIP = ("Run prompt as given", "Check scores.html", "Combined (to check).md")
TEXT = {".md", ".py", ".json", ".html", ".txt"}
WORKING_FOLDER = re.compile(r"/home/claude/[A-Za-z0-9._-]+")


def strip_quotes(node):
    """Replace every quoted passage by its length in words."""
    if isinstance(node, dict):
        out = {}
        for key, value in node.items():
            if key == "quote" and isinstance(value, str):
                out["quote_words"] = len(value.split())
            else:
                out[key] = strip_quotes(value)
        return out
    if isinstance(node, list):
        return [strip_quotes(x) for x in node]
    return node


def publish(source, target, replacements):
    target.parent.mkdir(parents=True, exist_ok=True)
    if source.suffix not in TEXT:
        shutil.copyfile(source, target)
        return
    text = source.read_text(encoding="utf-8")
    if source.suffix == ".json":
        try:
            text = json.dumps(strip_quotes(json.loads(text)), indent=2, ensure_ascii=False) + "\n"
        except ValueError:
            pass
    for old, new in replacements:
        text = text.replace(old, new)
    text = WORKING_FOLDER.sub("<working folder>", text)
    target.write_text(text, encoding="utf-8")


def copy_folder(source, target, replacements):
    count = 0
    for path in sorted(source.rglob("*")):
        if path.is_file() and not path.name.startswith(".") and not any(path.name.startswith(s) or path.name == s for s in SKIP):
            publish(path, target / path.relative_to(source), replacements)
            count += 1
    return count


def main():
    if not SETTINGS_FILE.exists():
        sys.exit("local settings not found: %s (see the top of this file)" % SETTINGS_FILE)
    settings = json.loads(SETTINGS_FILE.read_text(encoding="utf-8"))
    # The drafting folder can also be given on the command line, for a machine where it sits elsewhere.
    docs = Path(sys.argv[1] if len(sys.argv) > 1 else settings["drafting_folder"]).expanduser()
    replacements = [tuple(pair) for pair in settings.get("method_replacements", [])]
    forbidden = list(settings.get("must_not_appear", [])) + list(settings.get("method_must_not_appear", []))
    for part in ("scoring", "proposals"):
        if (TARGET / part).exists():
            shutil.rmtree(TARGET / part)
    count = 0
    for source, target in FILES:
        publish(docs / source, TARGET / target, replacements)
        count += 1
    for folder in sorted((docs / "Scoring" / "Rounds").iterdir()):
        if folder.is_dir():
            count += copy_folder(folder, TARGET / "scoring" / "Rounds" / folder.name, replacements)
    # The runs of the proposal prompt in force, and the notes written about them.
    first = (docs / "Proposal workflow" / "Prompts.md").read_text(encoding="utf-8").splitlines()[0]
    version = "version %s" % re.search(r"version (\d+)", first).group(1)
    for path in sorted((docs / "Proposal workflow" / "Runs").iterdir()):
        if path.name.startswith("."):
            continue
        if path.is_dir() and path.name.endswith("(prompt %s)" % version):
            count += copy_folder(path, TARGET / "proposals" / "Runs" / path.name, replacements)
        elif path.is_file() and (version in path.name or "block prompt" in path.name):
            publish(path, TARGET / "proposals" / "Runs" / path.name, replacements)
            count += 1
    problems = []
    for path in sorted(TARGET.rglob("*")):
        if path.is_file() and path.suffix in TEXT:
            text = path.read_text(encoding="utf-8").lower()
            for term in forbidden:
                if term.lower() in text:
                    at = text.index(term.lower())
                    problems.append("%s: %r (…%s…)" % (path.relative_to(SITE), term, text[max(0, at - 50):at + 60].replace("\n", " ")))
            if '"quote":' in text and path.suffix == ".json":
                problems.append("%s: a quoted passage is still in the file" % path.relative_to(SITE))
    if problems:
        print("NOT PUBLISHABLE as it stands:")
        for line in problems:
            print("  " + line)
        return 1
    print("Published %d files to %s. Nothing listed as not to appear was found." % (count, TARGET.relative_to(SITE)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
