// Pacing explorer: package-builder logic.
//
// Pure functions only: nothing here touches the page. The same file runs in the
// browser (as window.PacingBuilder) and in Node (for js/builder.tests.js).
//
// The rules, in order (also shown to users under "How this was worked out"):
//   1. Weights      every criterion counts 1; each criterion the user picked counts 3.
//   2. Orientation  burden and invasiveness are used as 6 - score, so higher is always better.
//   3. Fit          fit = sum(weight x oriented score) / sum(weights), on a 1 to 5 scale.
//   4. Constraints  the invasiveness ceiling applies to each candidate together with its
//                   full chain of supporting measures (dependsOn, followed recursively).
//                   If any mechanism in that chain is above the ceiling, the candidate is left
//                   out, and the explanation names the supporting measure that caused it.
//                   If a rule to verify is chosen, a mechanism with no bearing on that rule
//                   (a "—" cell in the rules-by-tools table, data.rules) is left out too.
//                   Supporting measures are still added whatever their cell says.
//   5. Selection    every remaining mechanism with fit >= 3.0 is included. If none
//                   qualifies, the single best remaining mechanism is included, with a note
//                   that it falls short. If no mechanism remains, there is no package.
//   6. Dependencies anything an included mechanism depends on is added as a supporting
//                   measure. By rule 4, it is never above the ceiling.
//   7. Layout       layers are ordered with supporting measures first, then in card order.
//   8. Other side   for each mechanism in the package, the trailing state's expected stance
//                   and reason are listed (always, whatever the other choices).
//   9. Wording      the explanation is generated from templates and the scores only.
//  10. Blind spots  the routes to more capable AI (data/method.js "routes") that no mechanism in
//                   the package reaches ("routes" field of each mechanism), and, listed
//                   separately by actor, every actor expected to circumvent or undermine
//                   any mechanism in it, with the reason from the mechanism page (this list absorbs
//                   rule 8, which the pages no longer show on its own).
//  11. Asks         for each mechanism in the package, its invasiveness and burden words.
//
// The numbers (1, 3, 3.0, the invasiveness limits) live in data/method.js.

