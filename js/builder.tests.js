// Pacing explorer: self-checks for the package builder (js/builder.js).
//
// Two ways to run them, neither needs npm:
//   - open tests.html in a browser (double-click it), or
//   - run `node js/builder.tests.js` from the site's folder.
// Each check is also passed to console.assert.
//
// Checks labelled "real data" use data/interventions.js as it stands and assume
// the default builder numbers in data/method.js. Checks labelled "synthetic" use
// an altered copy made here, to reach rules the real data never triggers.
// The real data is never changed.

(function (root) {
  "use strict";

  var inNode = typeof module !== "undefined" && module.exports && typeof window === "undefined";
  var B, DATA, METHOD;

  if (inNode) {
    global.window = {};
    require("../data/interventions.js");
    require("../data/method.js");
    DATA = global.window.PACING_DATA;
    METHOD = global.window.PACING_METHOD;
    B = require("./builder.js");
  } else {
    DATA = root.PACING_DATA;
    METHOD = root.PACING_METHOD;
    B = root.PacingBuilder;
  }
  B.expandProposals(DATA);

  var results = [];
  function check(name, condition, detail) {
    var pass = !!condition;
    console.assert(pass, name + (detail ? " — " + detail : ""));
    results.push({ name: name, pass: pass, detail: detail || "" });
  }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function ids(layers) { return layers.map(function (l) { return l.id; }); }
  function layer(result, id) { return result.layers.filter(function (l) { return l.id === id; })[0]; }
  function approx(a, b) { return Math.abs(a - b) < 1e-9; }

  function row(r, id) { return r.rows.filter(function (x) { return x.id === id; })[0]; }
  function byTool(data) { var m = {}; data.interventions.forEach(function (i) { m[i.id] = i; }); return m; }
  function tool(data, id) { return data.interventions.filter(function (i) { return i.id === id; })[0]; }

  // ---------- the five mechanisms and their dependencies (real data) ----------
  (function () {
    check("(0) the data holds the five mechanisms, in card order",
      DATA.interventions.map(function (i) { return i.id; }).join(",") === "ledger,inspections,evaluations,bandwidth,metering",
      DATA.interventions.map(function (i) { return i.id; }).join(","));
    var deps = DATA.interventions.map(function (i) { return i.id + ">" + i.dependsOn.join("+"); }).join(" ");
    check("(0) dependencies: inspections need the ledger, bandwidth caps need inspections, the rest none",
      deps === "ledger> inspections>ledger evaluations> bandwidth>inspections metering>", deps);
  })();

  var BENEFITS = METHOD.criteria.filter(function (c) { return c.kind === "benefit"; }).map(function (c) { return c.id; });

  // ---------- (a) no priorities chosen. Real data. ----------
  (function () {
    var r = B.buildPackage(DATA, METHOD, {});
    var allOne = METHOD.criteria.every(function (c) { return r.weights[c.id] === 1; });
    check("(a) no priorities: every weight is 1", allOne);
    var expected = { ledger: 16, inspections: 14, evaluations: 15, bandwidth: 14, metering: 14 };
    Object.keys(expected).forEach(function (id) {
      var f = row(r, id).fit;
      check("(a) no priorities: " + id + " fit is " + expected[id] + "/5", f.num === expected[id] && f.den === 5, f.num + "/" + f.den);
    });
    check("(a) no priorities: the ledger and evaluations are selected on fit (evaluations at exactly 3.0)",
      r.selected.join(",") === "ledger,evaluations" && row(r, "evaluations").meetsThreshold, r.selected.join(","));
    check("(a) no priorities: inspections, the bandwidth cap and metering are left out on fit",
      ["inspections", "bandwidth", "metering"].every(function (id) {
        return !layer(r, id) && r.excluded.filter(function (e) { return e.id === id && e.reason === "fit"; }).length === 1;
      }));
    check("(a) no priorities: layers run ledger, evaluations", ids(r.layers).join(",") === "ledger,evaluations", ids(r.layers).join(","));
    var labels = B.describeChain(r, DATA).map(function (c) { return c.label; }).join(",");
    check("(a) no priorities: the chain labels run Selected, Selected", labels === "Selected,Selected", labels);
    var text = B.explain(r, DATA, METHOD);
    check("(a) no priorities: the explanation says every criterion counts equally", /every criterion counts equally/.test(text.priorities), text.priorities);
  })();

  // ---------- (b) "Light on AI labs" plus low maximum invasiveness. Real data. ----------
  (function () {
    var r = B.buildPackage(DATA, METHOD, { priorities: ["invasiveness"], maxInvasiveness: "low" });
    check("(b) light on labs + low limit: invasiveness has weight 3", r.weights.invasiveness === 3);
    check("(b) light on labs + low limit: ledger and metering are selected", r.selected.join(",") === "ledger,metering", r.selected.join(","));
    ["evaluations", "inspections", "bandwidth"].forEach(function (id) {
      var ex = r.excluded.filter(function (e) { return e.id === id; })[0];
      check("(b) light on labs + low limit: " + id + " is excluded for invasiveness and not brought back as a supporting measure",
        ex && ex.reason === "invasiveness" && !layer(r, id));
    });
    check("(b) light on labs + low limit: layers run ledger, metering", ids(r.layers).join(",") === "ledger,metering", ids(r.layers).join(","));
    var f = row(r, "ledger").fit;
    check("(b) light on labs + low limit: ledger fit is 24/7", f.num === 24 && f.den === 7 && approx(f.value, 24 / 7));
    var notes = B.explain(r, DATA, METHOD).notes.join(" ");
    check("(b) light on labs + low limit: the explanation names each mechanism left out and its invasiveness word",
      notes.indexOf("Interconnect bandwidth cap is left out: its invasiveness for AI labs (Moderate) is above the limit.") !== -1, notes);
  })();

  // ---------- (c) "Light on AI labs" as the priority, with no limit. Real data. ----------
  (function () {
    var r = B.buildPackage(DATA, METHOD, { priorities: ["invasiveness"] });
    check("(c) light on labs: invasiveness has weight 3", r.weights.invasiveness === 3);
    var f = row(r, "evaluations");
    check("(c) light on labs: evaluations' fit is exactly 3.0 (21/7) and counts as 'at least 3.0'", f.fit.num === 21 && f.fit.den === 7 && f.meetsThreshold);
    check("(c) light on labs: metering (fit 22/7) is selected", row(r, "metering").fit.num === 22 && ids(r.layers).indexOf("metering") !== -1);
    check("(c) light on labs: inspections (fit 20/7) are left out on fit",
      r.excluded.filter(function (e) { return e.id === "inspections" && e.reason === "fit"; }).length === 1);
    check("(c) light on labs: the package holds the ledger, evaluations and metering", ids(r.layers).slice().sort().join(",") === "evaluations,ledger,metering", ids(r.layers).join(","));
  })();

  // A copy of the data in which the bandwidth cap detects violations well (5), so that it is selected on fit.
  // In the real data no choice of priorities selects it, and the rules about its supporting measures would go unchecked.
  function withStrongCap() {
    var altered = clone(DATA);
    tool(altered, "bandwidth").scores.verifiability.score = 5;
    return altered;
  }

  // ---------- (d) choosing the bandwidth cap pulls in inspections, and through them the ledger ----------
  (function () {
    // Real data, dependency rule on its own.
    var resolved = B.resolveDependencies(["bandwidth"], DATA.interventions);
    check("(d) the bandwidth cap alone pulls in inspections", resolved.ids.indexOf("inspections") !== -1, resolved.ids.join(","));
    check("(d) the bandwidth cap alone pulls in the ledger too (through inspections)", resolved.ids.indexOf("ledger") !== -1);
    check("(d) the ledger is recorded as a supporting measure for inspections", resolved.supportFor.ledger.indexOf("inspections") !== -1);
    check("(d) inspections are recorded as a supporting measure for the bandwidth cap", resolved.supportFor.inspections.indexOf("bandwidth") !== -1);
    var mapAll = byTool(DATA);
    check("(d) the bandwidth cap's chain of supporting measures is inspections, then the ledger (followed recursively)",
      B.supportChain("bandwidth", mapAll).join(",") === "inspections,ledger", B.supportChain("bandwidth", mapAll).join(","));
    check("(d) the ledger, evaluations and metering need no supporting measure",
      ["ledger", "evaluations", "metering"].every(function (id) { return B.supportChain(id, mapAll).length === 0; }));
    var alone = B.resolveDependencies(["metering", "evaluations"], DATA.interventions);
    check("(d) metering and evaluations pull in nothing", alone.ids.join(",") === "metering,evaluations", alone.ids.join(","));

    // Synthetic, full package: the supporting measures come first.
    var strong = withStrongCap();
    var r = B.buildPackage(strong, METHOD, { priorities: ["verifiability"] });
    check("(d) synthetic: the bandwidth cap (fit 27/7) is selected, inspections (20/7) are not", row(r, "bandwidth").fit.num === 27 && r.selected.join(",") === "ledger,bandwidth", r.selected.join(","));
    check("(d) synthetic: a package with the bandwidth cap runs ledger, inspections, bandwidth cap", ids(r.layers).join(",") === "ledger,inspections,bandwidth", ids(r.layers).join(","));
    check("(d) synthetic: inspections come in as a supporting measure only", layer(r, "inspections") && layer(r, "inspections").role === "supporting");
    check("(d) synthetic: the ledger layer lists inspections among what it supports", layer(r, "ledger").supportFor.indexOf("inspections") !== -1);
    check("(d) synthetic: the chain labels the ledger 'Supporting measure'", B.describeChain(r, strong)[0].label === "Supporting measure");

    // Synthetic: lower the ledger's scores so that it no longer qualifies on fit.
    // It must still come in, with the role "supporting" and a note saying why.
    var altered = withStrongCap();
    var ledger = tool(altered, "ledger");
    BENEFITS.forEach(function (k) { ledger.scores[k].score = 1; });
    var s = B.buildPackage(altered, METHOD, { priorities: ["verifiability"] });
    check("(d) synthetic: a ledger that fails on fit is still added, as a supporting measure",
      layer(s, "ledger") && layer(s, "ledger").role === "supporting" && s.selected.indexOf("ledger") === -1);
    var notes = B.explain(s, altered, METHOD).notes.join(" ");
    check("(d) synthetic: the note says the ledger is needed as a supporting measure", /Chip production ledger is included as a supporting measure, although its fit with the priorities would not select it\./.test(notes), notes);
    check("(d) synthetic: the note gives the reason from the data", notes.indexOf(tool(DATA, "inspections").dependsOnWhy.ledger) !== -1, notes);
  })();

  // ---------- further checks ----------

  // A constraint excludes a mechanism that another mechanism needs. Synthetic: the bandwidth cap is
  // selected on fit and is itself within the low limit (2), while inspections, which it needs, are not.
  (function () {
    var altered = withStrongCap();
    tool(altered, "bandwidth").scores.invasiveness.score = 2;
    var r = B.buildPackage(altered, METHOD, { priorities: ["verifiability"], maxInvasiveness: "low" });
    check("(e) low limit: inspections are above the limit and are not added as a supporting measure", !layer(r, "inspections"));
    var bw = r.excluded.filter(function (e) { return e.id === "bandwidth"; })[0];
    check("(e) low limit: the bandwidth cap (fit above 3.0, invasiveness within the limit) is omitted because of inspections",
      bw && bw.reason === "supportingMeasure" && bw.blockedBy.join(",") === "inspections" && bw.meetsThreshold && row(r, "bandwidth").withinLimit && !layer(r, "bandwidth"));
    check("(e) low limit: evaluations are left out for invasiveness",
      r.excluded.filter(function (e) { return e.id === "evaluations" && e.reason === "invasiveness"; }).length === 1);
    check("(e) low limit: the package is the ledger alone", ids(r.layers).join(",") === "ledger", ids(r.layers).join(","));
    var notes = B.explain(r, altered, METHOD).notes.join(" ");
    check("(e) low limit: the conflict is reported, naming the supporting measure and its invasiveness word",
      notes.indexOf("Interconnect bandwidth cap is left out: its supporting measure, Physical chip inspection, is above the invasiveness limit (Moderate).") !== -1, notes);
    check("(e) low limit: no note says a mechanism above the limit is still needed", !/still needed/.test(notes), notes);
  })();

  // The other side's stance: one trailing-state note per mechanism in the package, whatever the choices.
  (function () {
    var plain = B.buildPackage(DATA, METHOD, {});
    var picky = B.buildPackage(DATA, METHOD, { priorities: ["targeting", "verifiability"], maxInvasiveness: "medium" });
    [plain, picky].forEach(function (r, i) {
      var which = i === 0 ? "no choices" : "priorities and a medium limit";
      check("(f) " + which + ": one trailing-state note per mechanism in the package",
        r.rivalNotes.length === r.layers.length && ids(r.rivalNotes).join(",") === ids(r.layers).join(","), ids(r.rivalNotes).join(","));
    });
    var ledgerNote = plain.rivalNotes.filter(function (n) { return n.id === "ledger"; })[0];
    var ledgerData = tool(DATA, "ledger");
    check("(f) the note repeats the data's trailing-state stance and reason",
      ledgerNote && ledgerNote.stances.join(",") === ledgerData.stances.trailingState.join(",") && ledgerNote.note === ledgerData.why.trailingState);
    check("(f) the setting is one state's law or an agreement between states; anything else is read as an agreement", plain.choices.setting === "states" && B.normaliseChoices({ setting: "rivals" }, METHOD).setting === "states" && B.normaliseChoices({ setting: "national" }, METHOD).setting === "national");
    var none = B.buildPackage(DATA, METHOD, { maxInvasiveness: "low", priorities: [] });
    check("(f) a package with no mechanisms has no notes", none.layers.length === 0 ? none.rivalNotes.length === 0 : true);
  })();

  // Orientation and input handling.
  (function () {
    var burden = METHOD.criteria.filter(function (c) { return c.id === "burden"; })[0];
    var benefit = METHOD.criteria.filter(function (c) { return c.id === "verifiability"; })[0];
    check("(g) orientation: burden 4 becomes 2, detecting violations 4 stays 4", B.orientScore(burden, 4) === 2 && B.orientScore(benefit, 4) === 4);
    var n = B.normaliseChoices({ priorities: ["targeting", "verifiability", "robustness", "burden", "nonsense", "verifiability"] }, METHOD);
    check("(g) at most three priorities are kept, unknown ones dropped", n.priorities.join(",") === "targeting,verifiability,robustness", n.priorities.join(","));
  })();

  // Synthetic: nothing reaches 3.0, so the single best is shown, with a note that it falls short.
  (function () {
    var altered = clone(DATA);
    altered.interventions.forEach(function (iv) {
      iv.dependsOn = [];
      BENEFITS.forEach(function (k) { iv.scores[k].score = 1; });
      iv.scores.burden.score = 5;
      iv.scores.invasiveness.score = 5;
    });
    altered.interventions[1].scores.targeting.score = 2;
    var r = B.buildPackage(altered, METHOD, {});
    check("(h) synthetic: when none qualifies, only the single best is shown", r.noneQualify && ids(r.layers).join(",") === "inspections", ids(r.layers).join(","));
    check("(h) synthetic: the explanation says no option fits well", /No option fits the priorities well/.test(B.explain(r, altered, METHOD).why.join(" ")));
    var none = B.buildPackage(altered, METHOD, { maxInvasiveness: "low" });
    check("(h) synthetic: when every mechanism exceeds the limit, the package is empty and says why",
      none.noneWithinLimit && none.layers.length === 0 && /No mechanism, together with its supporting measures, is within the limit/.test(B.explain(none, altered, METHOD).why.join(" ")));
  })();

  // Real data: every combination of inputs gives a consistent package.
  (function () {
    var critIds = METHOD.criteria.map(function (c) { return c.id; });
    var subsets = [[]];
    critIds.forEach(function (c) {
      subsets.slice().forEach(function (s) { if (s.length < METHOD.builder.maxPicks) { subsets.push(s.concat([c])); } });
    });
    var problems = [];
    var count = 0;
    subsets.forEach(function (p) {
      ["any", "medium", "low"].forEach(function (limit) {
          {
            count++;
            var choices = { priorities: p, maxInvasiveness: limit };
            var r, text;
            try {
              r = B.buildPackage(DATA, METHOD, choices);
              text = B.explain(r, DATA, METHOD);
            } catch (e) {
              problems.push(JSON.stringify(choices) + " threw " + e.message);
              return;
            }
            var present = ids(r.layers);
            r.layers.forEach(function (l, i) {
              var iv = DATA.interventions.filter(function (x) { return x.id === l.id; })[0];
              iv.dependsOn.forEach(function (dep) {
                if (present.indexOf(dep) === -1) { problems.push(JSON.stringify(choices) + ": " + l.id + " is missing " + dep); }
              });
              if (!B.withinInvasivenessLimit(iv, limit, METHOD)) { problems.push(JSON.stringify(choices) + ": " + l.id + " is above the limit but was added"); }
              if (i > 0 && B.dependencyDepth(r.layers[i - 1].id, byTool(DATA)) > B.dependencyDepth(l.id, byTool(DATA))) {
                problems.push(JSON.stringify(choices) + ": layers are not ordered with supporting measures first");
              }
            });
            if (present.length + r.excluded.length !== DATA.interventions.length) { problems.push(JSON.stringify(choices) + ": a mechanism is neither included nor excluded"); }
            if (!text.priorities || !text.why.length) { problems.push(JSON.stringify(choices) + ": empty explanation"); }
            r.excluded.forEach(function (ex) {
              if (ex.reason !== "supportingMeasure") { return; }
              var name = DATA.interventions.filter(function (x) { return x.id === ex.id; })[0].name;
              if (!text.notes.some(function (n) { return n.indexOf(name + " is left out: its supporting measure") === 0; })) {
                problems.push(JSON.stringify(choices) + ": the conflict for " + ex.id + " is not explained");
              }
            });
            if (r.rivalNotes.length !== r.layers.length) { problems.push(JSON.stringify(choices) + ": a mechanism has no note on the other side"); }
          }
      });
    });
    check("(i) all " + count + " input combinations give a consistent package and explanation, and nothing above the limit is ever added",
      problems.length === 0, problems.slice(0, 3).join(" / "));
  })();

  // ---------- (j) the ceiling applies to supporting measures too ----------

  // Synthetic: the conflict is found through an indirect supporting measure.
  // Inspections are made light (within a medium limit), the ledger heavy (5).
  // The bandwidth cap's direct supporting measure is fine, but its chain reaches the ledger.
  (function () {
    var altered = clone(DATA);
    tool(altered, "inspections").scores.invasiveness.score = 3;
    tool(altered, "ledger").scores.invasiveness.score = 5;
    var r = B.buildPackage(altered, METHOD, { maxInvasiveness: "medium" });
    var bw = r.excluded.filter(function (e) { return e.id === "bandwidth"; })[0];
    var insp = r.excluded.filter(function (e) { return e.id === "inspections"; })[0];
    check("(j) synthetic: a candidate whose indirect supporting measure exceeds the ceiling is omitted",
      bw && bw.reason === "supportingMeasure" && bw.blockedBy.join(",") === "ledger" && !layer(r, "bandwidth"), bw && JSON.stringify(bw.blockedBy));
    check("(j) synthetic: so is the mechanism in between (inspections need the ledger)",
      insp && insp.reason === "supportingMeasure" && insp.blockedBy.join(",") === "ledger");
    check("(j) synthetic: the heavy ledger is not added", !layer(r, "ledger"));
    var notes = B.explain(r, altered, METHOD).notes.join(" ");
    check("(j) synthetic: the conflict names the indirect supporting measure and its word",
      notes.indexOf("Interconnect bandwidth cap is left out: its supporting measure, Chip production ledger, is above the invasiveness limit (Heavy).") !== -1, notes);
  })();

  // Synthetic: two supporting measures above the ceiling are both named.
  (function () {
    var altered = clone(DATA);
    tool(altered, "inspections").scores.invasiveness.score = 4;
    tool(altered, "ledger").scores.invasiveness.score = 5;
    var r = B.buildPackage(altered, METHOD, { maxInvasiveness: "medium" });
    var notes = B.explain(r, altered, METHOD).notes.join(" ");
    check("(j) synthetic: with two supporting measures above the ceiling, both are named",
      notes.indexOf("Interconnect bandwidth cap is left out: its supporting measures, Physical chip inspection (Heavy) and Chip production ledger (Heavy), are above the invasiveness limit.") !== -1, notes);
  })();

  // Synthetic: a blocked candidate that also falls short on fit says both.
  (function () {
    var altered = clone(DATA);
    var bw = tool(altered, "bandwidth");
    BENEFITS.forEach(function (k) { bw.scores[k].score = 1; });
    bw.scores.invasiveness.score = 2;
    tool(altered, "inspections").scores.invasiveness.score = 4;
    var r = B.buildPackage(altered, METHOD, { maxInvasiveness: "low" });
    var notes = B.explain(r, altered, METHOD).notes.join(" ");
    check("(j) synthetic: a blocked candidate below the fit threshold is reported with both reasons",
      /Interconnect bandwidth cap is left out: its supporting measure, Physical chip inspection, is above the invasiveness limit \(Heavy\)\. Its overall fit with the priorities is also below 3\.0 out of 5\./.test(notes), notes);
  })();

  // Synthetic: no candidate remains, because every mechanism is light but needs a heavy one.
  (function () {
    var altered = clone(DATA);
    altered.interventions.forEach(function (iv) { iv.dependsOn = iv.id === "inspections" ? [] : ["inspections"]; iv.dependsOnWhy = {}; });
    var r = B.buildPackage(altered, METHOD, { maxInvasiveness: "low" });
    var text = B.explain(r, altered, METHOD);
    check("(j) synthetic: when no candidate remains, the package is empty",
      r.noneWithinLimit && r.layers.length === 0 && r.selected.length === 0, ids(r.layers).join(","));
    check("(j) synthetic: and the explanation says so plainly",
      text.why.join(" ") === "No mechanism, together with its supporting measures, is within the limit on invasiveness for AI labs, so there is no package to show. A higher limit shows more options.", text.why.join(" "));
  })();

  // Real data: whatever the choices, no mechanism in a package is above the ceiling,
  // and every mechanism in a package has its whole chain of supporting measures in it.
  (function () {
    var problems = [];
    var map = byTool(DATA);
    ["any", "medium", "low"].forEach(function (limit) {
      METHOD.criteria.forEach(function (c) {
        var r = B.buildPackage(DATA, METHOD, { priorities: [c.id], maxInvasiveness: limit });
        var present = ids(r.layers);
        r.layers.forEach(function (l) {
          if (!B.withinInvasivenessLimit(map[l.id], limit, METHOD)) { problems.push(limit + "/" + c.id + ": " + l.id + " is above the ceiling"); }
          B.supportChain(l.id, map).forEach(function (dep) {
            if (present.indexOf(dep) === -1) { problems.push(limit + "/" + c.id + ": " + l.id + " lacks " + dep); }
          });
        });
      });
    });
    check("(j) real data: nothing above the ceiling is ever added, and every chain is complete", problems.length === 0, problems.slice(0, 3).join(" / "));
  })();


  // ---------- (k) a rule to verify. Real data. ----------
  (function () {
    var cells = B.ruleCells(DATA);
    check("(k) the rules table has seven rules and a cell for every mechanism",
      Object.keys(cells).length === 7 && Object.keys(cells).every(function (r) { return Object.keys(cells[r]).length === 5; }), JSON.stringify(Object.keys(cells)));
    check("(k) no rule chosen: every mechanism bears on it", DATA.interventions.every(function (iv) { return B.bearsOnRule(iv.id, "any", cells); }));
    check("(k) normaliseChoices keeps a rule id and defaults to 'any'",
      B.normaliseChoices({ rule: "release-gating" }, METHOD).rule === "release-gating" && B.normaliseChoices({}, METHOD).rule === "any");

    var r = B.buildPackage(DATA, METHOD, { rule: "release-gating" });
    check("(k) release gating: evaluations establish part of it; the ledger and metering add evidence",
      ids(r.layers).join(",") === "ledger,evaluations,metering", ids(r.layers).join(","));
    var weak = clone(DATA);
    BENEFITS.forEach(function (k) { tool(weak, "evaluations").scores[k].score = 1; });
    var w = B.buildPackage(weak, METHOD, { rule: "release-gating", priorities: ["verifiability"] });
    check("(k) synthetic: a mechanism that establishes part of the chosen rule is included whatever its fit",
      ids(w.layers).indexOf("evaluations") !== -1 && !w.rows.filter(function (row) { return row.id === "evaluations"; })[0].meetsThreshold, ids(w.layers).join(","));
    check("(k) release gating: the two mechanisms with no bearing are excluded for the rule",
      r.excluded.length === 2 && r.excluded.every(function (ex) { return ex.reason === "rule"; }), JSON.stringify(r.excluded.map(function (ex) { return ex.id + ":" + ex.reason; })));
    var text = B.explain(r, DATA, METHOD);
    check("(k) release gating: the explanation names the rule and the mechanism that verifies it",
      /release gating/.test(text.rule) && /independent capability evaluation establishes at least one objective/.test(text.rule), text.rule);
    check("(k) release gating: a note says why each excluded mechanism is left out",
      text.notes.filter(function (n) { return /no bearing on the chosen rule/.test(n); }).length === 2, text.notes.join(" | "));
    check("(k) release gating: every route is reached (evaluations reach all four)",
      r.blindSpots.missedRoutes.length === 0 && /Every route/.test(text.blindSpots[0]), text.blindSpots[0]);

    var low = B.buildPackage(DATA, METHOD, { rule: "limits-on-ai-improving-ai", maxInvasiveness: "low" });
    check("(k) limits on AI improving AI + low limit: metering alone, which establishes nothing",
      ids(low.layers).join(",") === "metering" && low.coverage.established === 0 && low.coverage.total === 4, ids(low.layers).join(",") + " " + JSON.stringify(low.coverage && low.coverage.established));
    var heavy = clone(DATA);
    heavy.interventions.forEach(function (iv) { iv.scores.invasiveness.score = 5; });
    var none = B.buildPackage(heavy, METHOD, { rule: "release-gating", maxInvasiveness: "low" });
    check("(k) synthetic: when every mechanism that bears on the rule is above the limit, there is no package",
      none.noneWithinLimit && none.coverage === null && /No mechanism that bears on the rule/.test(B.explain(none, heavy, METHOD).why[0]), B.explain(none, heavy, METHOD).why[0]);

    var unknown = B.buildPackage(DATA, METHOD, { rule: "no-such-rule" });
    check("(k) an unknown rule id falls back to 'any'", unknown.choices.rule === "any" && ids(unknown.layers).join(",") === "ledger,evaluations", ids(unknown.layers).join(","));

    var pause = B.buildPackage(DATA, METHOD, { rule: "training-pause" });
    check("(k) training pause, no priority: every mechanism bears on it, so every mechanism is in the package", ids(pause.layers).join(",") === "ledger,evaluations,metering,inspections,bandwidth", ids(pause.layers).join(","));
    var pt = B.explain(pause, DATA, METHOD);
    check("(k) training pause: with evaluations in the package, no route is missed",
      pause.blindSpots.missedRoutes.length === 0, pause.blindSpots.missedRoutes.join(","));
    check("(k) training pause: 'what it asks for' lists each layer once with its two scores",
      pause.asks.length === 5 && pause.asks.every(function (a) { return a.invasiveness >= 1 && a.burden >= 1; }));
    var plain = B.asText(pause, DATA, METHOD);
    check("(k) the plain-text copy names the rule, the mechanisms and the blind spots",
      /Rule to verify: Training pause/.test(plain) && /- Chip production ledger \(supporting measure\)/.test(plain) && /Blind spots:/.test(plain), plain.slice(0, 120));

    // Synthetic: a mechanism whose actors all cooperate gives the "every actor cooperates" sentence.
    var altered = clone(DATA);
    altered.interventions.forEach(function (iv) { Object.keys(iv.stances).forEach(function (a) { iv.stances[a] = ["cooperate"]; }); });
    var calm = B.explain(B.buildPackage(altered, METHOD, {}), altered, METHOD);
    check("(k) synthetic: when every actor cooperates, there is nothing to work around", calm.workarounds.length === 0, JSON.stringify(calm.workarounds));
    check("(k) training pause: who would work around it lists the trailing state with reasons",
      pt.workarounds.some(function (g) { return /trailing/i.test(g.actor) && g.tools.length === 5 && g.tools.every(function (w) { return w.note; }); }),
      JSON.stringify(pt.workarounds.map(function (g) { return g.actor + ":" + g.tools.length; })));
    check("(k) the plain-text copy lists who would work around it", /Who would work around it:/.test(plain) && /trailing state, Chip production ledger/.test(plain), plain.slice(-300));
  })();

  // (l) Objectives: what a package establishes; a proposal to verify; mechanisms chosen by hand.
  (function () {
    var cell = B.toolsInCell("Chip production ledger (if every new chip is registered when it is made); Cloud workload metering", DATA);
    check("(l) a cell of the objectives table gives mechanisms and their notes",
      cell.length === 2 && cell[0].id === "ledger" && /registered/.test(cell[0].note) && cell[1].id === "metering" && cell[1].note === "", JSON.stringify(cell));
    check("(l) every rule has objectives, each row with five cells",
      DATA.rules.items.every(function (r) { var rows = B.objectivesFor(DATA, r.id); return rows.length > 0 && rows.every(function (row) { return row.length === 5; }); }));

    var cells = B.ruleCells(DATA);
    check("(l) which mechanisms bear on a rule is read from the objectives: establishes, only supports, or neither",
      cells["training-pause"].ledger === "Verifies" && cells["training-pause"].evaluations === "Helps" && cells["release-gating"].inspections === "\u2014" &&
      cells["approved-training"].inspections === "Helps" && DATA.rules.rows.every(function (row) { return row.length === 3; }), JSON.stringify(cells["training-pause"]));

    var all = DATA.interventions.map(function (iv) { return iv.id; });
    var pause = B.coverage(DATA, ["training-pause"], all);
    check("(l) training pause, every mechanism: three of five established; both kinds of completeness stay open",
      pause.established === 3 && pause.total === 5 && pause.openKinds.join("|") === "Completeness at declared sites|Completeness elsewhere", pause.established + "/" + pause.total + " " + pause.openKinds.join("|"));
    var gate = B.coverage(DATA, ["release-gating"], ["evaluations"]);
    check("(l) release gating, evaluations alone: one of four established, and the mechanisms that would add evidence are listed",
      gate.established === 1 && gate.total === 4 && gate.rules[0].objectives[0].status === "open" && gate.rules[0].objectives[0].couldSupport.length === 2, JSON.stringify(gate.rules[0].objectives[0]));
    var bare = B.coverage(DATA, ["compute-cap"], ["inspections"]);
    check("(l) compute cap, inspections alone: nothing established, the inventory only supported",
      bare.established === 0 && bare.rules[0].objectives[0].status === "supported" && bare.rules[0].objectives[0].couldEstablish[0].id === "ledger", JSON.stringify(bare.rules[0].objectives[0]));

    var proposals = B.proposalList(DATA);
    check("(l) the proposals are read from the rules table, in the order of the ranking table",
      proposals.map(function (p) { return p.name; }).join("|") === DATA.ranking.header.slice(1).join("|") && proposals[0].rules.join(",") === "compute-cap,approved-training,chip-production-cap" && proposals[0].main.join(",") === "compute-cap,approved-training",
      JSON.stringify(proposals.map(function (p) { return p.id + ":" + p.rules.join("+"); })));
    var both = B.buildPackage(DATA, METHOD, { proposal: proposals[0].id, rule: "release-gating" });
    check("(l) rules ticked that are not a proposal's rules: the rules decide and the proposal's name is dropped",
      both.choices.proposal === "any" && both.scope.ruleIds.join(",") === "release-gating", JSON.stringify(both.scope.ruleIds));
    var miri = B.buildPackage(DATA, METHOD, { proposal: proposals[0].id });
    check("(l) a proposal to verify: its rules are the scope",
      miri.choices.rule === "any" && miri.scope.ruleIds.join(",") === "compute-cap,approved-training,chip-production-cap" && miri.coverage.rules.length === 3, JSON.stringify(miri.scope.ruleIds));
    check("(l) a proposal to verify: every mechanism that establishes part of one of its rules is in the package",
      miri.rows.filter(function (r) { return r.establishes && r.feasible; }).every(function (r) { return ids(miri.layers).indexOf(r.id) !== -1; }), ids(miri.layers).join(","));
    check("(l) a proposal to verify: the explanation names the proposal and its rules",
      /For the proposal to verify \(MIRI agreement\), which imposes compute cap and approved training and also contains chip production cap/.test(B.explain(miri, DATA, METHOD).rule), B.explain(miri, DATA, METHOD).rule);
    var miriA = B.assessment(miri, DATA, METHOD);
    check("(l) a proposal with main limits and other pacing rules: a second count for its main limits alone",
      miriA.mainCounts && miriA.mainCounts.total === 10 && miriA.counts.total === 15 && miriA.mainCounts.established <= miriA.counts.established &&
      /For its main limits alone: \d+ of 10 established/.test(B.asText(miri, DATA, METHOD)) && B.assessment(B.buildPackage(DATA, METHOD, { rule: "compute-cap" }), DATA, METHOD).mainCounts === null,
      JSON.stringify(miriA.mainCounts));
    check("(l) an unknown proposal id falls back to 'any'", B.buildPackage(DATA, METHOD, { proposal: "no-such-proposal" }).choices.proposal === "any");
    var open = B.buildPackage(DATA, METHOD, {});
    check("(l) nothing chosen to verify: coverage is reported for every rule", open.coverage.rules.length === DATA.rules.items.length && !open.scope.filter);

    var hand = B.buildPackage(DATA, METHOD, { tools: ["bandwidth", "nonsense"], maxInvasiveness: "low", rule: "release-gating" });
    check("(l) mechanisms chosen by hand replace the selection rules; supporting measures are still added",
      hand.manual && ids(hand.layers).join(",") === "ledger,inspections,bandwidth" && layer(hand, "bandwidth").role === "chosen" && layer(hand, "ledger").role === "supporting", ids(hand.layers).join(","));
    var handText = B.explain(hand, DATA, METHOD);
    check("(l) mechanisms chosen by hand: the explanation says so and names the supporting measures",
      /chosen by hand/.test(handText.priorities) && handText.why.length === 2 && handText.givesUp === "" && handText.notes.length === 0, handText.priorities + " " + handText.why.join(" "));
    check("(l) mechanisms chosen by hand: coverage is still for what was asked to be verified",
      hand.coverage.rules.length === 1 && hand.coverage.rules[0].id === "release-gating" && hand.coverage.established === 0, JSON.stringify(hand.coverage.established));
    check("(l) an empty list of mechanisms is not a choice by hand", !B.buildPackage(DATA, METHOD, { tools: [] }).manual);
    var plain = B.asText(miri, DATA, METHOD);
    check("(l) the plain-text copy names the proposal and lists what the package establishes",
      /Proposal to verify: MIRI agreement \(rules: Compute cap, Approved training, Chip production cap\)/.test(plain) && /what can and cannot be verified\?/.test(plain) && /- Established: /.test(plain) && /Stays open: /.test(plain), plain.slice(0, 200));
    check("(l) the plain-text copy of a package chosen by hand says so", /Mechanisms chosen by hand\./.test(B.asText(hand, DATA, METHOD)));
  })();

  // (m) Several rules; limits and conditions; what the choices cost.
  (function () {
    var two = B.buildPackage(DATA, METHOD, { rules: ["release-gating", "compute-cap", "nonsense"] });
    check("(m) several rules ticked: they are the scope, in the order of the rules table; unknown ids are dropped",
      two.scope.ruleIds.join(",") === "compute-cap,release-gating" && two.choices.rule === "any" && two.choices.proposal === "any" && two.coverage.rules.length === 2, JSON.stringify(two.scope.ruleIds));
    check("(m) several rules ticked: the explanation names them",
      /^For the rules to verify \(compute cap and release gating\)/.test(B.explain(two, DATA, METHOD).rule), B.explain(two, DATA, METHOD).rule);
    var asMiri = B.buildPackage(DATA, METHOD, { rules: ["approved-training", "compute-cap", "chip-production-cap"], proposal: "miri-agreement" });
    check("(m) rules ticked that are exactly a proposal's rules keep its name", asMiri.choices.proposal === "miri-agreement" && asMiri.scope.proposal.name === "MIRI agreement");
    check("(m) one rule given as 'rule' or in 'rules' is the same choice",
      ids(B.buildPackage(DATA, METHOD, { rule: "release-gating" }).layers).join(",") === ids(B.buildPackage(DATA, METHOD, { rules: ["release-gating"] }).layers).join(","));

    var none = B.buildPackage(DATA, METHOD, { rule: "training-pause" });
    check("(m) no limit, no priority: nothing is lost against all the mechanisms on the site", none.cost.lost.length === 0 && B.explain(none, DATA, METHOD).cost === null);

    var low = B.buildPackage(DATA, METHOD, { rule: "training-pause", maxInvasiveness: "low" });
    var lowText = B.explain(low, DATA, METHOD);
    check("(m) a limit has a cost: fewer parts established than with all the mechanisms, each lost part naming the mechanism that would restore it",
      low.coverage.established < low.cost.established && low.cost.lost.length > 0 &&
      low.cost.lost.every(function (l) { return l.tools.length > 0; }) && lowText.cost && /All the mechanisms on the site together establish 3 of 5 objectives/.test(lowText.cost.lead),
      low.coverage.established + " vs " + low.cost.established + "; " + JSON.stringify(low.cost.lost.map(function (l) { return l.text.slice(0, 30) + ":" + l.tools.map(function (x) { return x.id + "/" + x.reason; }).join("+"); })));
    check("(m) the cost says why each mechanism is left out", lowText.cost.items.every(function (c) { return /left out: /.test(c.because); }), lowText.cost.items.map(function (c) { return c.because; }).join(" | "));
    check("(m) the plain-text copy carries the cost", /What these choices cost:/.test(B.asText(low, DATA, METHOD)));

    // The burden limit works like the invasiveness limit, including through supporting measures.
    var heavyTool = DATA.interventions.filter(function (iv) { return iv.scores.burden.score > METHOD.builder.invasivenessLimits.low; })[0];
    var light = B.buildPackage(DATA, METHOD, { maxBurden: "low" });
    check("(m) a burden limit leaves out every mechanism above it", !heavyTool || ids(light.layers).indexOf(heavyTool.id) === -1, ids(light.layers).join(","));
    check("(m) no mechanism in a package breaks a limit that was set",
      light.layers.every(function (l) { return B.violations(DATA.interventions.filter(function (iv) { return iv.id === l.id; })[0], light.choices, METHOD, DATA).length === 0; }));
    var burdened = clone(DATA);
    // Burdens set here: the ledger 5, inspections 4 (both above a medium limit), the others within it.
    var burdens = { ledger: 5, inspections: 4, evaluations: 3, bandwidth: 3, metering: 2 };
    burdened.interventions.forEach(function (iv) { iv.scores.burden.score = burdens[iv.id]; if (iv.id === "ledger") { iv.scores.invasiveness.score = 1; } });
    var chain = B.buildPackage(burdened, METHOD, { maxBurden: "medium" });
    var chainEx = chain.excluded.filter(function (ex) { return ex.id === "bandwidth"; })[0];
    check("(m) synthetic: a supporting measure above the burden limit takes the mechanism that needs it out, and the note says so",
      ids(chain.layers).indexOf("ledger") === -1 && chainEx && chainEx.reason === "supportingMeasure" && chainEx.blockedWhy.ledger.join() === "burden" &&
      B.explain(chain, burdened, METHOD).notes.some(function (n) { return /Interconnect bandwidth cap is left out: its supporting measure, Physical chip inspection, is left out \(its burden on government/.test(n); }),
      B.explain(chain, burdened, METHOD).notes.join(" | "));

    // Conditions, read from the table of what each mechanism requires.
    var req = B.requirementsOf(DATA, DATA.interventions[0]);
    check("(m) what each mechanism requires is read from its table", req.available === "Now" && ["Yes", "Partly", "No"].indexOf(req.national) !== -1 && ["Yes", "Partly", "No"].indexOf(req.cooperation) !== -1, JSON.stringify(req));
    var national = B.buildPackage(DATA, METHOD, { must: ["national", "nonsense"] });
    check("(m) 'works under one state's law alone' leaves out every mechanism whose table says No, and those that need one",
      national.choices.must.join() === "national" && national.layers.every(function (l) {
        return B.requirementsOf(DATA, DATA.interventions.filter(function (iv) { return iv.id === l.id; })[0]).national !== "No"; }), ids(national.layers).join(","));
    var alone = B.buildPackage(DATA, METHOD, { must: ["unilateral"] });
    check("(m) 'does not need the cooperation of the state being verified' leaves out every mechanism whose table says Yes",
      alone.layers.length > 0 && alone.layers.every(function (l) {
        return B.requirementsOf(DATA, DATA.interventions.filter(function (iv) { return iv.id === l.id; })[0]).cooperation !== "Yes"; }), ids(alone.layers).join(","));
    var later = clone(DATA);
    later.requirements.rows[0][1] = "In 1–3 years";
    var now = B.buildPackage(later, METHOD, { must: ["now"] });
    check("(m) synthetic: 'available now' leaves out a mechanism that is not, with the reason in a note",
      ids(now.layers).indexOf("ledger") === -1 && B.explain(now, later, METHOD).notes.some(function (n) { return /Chip production ledger is left out: it is not available now\./.test(n); }),
      B.explain(now, later, METHOD).notes.join(" | "));
    var strict = B.buildPackage(DATA, METHOD, { rule: "release-gating", must: ["unilateral"], maxBurden: "low" });
    check("(m) limits and conditions that leave no mechanism: no package, and the explanation says which kind of choice to relax",
      !strict.noneWithinLimit || /limits and conditions selected/.test(B.explain(strict, DATA, METHOD).why[0]), JSON.stringify(ids(strict.layers)));

    var picky = B.buildPackage(DATA, METHOD, { rule: "training-pause", priorities: ["invasiveness"] });
    check("(m) with a priority picked, mechanisms that establish a part stay in whatever their fit, and the others need the fit",
      picky.rows.filter(function (r) { return r.establishes; }).every(function (r) { return ids(picky.layers).indexOf(r.id) !== -1; }) &&
      picky.rows.filter(function (r) { return !r.establishes && !r.meetsThreshold; }).every(function (r) { return picky.selected.indexOf(r.id) === -1; }), ids(picky.layers).join(","));
  })();

  // (n) Packages compared on four dimensions, with weights.
  (function () {
    var scope = B.scopeOf(DATA, B.normaliseChoices({ rules: ["training-pause"] }, METHOD));
    var cmp = B.comparePackages(DATA, scope, "states", [2, 2, 2, 2]);
    var dims = B.DIMENSIONS;
    function beats(a, b) {
      return dims.every(function (d) { return a.values[d] >= b.values[d] - 1e-9; }) && dims.some(function (d) { return a.values[d] > b.values[d] + 1e-9; });
    }
    var all = B.candidatePackages(DATA, scope, "states");
    check("(n) every candidate package contains the supporting measures its mechanisms require",
      all.length > 0 && all.every(function (ids) { return (ids.indexOf("bandwidth") === -1 || ids.indexOf("inspections") !== -1) && (ids.indexOf("inspections") === -1 || ids.indexOf("ledger") !== -1); }), String(all.length));
    check("(n) no package kept is beaten by another candidate on all four dimensions",
      cmp.frontier.length > 0 && cmp.frontier.every(function (c) { return !all.some(function (ids) { return beats(B.measure(DATA, scope.ruleIds, ids, "states"), c); }); }), String(cmp.frontier.length));
    check("(n) every candidate left out is beaten, or equalled by a smaller package",
      all.every(function (ids) {
        var c = B.measure(DATA, scope.ruleIds, ids, "states");
        return cmp.frontier.some(function (f) { return f.ids.join() === ids.join() || dims.every(function (d) { return f.values[d] >= c.values[d] - 1e-9; }); });
      }));
    var shares = cmp.frontier.reduce(function (s, c) { return s + c.share; }, 0);
    check("(n) the shares of weights for which each package comes first add up to one", Math.abs(shares - 1) < 1e-9, String(shares));
    check("(n) the package shown is one of those kept", cmp.frontier.indexOf(cmp.winner) !== -1);
    var forAssurance = B.comparePackages(DATA, scope, "states", [4, 0, 0, 0]).winner;
    check("(n) all the weight on assurance: the package with the most assurance comes first",
      cmp.frontier.every(function (c) { return forAssurance.values.assurance >= c.values.assurance - 1e-9; }), forAssurance.ids.join(","));
    var forAccess = B.comparePackages(DATA, scope, "states", [0, 4, 0, 0]).winner;
    check("(n) all the weight on intrusiveness: the least intrusive package comes first",
      cmp.frontier.every(function (c) { return forAccess.invasiveness <= c.invasiveness; }), forAccess.ids.join(","));
    check("(n) no weight at all is read as equal weights", B.comparePackages(DATA, scope, "states", [0, 0, 0, 0]).winner.ids.join() === B.comparePackages(DATA, scope, "states", [1, 1, 1, 1]).winner.ids.join());
    var m = B.measure(DATA, ["training-pause"], ["ledger", "inspections", "bandwidth"], "states");
    check("(n) assurance counts an objective established as one and an objective only supported as half",
      m.established === 3 && Math.abs(m.values.assurance - (m.established + 0.5 * m.supported) / m.total) < 1e-9, JSON.stringify(m.values));
    var national = B.measure(DATA, ["compute-cap"], ["ledger"], "national"), states = B.measure(DATA, ["compute-cap"], ["ledger"], "states");
    check("(n) under one state's law, a mechanism that works only partly there is less feasible", national.feasibility < states.feasibility, national.feasibility + " vs " + states.feasibility);
    var built = B.buildPackage(DATA, METHOD, { rules: ["training-pause"], weights: [4, 0, 0, 0] });
    check("(n) with weights, the package built is the one that comes first, and the explanation says so",
      built.optimised && ids(built.layers).slice().sort().join() === forAssurance.ids.slice().sort().join() && /scores highest for these weights/.test(B.explain(built, DATA, METHOD).why.join(" ")), ids(built.layers).join(","));
    check("(n) mechanisms ticked by hand take precedence over the weights", B.buildPackage(DATA, METHOD, { rules: ["training-pause"], weights: [4, 0, 0, 0], tools: ["metering"] }).manual === true);
    check("(n) weights that are not four numbers in range are ignored", B.normaliseChoices({ weights: [1, 2, 9, 0] }, METHOD).weights === null && B.normaliseChoices({ weights: [1, 2] }, METHOD).weights === null);
    check("(n) the plain-text copy lists the packages kept", /Packages that no other package beats:/.test(B.asText(built, DATA, METHOD)) && /Weights: assurance 4/.test(B.asText(built, DATA, METHOD)));
  })();

  // ---------- (o) the assessment on the package page ----------
  (function () {
    var built = B.buildPackage(DATA, METHOD, { rules: ["training-pause"], weights: [2, 2, 2, 2] });
    var a = B.assessment(built, DATA, METHOD);
    check("(o) the counts on the assessment are those of the coverage, and add up",
      a.counts.established === built.coverage.established && a.counts.established + a.counts.supported + a.counts.open === a.counts.total, JSON.stringify(a.counts));
    check("(o) every objective that is not established is listed as a gap", a.gaps.length === a.counts.supported + a.counts.open, String(a.gaps.length));
    check("(o) a gap is either closed by another mechanism on the site or open under every package",
      a.gaps.every(function (g) { return g.everyPackage === (g.wouldEstablish.length === 0); }) && a.unresolved.length + a.closable.length === a.gaps.length);
    var gating = B.assessment(B.buildPackage(DATA, METHOD, { rules: ["release-gating"], weights: [4, 0, 0, 0] }), DATA, METHOD);
    var allIds = DATA.interventions.map(function (iv) { return iv.id; });
    var withAll = B.coverage(DATA, ["release-gating"], allIds);
    check("(o) what stays unestablished under every package is what all the mechanisms together do not establish (real data)",
      gating.unresolved.length === withAll.total - withAll.established, gating.unresolved.length + " vs " + (withAll.total - withAll.established));
    check("(o) the mechanisms named for intrusiveness and cost are in the package and carry the highest score",
      a.intrusiveness.by.length > 0 && a.cost.by.length > 0 && a.intrusiveness.by.concat(a.cost.by).every(function (id) { return a.ids.indexOf(id) !== -1; }));
    check("(o) the asks are grouped by party, and every item comes from a mechanism in the package",
      a.asks.length === DATA.asks.header.length - 1 && a.asks.every(function (g) { return g.items.every(function (it) { return a.ids.indexOf(it.id) !== -1; }); }));
    var onlyLedger = B.asksOf(DATA, ["ledger"]);
    check("(o) the asks of one mechanism are its row of the table, item by item (real data)",
      onlyLedger.map(function (g) { return g.items.map(function (it) { return it.text; }).join("; "); }).join(" | ") === DATA.asks.rows[0].slice(1).join(" | "));
    check("(o) the first sentence states the counts", a.means[0].indexOf(String(a.counts.established)) !== -1 && /Training pause/.test(a.means[0]), a.means[0]);
    check("(o) a supporting measure is listed as a prerequisite of the mechanism that needs it",
      a.prerequisites.every(function (p) { return a.ids.indexOf(p.id) !== -1 && a.ids.indexOf(p.needs) !== -1; }));
    var alt = B.alternatives(built, DATA);
    check("(o) the less intrusive alternative asks for less access than the package shown, and is one of the packages kept",
      !alt.less || (alt.less.pack.invasiveness < alt.shown.invasiveness && alt.frontier.indexOf(alt.less.pack) !== -1));
    check("(o) the higher-assurance alternative has the most assurance of the packages kept",
      !alt.more || alt.frontier.every(function (c) { return alt.more.pack.values.assurance >= c.values.assurance - 1e-9; }));
    check("(o) an alternative that removes mechanisms never raises an objective's status",
      !alt.less || alt.less.added.length > 0 || alt.less.changes.every(function (c) { return c.to !== "established" && !(c.from === "open" && c.to === "supported"); }));
    check("(o) the changes listed for an alternative are the objectives whose status differs",
      !alt.more || alt.more.changes.length === B.changesBetween(DATA, ["training-pause"], alt.shown.ids, alt.more.pack.ids).length);
    check("(o) no alternatives are offered when the mechanisms are picked by hand",
      B.alternatives(B.buildPackage(DATA, METHOD, { rules: ["training-pause"], weights: [2, 2, 2, 2], tools: ["metering"] }), DATA) === null);
    var copy = B.asText(built, DATA, METHOD);
    check("(o) the plain-text copy follows the page: assessment, coverage, asks by party, alternatives, implications",
      ["Assessment:", "What this means for the agreement:", "Pacing rules split into verification objectives: what can and cannot be verified?", "What implementation requires:", "Governments:", "Alternative packages:", "Implications for the agreement:"]
        .every(function (s, i, list) { return copy.indexOf(s) !== -1 && (i === 0 || copy.indexOf(s) > copy.indexOf(list[i - 1])); }), copy.slice(0, 160));
    var legacy = B.assessment(B.buildPackage(DATA, METHOD, { rules: ["compute-cap"] }), DATA, METHOD);
    check("(o) an address without weights still gets an assessment", legacy.counts.total > 0 && legacy.means.length > 0);
  })();

  // ---------- report ----------
  var failed = results.filter(function (r) { return !r.pass; });
  if (inNode) {
    results.forEach(function (r) { console.log((r.pass ? "PASS  " : "FAIL  ") + r.name + (r.pass || !r.detail ? "" : "  [" + r.detail + "]")); });
    console.log("\n" + (results.length - failed.length) + " of " + results.length + " checks passed.");
    process.exitCode = failed.length ? 1 : 0;
  } else {
    root.PACING_TEST_RESULTS = results;
  }
})(typeof window !== "undefined" ? window : globalThis);