(function (root) {
  "use strict";

  // ---------- small helpers ----------

  function byId(interventions) {
    var map = {};
    interventions.forEach(function (iv) { map[iv.id] = iv; });
    return map;
  }

  function criterionById(method, id) {
    for (var i = 0; i < method.criteria.length; i++) {
      if (method.criteria[i].id === id) { return method.criteria[i]; }
    }
    return null;
  }

  function joinList(items) {
    if (items.length === 0) { return ""; }
    if (items.length === 1) { return items[0]; }
    return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
  }

  // "Chip production ledger" -> "the chip production ledger", for use inside a sentence.
  function inText(iv) { return "the " + iv.name.charAt(0).toLowerCase() + iv.name.slice(1); }

  function formatFit(fit) { return fit.value.toFixed(2); }

  // ---------- rules 1 to 3: weights, orientation, fit ----------

  function computeWeights(priorities, method) {
    var weights = {};
    method.criteria.forEach(function (c) {
      weights[c.id] = priorities.indexOf(c.id) !== -1 ? method.builder.pickedWeight : method.builder.baseWeight;
    });
    return weights;
  }

  // Higher is always better after orientation.
  function orientScore(criterion, score) {
    return criterion.kind === "cost" ? 6 - score : score;
  }

  function wordFor(criterion, score, method) {
    return method.words[criterion.kind][score - 1];
  }

  function computeFit(intervention, weights, method) {
    var num = 0;
    var den = 0;
    var terms = method.criteria.map(function (c) {
      var raw = intervention.scores[c.id].score;
      var oriented = orientScore(c, raw);
      var weight = weights[c.id];
      num += weight * oriented;
      den += weight;
      return { id: c.id, weight: weight, raw: raw, oriented: oriented, product: weight * oriented };
    });
    return { num: num, den: den, value: num / den, terms: terms };
  }

  // Compared as whole numbers (num >= threshold x den) so 3.0 means exactly 3.0.
  function meetsThreshold(fit, method) {
    return fit.num >= method.builder.threshold * fit.den - 1e-9;
  }

  // ---------- rule 4: constraints ----------

  // Which mechanisms bear on each rule, as {ruleId: {toolId: "Verifies" | "Helps" | "—"}}, read
  // from the tables of what must be established: "Verifies" if the mechanism establishes at
  // least one part of the rule, "Helps" if it only supports one, "—" if neither. The
  // builder offers every rule, whether or not the page's summary shows it.
  function ruleCells(data) {
    var out = {};
    ((data.rules && data.rules.items) || []).forEach(function (rule) {
      var cells = out[rule.id] = {};
      data.interventions.forEach(function (iv) { cells[iv.id] = "\u2014"; });
      var rows = objectivesFor(data, rule.id);
      rows.forEach(function (row) { toolsInCell(row[3], data).forEach(function (x) { cells[x.id] = "Helps"; }); });
      rows.forEach(function (row) { toolsInCell(row[2], data).forEach(function (x) { cells[x.id] = "Verifies"; }); });
    });
    return out;
  }

  function ruleById(data, id) {
    return ((data.rules && data.rules.items) || []).filter(function (r) { return r.id === id; })[0] || null;
  }

  // "—" means the mechanism has no bearing on the rule. No rule chosen: everything bears.
  function bearsOnRule(toolId, ruleId, cells) {
    if (!ruleId || ruleId === "any" || !cells[ruleId]) { return true; }
    var cell = cells[ruleId][toolId];
    return cell !== undefined && cell !== "\u2014";
  }

  // ---------- what must be established to verify a rule ----------

  // A cell of an objectives table names mechanisms by name, each with an optional note in
  // brackets, separated by "; ". Returns [{id, note}].
  function toolsInCell(cell, data) {
    var out = [];
    if (!cell || cell === "\u2014") { return out; }
    cell.split("; ").forEach(function (item) {
      data.interventions.forEach(function (iv) {
        if (item === iv.name) { out.push({ id: iv.id, note: "" }); }
        else if (item.indexOf(iv.name + " (") === 0 && item.charAt(item.length - 1) === ")") {
          out.push({ id: iv.id, note: item.slice(iv.name.length + 2, -1) });
        }
      });
    });
    return out;
  }

  function objectivesFor(data, ruleId) {
    var list = (data.objectives && data.objectives.rules) || [];
    var entry = list.filter(function (r) { return r.rule === ruleId; })[0];
    return entry ? entry.rows : [];
  }

  // The proposals are stored one record each (data.proposalRecords). The tables that the site
  // and the builder read are built from the records here, once, when a page loads. Adding a
  // proposal means adding one record.
  function expandProposals(data) {
    var recs = data.proposalRecords;
    if (!recs || data.rules.rows) { return data; }
    function cell(list) { return list.length ? list.join("; ") : "\u2014"; }
    function holders(ruleId, key) {
      return cell(recs.filter(function (r) { return r.rules[key].indexOf(ruleId) !== -1; }).map(function (r) { return r.name; }));
    }
    data.proposals.items = recs.map(function (r) { return r.description; });
    data.proposals.filters.rows = recs.map(function (r) { return [r.name].concat(r.filters); });
    // "strategic" and "chart" are optional: neither is shown on the site at present.
    data.proposals.strategic.rows = recs.filter(function (r) { return r.strategic; }).map(function (r) { return [r.name].concat(r.strategic); });
    data.proposals.map.points = recs.filter(function (r) { return r.chart; }).map(function (r) { return { name: r.name, slow: r.chart.slow, scope: r.chart.scope }; });
    data.ranking.summary.rows = recs.map(function (r) {
      return [r.name, r.says.map(function (pair) { return pair.length > 1 && pair[1] ? pair[0] + " \u2192 " + pair[1] : pair[0]; }).join("; ")];
    });
    data.ranking.header = [data.ranking.header[0]].concat(recs.map(function (r) { return r.name; }));
    data.ranking.rows = data.interventions.map(function (iv) {
      return [iv.name].concat(recs.map(function (r) { return r.mechanisms[iv.id] || "\u2014"; }));
    });
    data.rules.rows = data.rules.items.map(function (item) { return [item.name, item.text, holders(item.id, "main")]; });
    data.rules.also.rows = data.rules.items.map(function (item) { return [item.name, holders(item.id, "also")]; });
    return data;
  }

  // The proposals, read from the rules table: its third column gives a proposal's main limits,
  // and the second table (rules.also) the pacing rules it also contains. In the order of the
  // ranking table's columns. Each has an id made from its name, the ids of all its pacing
  // rules (in the order of the rules table) and, in "main", those that are its main limits.
  function slug(name) { return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }
  function proposalList(data) {
    var rules = data.rules || { rows: [], items: [] };
    var also = (rules.also && rules.also.rows) || [];
    var byName = {}, mainByName = {};
    var order = ((data.ranking && data.ranking.header) || []).slice(1);
    function add(cell, id, isMain) {
      if (!cell || cell === "\u2014") { return; }
      cell.split("; ").forEach(function (name) {
        if (!byName[name]) { byName[name] = []; mainByName[name] = []; if (order.indexOf(name) === -1) { order.push(name); } }
        if (byName[name].indexOf(id) === -1) { byName[name].push(id); }
        if (isMain) { mainByName[name].push(id); }
      });
    }
    rules.items.forEach(function (item, i) {
      if (rules.rows[i]) { add(rules.rows[i][2], item.id, true); }
      if (also[i]) { add(also[i][1], item.id, false); }
    });
    return order.filter(function (name) { return byName[name]; }).map(function (name) {
      return { id: slug(name), name: name, rules: byName[name], main: mainByName[name] };
    });
  }
  function proposalById(data, id) {
    return proposalList(data).filter(function (p) { return p.id === id; })[0] || null;
  }

  // What the choices ask to verify: the rules ticked, or the rules of a proposal, or
  // (nothing chosen) every rule. A proposal is kept as the name of the selection only when
  // the rules ticked are exactly its rules. "filter" says whether mechanisms with no bearing
  // are left out.
  function scopeOf(data, choices) {
    var all = ((data.rules && data.rules.items) || []).map(function (r) { return r.id; });
    var ticked = all.filter(function (id) { return (choices.rules || []).indexOf(id) !== -1 || choices.rule === id; });
    var proposal = choices.proposal && choices.proposal !== "any" ? proposalById(data, choices.proposal) : null;
    if (ticked.length) {
      var same = proposal && proposal.rules.length === ticked.length && proposal.rules.every(function (id) { return ticked.indexOf(id) !== -1; });
      return { proposal: same ? proposal : null, rule: ticked.length === 1 && !same ? ruleById(data, ticked[0]) : null, ruleIds: ticked, filter: true };
    }
    if (proposal) { return { proposal: proposal, rule: null, ruleIds: proposal.rules.slice(), filter: true }; }
    return { proposal: null, rule: null, ruleIds: all, filter: false };
  }

  // ---------- limits and conditions ----------

  // What each mechanism requires, from the table of that name: whether it is available now,
  // whether it works under one state's law alone, and whether it needs the cooperation
  // of the state being verified.
  var MUST = ["now", "national", "unilateral"];
  function requirementsOf(data, iv) {
    var rows = (data.requirements && data.requirements.rows) || [];
    var row = rows.filter(function (r) { return r[0] === iv.name; })[0];
    return row ? { available: row[1], national: row[2], cooperation: row[3], acts: row[4] } : { available: "Now", national: "Yes", cooperation: "No", acts: "" };
  }

  // The limits and conditions a mechanism breaks, by name: "invasiveness", "burden" (scores
  // above the chosen limit), "now", "national", "unilateral" (conditions asked for).
  function violations(iv, choices, method, data) {
    var out = [];
    if (!withinInvasivenessLimit(iv, choices.maxInvasiveness, method)) { out.push("invasiveness"); }
    var limit = method.builder.invasivenessLimits[choices.maxBurden];
    if (typeof limit === "number" && iv.scores.burden.score > limit) { out.push("burden"); }
    var req = requirementsOf(data, iv);
    var must = choices.must || [];
    if (must.indexOf("now") !== -1 && req.available !== "Now") { out.push("now"); }
    if (must.indexOf("national") !== -1 && req.national === "No") { out.push("national"); }
    if (must.indexOf("unilateral") !== -1 && req.cooperation === "Yes") { out.push("unilateral"); }
    return out;
  }

  // For each rule, each thing that must be established and where a set of mechanisms leaves it:
  // "established" (a mechanism in the set can establish it), "supported" (a mechanism in the set
  // supplies evidence only) or "open". Mechanisms outside the set that would establish or
  // support it are listed, so that a reader can see what adding one would change.
  function coverage(data, ruleIds, toolIds) {
    var has = {};
    toolIds.forEach(function (id) { has[id] = true; });
    function inSet(t) { return has[t.id]; }
    function notInSet(t) { return !has[t.id]; }
    var total = 0, established = 0, openKinds = [];
    var rules = ruleIds.map(function (rid) {
      var rule = ruleById(data, rid);
      var done = 0;
      var objectives = objectivesFor(data, rid).map(function (row) {
        var est = toolsInCell(row[2], data), sup = toolsInCell(row[3], data);
        var status = est.some(inSet) ? "established" : (sup.some(inSet) ? "supported" : "open");
        if (status === "established") { done += 1; }
        else if (openKinds.indexOf(row[1]) === -1) { openKinds.push(row[1]); }
        return {
          text: row[0], kind: row[1], status: status, open: row[4],
          establishedBy: est.filter(inSet), supportedBy: sup.filter(inSet),
          couldEstablish: est.filter(notInSet), couldSupport: sup.filter(notInSet)
        };
      });
      total += objectives.length; established += done;
      return { id: rid, name: rule ? rule.name : rid, objectives: objectives, established: done, total: objectives.length };
    });
    return { rules: rules, established: established, total: total, openKinds: openKinds };
  }

  function withinInvasivenessLimit(intervention, maxInvasiveness, method) {
    var limit = method.builder.invasivenessLimits[maxInvasiveness];
    if (typeof limit !== "number") { limit = 5; }
    return intervention.scores.invasiveness.score <= limit;
  }

  // Every supporting measure a mechanism requires, directly or through another supporting
  // measure (dependsOn, followed recursively), nearest first. The mechanism itself is not included.
  function supportChain(id, map) {
    var chain = [];
    var queue = ((map[id] && map[id].dependsOn) || []).slice();
    while (queue.length) {
      var dep = queue.shift();
      if (dep === id || chain.indexOf(dep) !== -1 || !map[dep]) { continue; }
      chain.push(dep);
      (map[dep].dependsOn || []).forEach(function (next) { queue.push(next); });
    }
    return chain;
  }

  // ---------- rule 6: dependencies ----------

  // Returns every id in the package (the selected ids plus everything they
  // depend on, directly or indirectly) and, for each id, who depends on it.
  function resolveDependencies(selectedIds, interventions) {
    var map = byId(interventions);
    var ids = [];
    var supportFor = {};
    var queue = selectedIds.slice();
    while (queue.length) {
      var id = queue.shift();
      if (ids.indexOf(id) !== -1 || !map[id]) { continue; }
      ids.push(id);
      (map[id].dependsOn || []).forEach(function (dep) { queue.push(dep); });
    }
    ids.forEach(function (id) { supportFor[id] = []; });
    ids.forEach(function (id) {
      (map[id].dependsOn || []).forEach(function (dep) {
        if (supportFor[dep] && supportFor[dep].indexOf(id) === -1) { supportFor[dep].push(id); }
      });
    });
    return { ids: ids, supportFor: supportFor };
  }

  // 0 for a mechanism that depends on nothing, 1 for a mechanism that depends only on
  // such mechanisms, and so on. Used to put supporting measures first.
  function dependencyDepth(id, map, seen) {
    seen = seen || [];
    if (seen.indexOf(id) !== -1 || !map[id]) { return 0; }
    var deps = map[id].dependsOn || [];
    if (!deps.length) { return 0; }
    var deepest = 0;
    deps.forEach(function (dep) {
      deepest = Math.max(deepest, dependencyDepth(dep, map, seen.concat([id])));
    });
    return deepest + 1;
  }

  // ---------- rules 4 to 8 together ----------

  // ---------- packages compared on four dimensions ----------

  // Every package that can be formed is measured on four dimensions, each turned into a
  // value from 0 (worst) to 1 (best):
  //   assurance      share of the objectives in scope that the package establishes, an
  //                  objective it only supports counting for half;
  //   intrusiveness  the deepest access any of its mechanisms needs (its highest
  //                  invasiveness score), turned round;
  //   cost           the heaviest burden any of them places on government, turned round;
  //   feasibility    the lowest, over its mechanisms, of how soon the mechanism is available
  //                  and how well it fits the setting (one state's law, or an agreement).
  // Nothing is added up across mechanisms, so the 1-to-5 scores are only compared.
  var DIMENSIONS = ["assurance", "intrusiveness", "cost", "feasibility"];
  function readinessValue(v) { return v === "Now" ? 1 : v === "In 1\u20133 years" ? 0.5 : 0; }
  function settingFit(req, setting) {
    if (setting !== "national") { return 1; }
    return req.national === "Yes" ? 1 : req.national === "Partly" ? 0.5 : 0;
  }
  function measure(data, ruleIds, ids, setting) {
    var map = byId(data.interventions);
    var cov = coverage(data, ruleIds, ids);
    var supported = 0;
    cov.rules.forEach(function (r) { r.objectives.forEach(function (o) { if (o.status === "supported") { supported += 1; } }); });
    var inv = Math.max.apply(null, ids.map(function (id) { return map[id].scores.invasiveness.score; }));
    var bur = Math.max.apply(null, ids.map(function (id) { return map[id].scores.burden.score; }));
    var feas = Math.min.apply(null, ids.map(function (id) {
      var req = requirementsOf(data, map[id]);
      return Math.min(readinessValue(req.available), settingFit(req, setting));
    }));
    return { ids: ids, established: cov.established, supported: supported, total: cov.total, invasiveness: inv, burden: bur, feasibility: feas,
      values: { assurance: cov.total ? (cov.established + 0.5 * supported) / cov.total : 0, intrusiveness: (5 - inv) / 4, cost: (5 - bur) / 4, feasibility: feas } };
  }

  // The packages that can be formed: every set of mechanisms that bear on what is to be
  // verified and fit the setting, each with the supporting measures it requires.
  function candidatePackages(data, scope, setting) {
    var map = byId(data.interventions);
    var cells = ruleCells(data);
    var usable = function (id) { return settingFit(requirementsOf(data, map[id]), setting) > 0; };
    var pool = data.interventions.filter(function (iv) {
      var bears = !scope.filter || scope.ruleIds.some(function (rid) { return bearsOnRule(iv.id, rid, cells); });
      return bears && usable(iv.id) && supportChain(iv.id, map).every(usable);
    }).map(function (iv) { return iv.id; });
    var order = data.interventions.map(function (iv) { return iv.id; });
    var seen = {}, out = [];
    for (var mask = 1; mask < (1 << pool.length); mask += 1) {
      var picked = pool.filter(function (id, i) { return mask & (1 << i); });
      var closed = resolveDependencies(picked, data.interventions).ids;
      var ids = order.filter(function (id) { return closed.indexOf(id) !== -1; });
      var key = ids.join(",");
      if (!seen[key]) { seen[key] = true; out.push(ids); }
    }
    return out;
  }

  function weightedScore(values, weights) {
    var total = 0, sum = 0;
    DIMENSIONS.forEach(function (d, i) { total += weights[i] * values[d]; sum += weights[i]; });
    return sum ? total / sum : 0;
  }
  // The best package for a set of weights; ties go to more assurance, then to fewer mechanisms.
  function bestFor(list, weights) {
    var best = null, bestScore = -1;
    list.forEach(function (c) {
      var s = weightedScore(c.values, weights);
      var better = !best || s > bestScore + 1e-9 ||
        (Math.abs(s - bestScore) <= 1e-9 && (c.values.assurance > best.values.assurance + 1e-9 ||
          (Math.abs(c.values.assurance - best.values.assurance) <= 1e-9 && c.ids.length < best.ids.length)));
      if (better) { best = c; bestScore = s; }
    });
    return best;
  }

  // Compare the candidate packages: keep those that no other package beats on all four
  // dimensions, pick the one that scores highest for the weights, and count for what share
  // of all possible weights (a grid over every split of the total between the four
  // dimensions) each would come first.
  function comparePackages(data, scope, setting, weights) {
    var all = candidatePackages(data, scope, setting).map(function (ids) { return measure(data, scope.ruleIds, ids, setting); });
    function geq(a, b) { return DIMENSIONS.every(function (d) { return a.values[d] >= b.values[d] - 1e-9; }); }
    function same(a, b) { return geq(a, b) && geq(b, a); }
    var frontier = all.filter(function (c, i) {
      return !all.some(function (o, j) {
        if (i === j) { return false; }
        if (same(o, c)) { return o.ids.length < c.ids.length || (o.ids.length === c.ids.length && j < i); }
        return geq(o, c);
      });
    });
    var steps = 10, points = 0;
    frontier.forEach(function (c) { c.firstFor = 0; });
    for (var a = 0; a <= steps; a += 1) {
      for (var b = 0; a + b <= steps; b += 1) {
        for (var c2 = 0; a + b + c2 <= steps; c2 += 1) {
          var win = bestFor(frontier, [a, b, c2, steps - a - b - c2]);
          if (win) { win.firstFor += 1; }
          points += 1;
        }
      }
    }
    frontier.forEach(function (c) { c.share = points ? c.firstFor / points : 0; });
    frontier.sort(function (x, y) { return y.values.assurance - x.values.assurance || x.ids.length - y.ids.length; });
    var use = weights.some(function (w) { return w > 0; }) ? weights : [1, 1, 1, 1];
    return { candidates: all.length, frontier: frontier, winner: bestFor(frontier, use), weights: weights, setting: setting };
  }

  function normaliseChoices(choices, method) {
    choices = choices || {};
    var valid = method.criteria.map(function (c) { return c.id; });
    var priorities = [];
    (choices.priorities || []).forEach(function (p) {
      if (valid.indexOf(p) !== -1 && priorities.indexOf(p) === -1 && priorities.length < method.builder.maxPicks) {
        priorities.push(p);
      }
    });
    return {
      priorities: priorities,
      maxInvasiveness: method.builder.invasivenessLimits.hasOwnProperty(choices.maxInvasiveness) ? choices.maxInvasiveness : "any",
      rule: typeof choices.rule === "string" && choices.rule ? choices.rule : "any",
      rules: (Array.isArray(choices.rules) ? choices.rules : []).filter(function (r, i, list) { return typeof r === "string" && r && list.indexOf(r) === i; }),
      maxBurden: method.builder.invasivenessLimits.hasOwnProperty(choices.maxBurden) ? choices.maxBurden : "any",
      must: (Array.isArray(choices.must) ? choices.must : []).filter(function (m, i, list) { return MUST.indexOf(m) !== -1 && list.indexOf(m) === i; }),
      proposal: typeof choices.proposal === "string" && choices.proposal ? choices.proposal : "any",
      tools: Array.isArray(choices.tools) && choices.tools.length ? choices.tools.filter(function (t) { return typeof t === "string"; }) : null,
      // Four weights (assurance, intrusiveness, cost, feasibility), each from 0 to the
      // maximum; when given, packages are compared on the four dimensions.
      weights: Array.isArray(choices.weights) && choices.weights.length === 4 &&
        choices.weights.every(function (w) { return typeof w === "number" && w >= 0 && w <= (method.builder.weightMax || 4); }) ? choices.weights.slice() : null,
      setting: choices.setting === "national" ? "national" : "states"
    };
  }

  function buildPackage(data, method, rawChoices) {
    var choices = normaliseChoices(rawChoices, method);
    var interventions = data.interventions;
    var map = byId(interventions);
    var weights = computeWeights(choices.priorities, method);
    var cells = ruleCells(data);
    var scope = scopeOf(data, choices);
    choices.rules = scope.filter ? scope.ruleIds.slice() : [];
    choices.rule = scope.rule ? scope.rule.id : "any";
    choices.proposal = scope.proposal ? scope.proposal.id : "any";
    // Mechanisms picked by hand replace the selection rules; unknown ids are dropped.
    var manual = choices.tools ? interventions.map(function (iv) { return iv.id; }).filter(function (id) { return choices.tools.indexOf(id) !== -1; }) : [];
    choices.tools = manual.length ? manual : null;

    // One row per mechanism: its fit and whether it passes each test. Rule 4 looks at the
    // mechanism and at its whole chain of supporting measures, and at the chosen rule.
    var rows = interventions.map(function (iv) {
      var fit = computeFit(iv, weights, method);
      var withinLimit = withinInvasivenessLimit(iv, choices.maxInvasiveness, method);
      var chain = supportChain(iv.id, map);
      var violated = violations(iv, choices, method, data);
      var blockedBy = chain.filter(function (dep) { return violations(map[dep], choices, method, data).length > 0; });
      var bears = !scope.filter || scope.ruleIds.some(function (rid) { return bearsOnRule(iv.id, rid, cells); });
      var ruleCell = choices.rule !== "any" && cells[choices.rule] ? cells[choices.rule][iv.id] : null;
      var feasible = violated.length === 0 && blockedBy.length === 0 && bears;
      var meets = meetsThreshold(fit, method);
      // A mechanism that establishes part of what is to be verified is included whatever its fit.
      var establishes = scope.filter && scope.ruleIds.some(function (rid) { return cells[rid] && cells[rid][iv.id] === "Verifies"; });
      return {
        id: iv.id, fit: fit, withinLimit: withinLimit, supportChain: chain, blockedBy: blockedBy,
        bearsOnRule: bears, ruleCell: ruleCell, establishes: establishes,
        violated: violated,
        // Priorities decide only among mechanisms that add evidence. With no priority picked,
        // every mechanism that bears on what is to be verified is included, within the limits.
        feasible: feasible, meetsThreshold: meets,
        qualifies: feasible && (meets || establishes || (scope.filter && !choices.priorities.length))
      };
    });
    var rowById = {};
    rows.forEach(function (r) { rowById[r.id] = r; });

    // Rule 5: selection.
    var selected = rows.filter(function (r) { return r.qualifies; }).map(function (r) { return r.id; });
    var noneQualify = false;
    var noneWithinLimit = false;
    if (!selected.length) {
      var candidates = rows.filter(function (r) { return r.feasible; });
      if (candidates.length) {
        var best = candidates[0];
        candidates.forEach(function (r) { if (r.fit.value > best.fit.value) { best = r; } });
        selected = [best.id];
        noneQualify = true;
      } else {
        noneWithinLimit = true;
      }
    }

    if (choices.tools) { selected = choices.tools.slice(); noneQualify = false; noneWithinLimit = false; }

    // Weights given: the package is the one that scores highest on the four dimensions.
    var optimised = null;
    if (!choices.tools && choices.weights) {
      optimised = comparePackages(data, scope, choices.setting, choices.weights);
      selected = optimised.winner ? optimised.winner.ids.slice() : [];
      noneQualify = false;
      noneWithinLimit = !optimised.winner;
    }

    // Rule 6: dependencies.
    var resolved = resolveDependencies(selected, interventions);

    // Rule 7 (order); first steps are an optional field (the data has none yet).
    var layers = resolved.ids.map(function (id) {
      var iv = map[id];
      var isSelected = selected.indexOf(id) !== -1;
      return {
        id: id,
        role: isSelected ? (choices.tools ? "chosen" : noneQualify ? "closest" : "fit") : "supporting",
        supportFor: resolved.supportFor[id],
        withinLimit: rowById[id].withinLimit,
        fit: rowById[id].fit,
        steps: { first: (iv.firstSteps || []).slice() }
      };
    });
    layers.sort(function (a, b) {
      var da = dependencyDepth(a.id, map);
      var db = dependencyDepth(b.id, map);
      if (da !== db) { return da - db; }
      return interventions.indexOf(map[a.id]) - interventions.indexOf(map[b.id]);
    });

    var excluded = rows.filter(function (r) { return resolved.ids.indexOf(r.id) === -1; }).map(function (r) {
      var reason = choices.tools ? "notChosen" : !r.bearsOnRule ? "rule" : optimised ? "weights"
        : r.violated.length ? (r.violated.length === 1 && r.violated[0] === "invasiveness" ? "invasiveness" : "constraint")
        : r.blockedBy.length ? "supportingMeasure" : "fit";
      var blockedWhy = {};
      r.blockedBy.forEach(function (dep) { blockedWhy[dep] = violations(map[dep], choices, method, data); });
      return { id: r.id, reason: reason, violated: r.violated.slice(), blockedBy: r.blockedBy.slice(), blockedWhy: blockedWhy, meetsThreshold: r.meetsThreshold, fit: r.fit };
    });

    // Rule 8: the trailing state's stance and reason, for each mechanism in the package.
    var rivalNotes = layers.map(function (layer) {
      return { id: layer.id, stances: map[layer.id].stances.trailingState, note: map[layer.id].why.trailingState };
    });

    // Rule 10: blind spots. Routes no mechanism in the package reaches; actors expected to
    // circumvent or undermine any mechanism in it.
    var routeNames = Object.keys(method.routes || {});
    var missedRoutes = routeNames.filter(function (r) {
      return !layers.some(function (l) { var v = (map[l.id].routes || {})[r]; return v === "yes" || v === "partly"; });
    });
    var partlyRoutes = routeNames.filter(function (r) {
      return missedRoutes.indexOf(r) === -1 && !layers.some(function (l) { return (map[l.id].routes || {})[r] === "yes"; });
    });
    var workarounds = [];
    layers.forEach(function (layer) {
      var iv = map[layer.id];
      Object.keys(iv.stances).forEach(function (actor) {
        var bad = iv.stances[actor].filter(function (s) { return s !== "cooperate"; });
        if (bad.length) { workarounds.push({ id: layer.id, actor: actor, stances: bad, note: iv.why[actor] }); }
      });
    });

    // Rule 12: what the package establishes, and what the choices cost. The cost is every
    // part of a rule that all the mechanisms on the site would establish or support and this
    // package does not, with the mechanisms that would restore it and why each is left out.
    var packageCoverage = noneWithinLimit ? null : coverage(data, scope.ruleIds, resolved.ids);
    var cost = null;
    if (packageCoverage && !choices.tools && !optimised) {
      var baseline = coverage(data, scope.ruleIds, interventions.map(function (iv) { return iv.id; }));
      var rank = { open: 0, supported: 1, established: 2 };
      var excludedById = {};
      excluded.forEach(function (ex) { excludedById[ex.id] = ex; });
      var lost = [];
      packageCoverage.rules.forEach(function (r, ri) {
        r.objectives.forEach(function (o, oi) {
          var b = baseline.rules[ri].objectives[oi];
          if (rank[b.status] <= rank[o.status]) { return; }
          var restore = (b.status === "established" ? o.couldEstablish : o.couldSupport).filter(function (x) { return excludedById[x.id]; });
          lost.push({ ruleId: r.id, rule: r.name, text: o.text, from: b.status, to: o.status,
            tools: restore.map(function (x) { return excludedById[x.id]; }) });
        });
      });
      cost = { established: baseline.established, total: baseline.total, lost: lost };
    }

    // Rule 11: what the package asks for.
    var asks = layers.map(function (layer) {
      var iv = map[layer.id];
      return { id: layer.id, invasiveness: iv.scores.invasiveness.score, burden: iv.scores.burden.score };
    });

    return {
      choices: choices,
      weights: weights,
      rows: rows,
      selected: selected,
      layers: layers,
      excluded: excluded,
      noneQualify: noneQualify,
      noneWithinLimit: noneWithinLimit,
      rivalNotes: rivalNotes,
      blindSpots: { missedRoutes: missedRoutes, partlyRoutes: partlyRoutes, workarounds: workarounds },
      asks: asks,
      manual: !!choices.tools,
      optimised: optimised,
      scope: scope,
      coverage: packageCoverage,
      cost: cost
    };
  }

  // ---------- the assessment shown on the package page ----------

  // What each kind of objective is about, in words that complete "establishes ..." and
  // "does not establish ...". The wording follows the sentence that introduces the objectives.
  var KIND_PHRASES = {
    "Inventory": "what falls under the rule",
    "Declared activity": "whether what is declared is accurate",
    "Compliance": "whether what is declared meets the rule",
    "Completeness at declared sites": "whether anything is left undeclared at known sites",
    "Completeness elsewhere": "whether anything is left undeclared elsewhere"
  };
  function kindPhrase(kind) { return KIND_PHRASES[kind] || kind.charAt(0).toLowerCase() + kind.slice(1); }
  function upperFirst(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function lowerFirst(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }
  function feasibilityWord(v) { return v >= 1 ? "High" : v >= 0.5 ? "Medium" : "Low"; }

  // The objectives a set of mechanisms does not establish. For each: whether another mechanism
  // on the site would establish it, or none does ("everyPackage": it stays unestablished
  // whatever package is formed from the mechanisms on the site).
  function gapsOf(cov) {
    var gaps = [];
    cov.rules.forEach(function (r) {
      r.objectives.forEach(function (o) {
        if (o.status === "established") { return; }
        gaps.push({ ruleId: r.id, rule: r.name, text: o.text, kind: o.kind, status: o.status, open: o.open,
          wouldEstablish: o.couldEstablish.map(function (t) { return t.id; }),
          wouldSupport: o.couldSupport.map(function (t) { return t.id; }),
          everyPackage: o.couldEstablish.length === 0 });
      });
    });
    return gaps;
  }

  // What the mechanisms ask of each party, from the table of that name: one group per party,
  // each item with the mechanism it comes from.
  function asksOf(data, ids) {
    var table = data.asks || { header: [], rows: [] };
    var map = byId(data.interventions);
    return table.header.slice(1).map(function (label, i) {
      var items = [];
      ids.forEach(function (id) {
        var row = table.rows.filter(function (r) { return r[0] === map[id].name; })[0];
        var cell = row ? row[i + 1] : "";
        if (!cell || cell === "\u2014") { return; }
        cell.split("; ").forEach(function (text) { items.push({ text: text, id: id }); });
      });
      return { actor: label, items: items };
    });
  }

  // Everything the package page says about one package, computed from the objectives tables,
  // the scores and the tables of what each mechanism requires and asks. Nothing here is
  // written for a particular package, so a new rule or mechanism changes it without editing.
  function assessment(result, data, method) {
    var map = byId(data.interventions);
    var ids = result.layers.map(function (l) { return l.id; });
    var ruleIds = result.scope.ruleIds;
    var setting = result.choices.setting === "national" ? "national" : "states";
    var m = measure(data, ruleIds, ids, setting);
    var cov = result.coverage;
    var open = m.total - m.established - m.supported;
    var inv = criterionById(method, "invasiveness"), bur = criterionById(method, "burden");
    function withScore(key, score) { return ids.filter(function (id) { return map[id].scores[key].score === score; }); }

    var limits = [], notNow = [], needs = [], needsPartly = [];
    ids.forEach(function (id) {
      var req = requirementsOf(data, map[id]);
      if (readinessValue(req.available) < 1) { limits.push({ id: id, why: "available " + lowerFirst(req.available) }); notNow.push(id); }
      else if (settingFit(req, setting) < 1) { limits.push({ id: id, why: "works only partly under one state's law" }); }
      if (req.cooperation === "Yes") { needs.push(id); } else if (req.cooperation === "Partly") { needsPartly.push(id); }
    });

    var kindsEstablished = [], counts = { open: {}, supported: {} }, order = [];
    var conditions = [];
    cov.rules.forEach(function (r) {
      r.objectives.forEach(function (o) {
        if (order.indexOf(o.kind) === -1) { order.push(o.kind); }
        if (o.status === "established") {
          if (kindsEstablished.indexOf(o.kind) === -1) { kindsEstablished.push(o.kind); }
          o.establishedBy.forEach(function (t) { if (t.note) { conditions.push({ rule: r.name, text: o.text, id: t.id, note: t.note }); } });
        } else {
          counts[o.status][o.kind] = (counts[o.status][o.kind] || 0) + 1;
        }
      });
    });
    var kindsNot = order.filter(function (k) { return (counts.open[k] || counts.supported[k]) && kindsEstablished.indexOf(k) === -1; });

    var gaps = gapsOf(cov);
    // The principal unresolved issue: what no mechanism on the site establishes; failing that,
    // the kind of objective this package most often leaves unestablished.
    var principal = null;
    var never = gaps.filter(function (g) { return g.everyPackage; });
    if (never.length) {
      var neverKinds = order.filter(function (k) { return never.some(function (g) { return g.kind === k; }); });
      principal = { kinds: neverKinds, count: never.length, everyPackage: true,
        text: upperFirst(joinList(neverKinds.map(kindPhrase))) + ": no verification mechanism on this site establishes " + (never.length === 1 ? "this objective" : "these " + never.length + " objectives") + "." };
    } else if (gaps.length) {
      var worst = null;
      order.forEach(function (k) {
        var n = (counts.open[k] || 0) + (counts.supported[k] || 0);
        if (n && (!worst || n > worst.count)) { worst = { kind: k, count: n }; }
      });
      principal = { kinds: [worst.kind], count: worst.count, everyPackage: false,
        text: upperFirst(kindPhrase(worst.kind)) + ": " + plural(worst.count, "objective") + " not established by this package." };
    }
    var prerequisites = [];
    ids.forEach(function (id) {
      (map[id].dependsOn || []).forEach(function (dep) {
        prerequisites.push({ id: id, needs: dep, why: (map[id].dependsOnWhy || {})[dep] || "" });
      });
    });
    var allIds = data.interventions.map(function (iv) { return iv.id; });
    var otherRules = ((data.rules && data.rules.items) || []).map(function (r) {
      var c = coverage(data, [r.id], allIds);
      return { id: r.id, name: r.name, established: c.established, total: c.total, chosen: result.scope.filter && ruleIds.indexOf(r.id) !== -1 };
    }).sort(function (a, b) { return (b.total ? b.established / b.total : 0) - (a.total ? a.established / a.total : 0); });

    // The sentences of "What this means for the agreement".
    var names = cov.rules.map(function (r) { return r.name; });
    var lead = !result.scope.filter ? "For every pacing rule on the site"
      : "For the pacing " + (names.length === 1 ? "rule" : "rules") + " chosen (" + names.join(", ") + ")";
    var parts = [m.established === m.total ? "establishes all " + plural(m.total, "verification objective") : "establishes " + m.established + " of the " + plural(m.total, "verification objective")];
    if (m.supported) { parts.push("adds evidence on " + m.supported); }
    if (open) { parts.push("leaves " + open + " open"); }
    var means = [lead + ", this package " + joinList(parts) + "."];
    if (kindsEstablished.length) { means.push("It establishes " + joinList(kindsEstablished.map(kindPhrase)) + "."); }
    if (kindsNot.length) { means.push("It does not establish " + joinList(kindsNot.map(kindPhrase)).replace(/ and (?!.* and )/, " or ") + "."); }
    var requirement;
    if (setting === "national") {
      requirement = joinList(withScore("burden", m.burden).map(function (id) { return map[id].name; })) + " " +
        (withScore("burden", m.burden).length === 1 ? "places" : "place") + " the heaviest burden on government (" + lowerFirst(wordFor(bur, m.burden, method)) + ").";
    } else if (needs.length) {
      requirement = joinList(needs.map(function (id) { return map[id].name; })) + (needs.length === 1 ? " needs" : " need") + " the cooperation of the state being verified.";
    } else if (needsPartly.length) {
      requirement = joinList(needsPartly.map(function (id) { return map[id].name; })) + (needsPartly.length === 1 ? " needs" : " need") + " the cooperation of the state being verified in part.";
    } else {
      requirement = "No mechanism in this package needs the cooperation of the state being verified.";
    }

    return {
      ids: ids, setting: setting,
      counts: { established: m.established, supported: m.supported, open: open, total: m.total },
      // For a proposal that has main limits and other pacing rules: the same count for its main limits alone.
      mainCounts: (function () {
        var pr = result.scope.proposal;
        if (!pr || !pr.main || !pr.main.length || pr.main.length === ruleIds.length) { return null; }
        var mm = measure(data, pr.main, ids, setting);
        return { established: mm.established, supported: mm.supported, open: mm.total - mm.established - mm.supported, total: mm.total, ruleIds: pr.main.slice() };
      })(),
      intrusiveness: { score: m.invasiveness, word: wordFor(inv, m.invasiveness, method), by: withScore("invasiveness", m.invasiveness) },
      cost: { score: m.burden, word: wordFor(bur, m.burden, method), by: withScore("burden", m.burden) },
      feasibility: { value: m.feasibility, word: feasibilityWord(m.feasibility), limits: limits },
      principal: principal,
      means: means, requirement: requirement,
      gaps: gaps,
      unresolved: gaps.filter(function (g) { return g.everyPackage; }),
      closable: gaps.filter(function (g) { return !g.everyPackage; }),
      prerequisites: prerequisites, conditions: conditions,
      notNow: notNow, needsCooperation: needs, needsCooperationPartly: needsPartly,
      otherRules: otherRules,
      asks: asksOf(data, ids)
    };
  }

  // The objectives whose status differs between two sets of mechanisms.
  function changesBetween(data, ruleIds, fromIds, toIds) {
    var a = coverage(data, ruleIds, fromIds), b = coverage(data, ruleIds, toIds), out = [];
    a.rules.forEach(function (r, ri) {
      r.objectives.forEach(function (o, oi) {
        var after = b.rules[ri].objectives[oi].status;
        if (after !== o.status) { out.push({ rule: r.name, text: o.text, from: o.status, to: after }); }
      });
    });
    return out;
  }

  // Two alternatives to the package shown, taken from the packages that no other package beats:
  // the less intrusive one that keeps the most assurance, and the one with the most assurance.
  // Each comes with the mechanisms it drops or adds and the objectives that change status.
  function alternatives(result, data) {
    var op = result.optimised;
    if (!op || !op.winner) { return null; }
    var shown = op.winner, eps = 1e-9, ruleIds = result.scope.ruleIds;
    var less = op.frontier.filter(function (c) { return c.invasiveness < shown.invasiveness; })
      .sort(function (x, y) { return y.values.assurance - x.values.assurance || x.invasiveness - y.invasiveness || x.ids.length - y.ids.length; })[0] || null;
    var more = op.frontier.filter(function (c) { return c.values.assurance > shown.values.assurance + eps; })
      .sort(function (x, y) { return y.values.assurance - x.values.assurance || x.invasiveness - y.invasiveness || x.burden - y.burden || x.ids.length - y.ids.length; })[0] || null;
    function describe(c) {
      if (!c) { return null; }
      return { pack: c,
        removed: shown.ids.filter(function (id) { return c.ids.indexOf(id) === -1; }),
        added: c.ids.filter(function (id) { return shown.ids.indexOf(id) === -1; }),
        changes: changesBetween(data, ruleIds, shown.ids, c.ids) };
    }
    var most = op.frontier.slice().sort(function (x, y) { return y.share - x.share; })[0];
    return { shown: shown, less: describe(less), more: describe(more), frontier: op.frontier,
      mostShare: most, shownHasMostShare: most.share <= shown.share + eps };
  }

  // ---------- the one-line chain ("Supporting measure: chip ledger -> ...") ----------

  function layerLabel(layer, map) {
    var hasDeps = (map[layer.id].dependsOn || []).length > 0;
    if (layer.role === "supporting" || (layer.supportFor.length && !hasDeps)) { return "Supporting measure"; }
    return layer.role === "closest" ? "Closest fit" : "Selected";
  }

  function describeChain(result, data) {
    var map = byId(data.interventions);
    return result.layers.map(function (layer) {
      return { id: layer.id, label: layerLabel(layer, map), name: map[layer.id].name };
    });
  }

  // Why a mechanism breaks each limit or condition, as phrases ("its invasiveness for AI labs
  // (Heavy) is above the limit"). With "third", phrased for use after a name ("is above ...").
  function whyNot(violated, iv, method, third) {
    var inv = criterionById(method, "invasiveness"), bur = criterionById(method, "burden");
    var phrases = {
      invasiveness: (third ? "has an" : "its") + " invasiveness for AI labs (" + wordFor(inv, iv.scores.invasiveness.score, method) + ")" + (third ? " above the limit" : " is above the limit"),
      burden: (third ? "has a" : "its") + " burden on government (" + wordFor(bur, iv.scores.burden.score, method) + ")" + (third ? " above the limit" : " is above the limit"),
      now: (third ? "is" : "it is") + " not available now",
      national: (third ? "does" : "it does") + " not work under one state's law alone",
      unilateral: (third ? "needs" : "it needs") + " the cooperation of the state being verified"
    };
    return (violated || []).map(function (v) { return phrases[v]; });
  }

  // ---------- rule 9: wording ----------

  // Every sentence below is built from the user's choices and the scores.
  // Nothing is asserted that the data does not contain.
  function explain(result, data, method) {
    var map = byId(data.interventions);
    var choices = result.choices;
    var threshold = method.builder.threshold.toFixed(1);
    var out = { priorities: "", why: [], givesUp: "", notes: [] };

    // Sentence 1: what the user asked for.
    var scope = result.scope || scopeOf(data, choices);
    if (!choices.priorities.length) {
      out.priorities = scope.filter
        ? "No priority was selected, so every mechanism that bears on what is to be verified is included, within the limits."
        : "No priority was selected, so every criterion counts equally.";
    } else {
      var phrases = choices.priorities.map(function (p) { return criterionById(method, p).phrase; });
      var ratio = method.builder.pickedWeight / method.builder.baseWeight;
      out.priorities = "The selected priorities are " + joinList(phrases) + ". " +
        (phrases.length === 1 ? "It counts " : "Each counts ") + ratio + " times as much as the other criteria.";
    }

    var cells = ruleCells(data);
    var rule = scope.rule;
    if (scope.filter) {
      var verifies = [], helps = [];
      data.interventions.forEach(function (iv) {
        var found = scope.ruleIds.map(function (rid) { return cells[rid] ? cells[rid][iv.id] : null; });
        if (found.indexOf("Verifies") !== -1) { verifies.push(inText(iv)); }
        else if (found.indexOf("Helps") !== -1) { helps.push(inText(iv)); }
      });
      var lower = function (name) { return name.charAt(0).toLowerCase() + name.slice(1); };
      var parts = [];
      if (verifies.length) { parts.push(joinList(verifies) + (verifies.length === 1 ? " establishes at least one objective" : " each establish at least one objective")); }
      if (helps.length) { parts.push(joinList(helps) + (helps.length === 1 ? " only adds" : " only add") + " supporting evidence"); }
      var ruleNames = joinList(scope.ruleIds.map(function (rid) { return lower(ruleById(data, rid).name); }));
      var names = function (list) { return joinList(list.map(function (rid) { return lower(ruleById(data, rid).name); })); };
      var mainIds = scope.proposal ? scope.proposal.main : [];
      var alsoIds = scope.proposal ? scope.proposal.rules.filter(function (rid) { return mainIds.indexOf(rid) === -1; }) : [];
      var lead = scope.proposal ? "For the proposal to verify (" + scope.proposal.name + "), which " +
          (mainIds.length ? "imposes " + names(mainIds) + (alsoIds.length ? " and also contains " + names(alsoIds) : "") : "contains " + names(alsoIds)) + ", "
        : rule ? "For the rule to verify (" + lower(rule.name) + "), "
        : "For the rules to verify (" + ruleNames + "), ";
      out.rule = lead + (parts.length ? parts.join("; ") + "." : "no mechanism here bears on it.") +
        (scope.proposal ? " Mechanisms with no bearing on its rules are left out." : rule ? " Mechanisms with no bearing on the rule are left out." : " Mechanisms with no bearing on these rules are left out.");
    }

    if (result.noneWithinLimit) {
      var noneBear = result.rows.every(function (r) { return !r.bearsOnRule; });
      out.why.push(noneBear
        ? "No mechanism here bears on the chosen rule, so there is no package to show. This is a gap in the toolkit, not a result of the other choices."
        : (choices.maxBurden !== "any" || choices.must.length)
          ? "No mechanism" + (scope.filter ? " that bears on what is to be verified" : "") + " meets, together with its supporting measures, the limits and conditions selected, so there is no package to show. Relaxing one shows more options."
        : rule
          ? "No mechanism that bears on the rule is, together with its supporting measures, within the limit on invasiveness for AI labs, so there is no package to show. A higher limit shows more options."
          : "No mechanism, together with its supporting measures, is within the limit on invasiveness for AI labs, so there is no package to show. A higher limit shows more options.");
      return out;
    }

    if (result.optimised && !result.noneWithinLimit) {
      // Packages compared on four dimensions: say what was weighed and where this package stands.
      var op = result.optimised;
      out.priorities = "The weights are " + DIMENSIONS.map(function (d, i) { return d + " " + op.weights[i]; }).join(", ") +
        ", for " + (op.setting === "national" ? "rules under one state's law" : "an agreement between states") + ".";
      out.why.push(op.candidates + (op.candidates === 1 ? " package" : " packages") + " can be formed from the mechanisms that bear on what is to be verified; " +
        op.frontier.length + (op.frontier.length === 1 ? " is" : " are") + " not beaten by another on all four dimensions.");
      out.why.push("This one scores highest for these weights.");
    } else if (result.manual) {
      // Mechanisms picked by hand: the selection rules were not applied, so there is nothing
      // to say about fit; only the supporting measures that were added.
      out.priorities = "The mechanisms in this package were chosen by hand, so the priorities and the limit on invasiveness were not applied.";
      result.layers.forEach(function (layer) {
        if (layer.role === "supporting") {
          out.why.push(map[layer.id].name + " is added as a supporting measure for " +
            joinList(layer.supportFor.map(function (d) { return inText(map[d]); })) + ".");
        }
      });
    } else {
    // Sentence 2: why these mechanisms.
    if (result.noneQualify) {
      var closest = map[result.selected[0]];
      out.why.push("No option fits the priorities well: none reaches an overall fit of " + threshold +
        " out of 5. The closest is " + inText(closest) + ", shown here.");
    } else if (!choices.priorities.length) {
      out.why.push(scope.filter
        ? "Each mechanism shown establishes an objective or adds evidence towards one, or is needed as a supporting measure."
        : "Each mechanism shown either has an overall fit of at least " + threshold +
          " out of 5, or is needed as a supporting measure for one that does.");
    } else {
      // Group the picked priorities by the part of the package that is best on each.
      var groups = [];
      choices.priorities.forEach(function (p) {
        var c = criterionById(method, p);
        var bestLayer = null;
        var bestOriented = 0;
        result.layers.forEach(function (layer) {
          var o = orientScore(c, map[layer.id].scores[p].score);
          if (o > bestOriented) { bestOriented = o; bestLayer = layer; }
        });
        var word = wordFor(c, map[bestLayer.id].scores[p].score, method);
        var key = bestOriented <= 2 ? "none" : bestLayer.id;
        var group = groups.filter(function (g) { return g.key === key; })[0];
        if (!group) { group = { key: key, phrases: [], words: [] }; groups.push(group); }
        group.phrases.push(c.phrase);
        group.words.push(word);
      });
      var clauses = groups.map(function (g, index) {
        var same = g.words.every(function (w) { return w === g.words[0]; });
        var rating = g.words.length === 1 ? g.words[0]
          : same ? g.words[0] + " on each"
          : joinList(g.words) + ", in that order";
        if (g.key === "none") {
          return (index === 0 ? "For " : "for ") + joinList(g.phrases) + ", no part of this package is rated better than " + rating;
        }
        return (index === 0 ? "For " + joinList(g.phrases) + ", this package relies most on " : "for " + joinList(g.phrases) + ", on ") +
          inText(map[g.key]) + " (rated " + rating + ")";
      });
      out.why.push(clauses.join("; ") + ".");

      // Optional pairing sentence: a selected mechanism is weak on a priority that
      // another part of the package is strong on. Benefits only: costs add up,
      // they are not offset by pairing.
      var pairing = null;
      result.layers.forEach(function (layer) {
        if (pairing || layer.role !== "fit") { return; }
        choices.priorities.forEach(function (p) {
          var c = criterionById(method, p);
          if (pairing || c.kind !== "benefit") { return; }
          if (map[layer.id].scores[p].score > 2) { return; }
          var partner = null;
          result.layers.forEach(function (other) {
            if (!partner && other.id !== layer.id && map[other.id].scores[p].score >= 4) { partner = other; }
          });
          if (partner) {
            pairing = "Alone, " + inText(map[layer.id]) + " would do little on " + c.phrase +
              ", so the package adds " + inText(map[partner.id]) + " for that.";
          }
        });
      });
      if (pairing) { out.why.push(pairing); }
    }

    // Sentence 3: what the package gives up.
    var lowAlways = [];
    var heavy = [];
    method.criteria.forEach(function (c) {
      if (c.kind === "benefit") {
        var bestAll = 0;
        result.layers.forEach(function (l) { bestAll = Math.max(bestAll, map[l.id].scores[c.id].score); });
        if (bestAll <= 2) { lowAlways.push(c.phrase); }
      } else {
        var heavyParts = result.layers.filter(function (l) { return map[l.id].scores[c.id].score >= 4; });
        if (heavyParts.length) {
          heavy.push("heavy " + (c.costPhrase || c.label) + " (from " +
            joinList(heavyParts.map(function (l) { return inText(map[l.id]); })) + ")");
        }
      }
    });
    var parts = [];
    if (lowAlways.length) { parts.push("no part of it is rated above Low on " + joinList(lowAlways)); }
    if (heavy.length) { parts.push("it accepts " + joinList(heavy)); }
    out.givesUp = parts.length
      ? "What it gives up: " + parts.join("; ") + "."
      : "What it gives up: little on these scores. No criterion is rated Low for the package as a whole, and no part is rated Heavy.";

    // Notes: one per mechanism that needs a word of explanation.
    result.layers.forEach(function (layer) {
      var iv = map[layer.id];
      if (layer.role === "supporting") {
        var reasons = layer.supportFor.map(function (depId) {
          var dependent = map[depId];
          return (dependent.dependsOnWhy && dependent.dependsOnWhy[layer.id]) ||
            (dependent.name + " cannot work without it.");
        });
        out.notes.push(iv.name + " is included as a supporting measure, although its fit with the priorities would not select it. " + reasons.join(" "));
      }
    });
    var inv = criterionById(method, "invasiveness");
    result.excluded.forEach(function (ex) {
      var iv = map[ex.id];
      var onlyInvasiveness = ex.blockedBy.every(function (id) { var w = ex.blockedWhy[id] || []; return w.length === 1 && w[0] === "invasiveness"; });
      if (ex.reason === "rule") {
        out.notes.push(iv.name + " is left out: it has no bearing on " + (scope.rule ? "the chosen rule." : "what is to be verified."));
      } else if (ex.reason === "constraint") {
        out.notes.push(iv.name + " is left out: " + joinList(whyNot(ex.violated, iv, method)) + ".");
      } else if (ex.reason === "supportingMeasure" && !onlyInvasiveness) {
        out.notes.push(iv.name + " is left out: " + joinList(ex.blockedBy.map(function (id) {
          return "its supporting measure, " + map[id].name + ", is left out (" + joinList(whyNot(ex.blockedWhy[id], map[id], method)) + ")";
        })) + ".");
      } else if (ex.reason === "invasiveness") {
        out.notes.push(iv.name + " is left out: its invasiveness for AI labs (" +
          wordFor(inv, iv.scores.invasiveness.score, method) + ") is above the limit.");
      } else if (ex.reason === "supportingMeasure") {
        var named = ex.blockedBy.map(function (id) {
          return map[id].name + " (" + wordFor(inv, map[id].scores.invasiveness.score, method) + ")";
        });
        var sentence = ex.blockedBy.length === 1
          ? iv.name + " is left out: its supporting measure, " + map[ex.blockedBy[0]].name +
            ", is above the invasiveness limit (" + wordFor(inv, map[ex.blockedBy[0]].scores.invasiveness.score, method) + ")."
          : iv.name + " is left out: its supporting measures, " + joinList(named) + ", are above the invasiveness limit.";
        if (!ex.meetsThreshold) { sentence += " Its overall fit with the priorities is also below " + threshold + " out of 5."; }
        out.notes.push(sentence);
      } else {
        out.notes.push(iv.name + " is left out: its overall fit with the priorities is below " + threshold + " out of 5.");
      }
    });

    }

    // What the choices cost (rule 12), as sentences.
    out.cost = null;
    if (result.cost && result.cost.lost.length) {
      var statusWords = { established: "established", supported: "supported", open: "open" };
      out.cost = {
        lead: "All the mechanisms on the site together establish " + result.cost.established + " of " + result.cost.total +
          " objectives; this package establishes " + result.coverage.established + ".",
        items: result.cost.lost.map(function (l) {
          var because = l.tools.map(function (ex) {
            var name = map[ex.id].name;
            if (ex.reason === "fit") { return name + " (left out: its fit with the priorities is below " + threshold + " out of 5)"; }
            if (ex.reason === "supportingMeasure") {
              return name + " (left out: " + joinList(ex.blockedBy.map(function (id) {
                return "its supporting measure, " + map[id].name + ", " + joinList(whyNot(ex.blockedWhy[id], map[id], method, true));
              })) + ")";
            }
            return name + " (left out: " + joinList(whyNot(ex.violated, map[ex.id], method)) + ")";
          });
          return { rule: l.rule, text: l.text, from: statusWords[l.from], to: statusWords[l.to],
            because: because.length ? "Would be " + statusWords[l.from] + " with " + joinList(because) + "." : "" };
        })
      };
    }

    // Blind spots (rule 10), as sentences.
    var bs = result.blindSpots;
    var routeLabel = function (r) { return (method.routes || {})[r] || r; };
    out.blindSpots = [];
    if (bs.missedRoutes.length) {
      out.blindSpots.push("Routes to more capable AI that no mechanism in this package reaches: " + joinList(bs.missedRoutes.map(routeLabel)) + ".");
    } else {
      out.blindSpots.push("Every route to more capable AI is reached by at least one mechanism in this package.");
    }
    if (bs.partlyRoutes.length) {
      out.blindSpots.push("Reached only in part: " + joinList(bs.partlyRoutes.map(routeLabel)) + ".");
    }
    // Who would work around it: grouped by actor, in the order of method.actors, each mechanism
    // with its stance and the reason from the mechanism page.
    out.workarounds = [];
    Object.keys(method.actors).forEach(function (actor) {
      var tools = bs.workarounds.filter(function (w) { return w.actor === actor; });
      if (tools.length) {
        out.workarounds.push({ actor: method.actors[actor], tools: tools.map(function (w) { return { id: w.id, stances: w.stances, note: w.note }; }) });
      }
    });

    return out;
  }

  // A plain-text copy of a package, for pasting into a note or memo.
  function asText(result, data, method) {
    var map = byId(data.interventions);
    var text = explain(result, data, method);
    var lines = [];
    var limitWords = { any: "any", medium: "medium", low: "low" };
    var rule = result.choices.rule !== "any" ? ruleById(data, result.choices.rule) : null;
    var mustWords = { now: "available now", national: "works under one state's law alone", unilateral: "does not need the cooperation of the state being verified" };
    lines.push("Suggested verification package (" + (data.siteTitle || "") + ")");
    if (result.scope.filter && !rule && !result.scope.proposal) {
      lines.push("Rules to verify: " + result.scope.ruleIds.map(function (rid) { return ruleById(data, rid).name; }).join(", "));
    } else {
      lines.push("Rule to verify: " + (rule ? rule.name : "any"));
    }
    if (result.scope.proposal) {
      lines.push("Proposal to verify: " + result.scope.proposal.name + " (rules: " +
        result.scope.ruleIds.map(function (rid) { return ruleById(data, rid).name; }).join(", ") + ")");
    }
    if (result.manual) { lines.push("Mechanisms chosen by hand."); }
    if (result.optimised) {
      lines.push("Setting: " + (result.optimised.setting === "national" ? "one state's law" : "an agreement between states"));
      lines.push("Weights: " + DIMENSIONS.map(function (d, i) { return d + " " + result.optimised.weights[i]; }).join(", "));
    }
    if (!result.optimised) {
      lines.push("Priorities: " + (result.choices.priorities.length
        ? result.choices.priorities.map(function (p) { return criterionById(method, p).priorityLabel; }).join(", ") : "all criteria equally"));
      lines.push("Maximum invasiveness for AI labs: " + (limitWords[result.choices.maxInvasiveness] || result.choices.maxInvasiveness));
      lines.push("Maximum burden on government: " + (limitWords[result.choices.maxBurden] || result.choices.maxBurden));
    }
    if (result.choices.must.length) { lines.push("Each mechanism must be: " + result.choices.must.map(function (m) { return mustWords[m]; }).join("; ")); }
    lines.push("");
    if (result.noneWithinLimit) {
      lines.push(text.why.join(" "));
      return lines.join("\n");
    }
    // From here the copy follows the package page, part by part.
    var a = assessment(result, data, method);
    var alt = alternatives(result, data);
    var inv = criterionById(method, "invasiveness"), bur = criterionById(method, "burden");
    var statusWord = { established: "Established", supported: "Supported", open: "Open" };
    function names(ids) { return ids.map(function (id) { return map[id].name; }); }
    function named(list) { return list.map(function (x) { return map[x.id].name + (x.note ? " (" + x.note + ")" : ""); }).join("; "); }
    function measures(c) {
      return c.established + " of " + c.total + " objectives established, " + c.supported + " supported; intrusiveness " + wordFor(inv, c.invasiveness, method).toLowerCase() +
        ", cost " + wordFor(bur, c.burden, method).toLowerCase() + ", feasibility " + feasibilityWord(c.feasibility).toLowerCase();
    }
    lines.push("Mechanisms:");
    describeChain(result, data).forEach(function (c) { lines.push("- " + c.name + " (" + c.label.toLowerCase() + ")"); });
    lines.push("");
    lines.push("Assessment:");
    lines.push("- Assurance: " + a.counts.established + " of " + a.counts.total + " objectives established, " + a.counts.supported + " supported, " + a.counts.open + " open");
    if (a.mainCounts) { lines.push("  For its main limits alone: " + a.mainCounts.established + " of " + a.mainCounts.total + " established, " + a.mainCounts.supported + " supported, " + a.mainCounts.open + " open"); }
    lines.push("- Intrusiveness: " + a.intrusiveness.word.toLowerCase() + " (deepest access: " + joinList(names(a.intrusiveness.by)) + ")");
    lines.push("- Cost: " + a.cost.word.toLowerCase() + " (heaviest burden on government: " + joinList(names(a.cost.by)) + ")");
    lines.push("- Feasibility: " + a.feasibility.word.toLowerCase() + (a.feasibility.limits.length
      ? " (held back by: " + a.feasibility.limits.map(function (l) { return map[l.id].name + ", " + l.why; }).join("; ") + ")" : " (every mechanism is available now)"));
    lines.push("What this means for the agreement: " + a.means.join(" "));
    if (a.principal) { lines.push("Principal unresolved issue: " + a.principal.text); }
    lines.push("Key implementation requirement: " + a.requirement);
    lines.push("");
    lines.push("Pacing rules split into verification objectives: what can and cannot be verified?");
    result.coverage.rules.forEach(function (r) {
      lines.push(r.name + ": " + r.established + " of " + r.total + " established");
      r.objectives.forEach(function (o) {
        var by = o.status === "established" ? named(o.establishedBy) : o.status === "supported" ? named(o.supportedBy) : "";
        var adding = o.status === "established" ? "" : o.couldEstablish.length ? " Established by adding " + joinList(names(o.couldEstablish.map(function (t) { return t.id; }))) + "." : " No mechanism on this site establishes it.";
        lines.push("- " + statusWord[o.status] + ": " + o.text + (by ? " [" + by + "]" : "") + ". Stays open: " + o.open + "." + adding);
      });
    });
    lines.push("");
    lines.push("What implementation requires:");
    a.asks.filter(function (g) { return g.items.length; }).forEach(function (g) {
      lines.push(g.actor + ":");
      g.items.forEach(function (it) { lines.push("- " + it.text + " (" + map[it.id].name + ")"); });
    });
    if (alt) {
      lines.push("");
      lines.push("Alternative packages:");
      [["Less intrusive", alt.less], ["Higher assurance", alt.more]].forEach(function (pair) {
        var d = pair[1];
        if (!d) { lines.push("- " + pair[0] + ": none among the packages kept."); return; }
        lines.push("- " + pair[0] + ": " + names(d.pack.ids).join(" + ") + " (" + measures(d.pack) + ")");
      });
      lines.push("");
      lines.push("Packages that no other package beats:");
      alt.frontier.forEach(function (c) {
        lines.push("- " + names(c.ids).join(" + ") + ": " + c.established + " of " + c.total + " objectives established, " +
          c.supported + " supported" + (c === alt.shown ? " (the package shown)" : ""));
      });
    }
    lines.push("");
    lines.push("Implications for the agreement:");
    a.prerequisites.forEach(function (p) { lines.push("- Prerequisite: " + map[p.id].name + " needs " + map[p.needs].name + (p.why ? ": " + p.why : ".")); });
    a.conditions.forEach(function (c) { lines.push("- Condition: " + c.rule + ": " + c.text + ": established by " + map[c.id].name + " only " + c.note + "."); });
    if (text.cost) {
      lines.push("");
      lines.push("What these choices cost:");
      lines.push(text.cost.lead);
      text.cost.items.forEach(function (c) {
        lines.push("- " + c.rule + ": " + c.text + " (" + c.from + " -> " + c.to + "). " + c.because);
      });
    }
    lines.push("");
    lines.push("Why this package:");
    if (text.rule) { lines.push(text.rule); }
    lines.push(text.priorities + " " + text.why.join(" "));
    if (text.givesUp) { lines.push(text.givesUp); }
    text.notes.forEach(function (n) { lines.push("- " + n); });
    lines.push("");
    lines.push("Who would work around it:");
    if (text.workarounds.length) {
      text.workarounds.forEach(function (g) {
        g.tools.forEach(function (w) {
          lines.push("- " + g.actor + ", " + map[w.id].name + " (" + w.stances.map(function (s) { return method.stances[s].toLowerCase(); }).join(", ") + "): " + w.note);
        });
      });
    } else {
      lines.push("- Every actor is expected to cooperate with every mechanism in this package.");
    }
    lines.push("");
    lines.push("Blind spots:");
    text.blindSpots.forEach(function (b) { lines.push("- " + b); });
    return lines.join("\n");
  }

  var api = {
    ruleCells: ruleCells,
    bearsOnRule: bearsOnRule,
    toolsInCell: toolsInCell,
    requirementsOf: requirementsOf,
    comparePackages: comparePackages,
    candidatePackages: candidatePackages,
    measure: measure,
    DIMENSIONS: DIMENSIONS,
    violations: violations,
    objectivesFor: objectivesFor,
    expandProposals: expandProposals,
    proposalList: proposalList,
    scopeOf: scopeOf,
    coverage: coverage,
    assessment: assessment,
    alternatives: alternatives,
    asksOf: asksOf,
    kindPhrase: kindPhrase,
    gapsOf: gapsOf,
    changesBetween: changesBetween,
    asText: asText,
    computeWeights: computeWeights,
    orientScore: orientScore,
    wordFor: wordFor,
    computeFit: computeFit,
    meetsThreshold: meetsThreshold,
    withinInvasivenessLimit: withinInvasivenessLimit,
    supportChain: supportChain,
    resolveDependencies: resolveDependencies,
    dependencyDepth: dependencyDepth,
    normaliseChoices: normaliseChoices,
    buildPackage: buildPackage,
    describeChain: describeChain,
    explain: explain,
    formatFit: formatFit,
    joinList: joinList
  };

  root.PacingBuilder = api;
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
})(typeof window !== "undefined" ? window : globalThis);
