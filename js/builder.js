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
//                   If any tool in that chain is above the ceiling, the candidate is left
//                   out, and the explanation names the supporting measure that caused it.
//                   If a rule to verify is chosen, a tool with no bearing on that rule
//                   (a "—" cell in the rules-by-tools table, data.rules) is left out too.
//                   Supporting measures are still added whatever their cell says.
//   5. Selection    every remaining tool with fit >= 3.0 is included. If none
//                   qualifies, the single best remaining tool is included, with a note
//                   that it falls short. If no tool remains, there is no package.
//   6. Dependencies anything an included tool depends on is added as a supporting
//                   measure. By rule 4, it is never above the ceiling.
//   7. Layout       layers are ordered with supporting measures first, then in card order.
//   8. Other side   for each tool in the package, the trailing state's expected stance
//                   and reason are listed (always, whatever the other choices).
//   9. Wording      the explanation is generated from templates and the scores only.
//  10. Blind spots  the routes to more capable AI (data/method.js "routes") that no tool in
//                   the package reaches ("routes" field of each tool), and, listed
//                   separately by actor, every actor expected to circumvent or undermine
//                   any tool in it, with the reason from the tool page (this list absorbs
//                   rule 8, which the pages no longer show on its own).
//  11. Asks         for each tool in the package, its invasiveness and burden words.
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

  // The rules table, as {ruleId: {toolId: "Verifies" | "Helps" | "—"}}. A row names, by
  // tool name, the tools that verify the rule directly (fourth column) and the complementary
  // tools (fifth column); every other tool has no bearing on the rule. The builder offers
  // every rule, whether or not the page's summary shows it.
  function ruleCells(data) {
    var out = {};
    var rules = data.rules;
    if (!rules || !rules.rows) { return out; }
    var idByName = {};
    data.interventions.forEach(function (iv) { idByName[iv.name] = iv.id; });
    function names(cell) { return cell === "\u2014" ? [] : cell.split("; "); }
    rules.rows.forEach(function (row, i) {
      var rule = rules.items[i];
      if (!rule) { return; }
      out[rule.id] = {};
      data.interventions.forEach(function (iv) { out[rule.id][iv.id] = "\u2014"; });
      names(row[3]).forEach(function (n) { if (idByName[n]) { out[rule.id][idByName[n]] = "Verifies"; } });
      names(row[4]).forEach(function (n) { if (idByName[n]) { out[rule.id][idByName[n]] = "Helps"; } });
    });
    return out;
  }

  function ruleById(data, id) {
    return ((data.rules && data.rules.items) || []).filter(function (r) { return r.id === id; })[0] || null;
  }

  // "—" means the tool has no bearing on the rule. No rule chosen: everything bears.
  function bearsOnRule(toolId, ruleId, cells) {
    if (!ruleId || ruleId === "any" || !cells[ruleId]) { return true; }
    var cell = cells[ruleId][toolId];
    return cell !== undefined && cell !== "\u2014";
  }

  // ---------- what must be established to verify a rule ----------

  // A cell of an objectives table names tools by name, each with an optional note in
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

  // The proposals, read from the rules table (third column), in the order of the
  // ranking table's columns. Each has an id made from its name, and the ids of its rules.
  function slug(name) { return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }
  function proposalList(data) {
    var rules = data.rules || { rows: [], items: [] };
    var byName = {};
    var order = ((data.ranking && data.ranking.header) || []).slice(1);
    rules.rows.forEach(function (row, i) {
      if (!rules.items[i] || row[2] === "\u2014") { return; }
      row[2].split("; ").forEach(function (name) {
        if (!byName[name]) { byName[name] = []; if (order.indexOf(name) === -1) { order.push(name); } }
        byName[name].push(rules.items[i].id);
      });
    });
    return order.filter(function (name) { return byName[name]; }).map(function (name) {
      return { id: slug(name), name: name, rules: byName[name] };
    });
  }
  function proposalById(data, id) {
    return proposalList(data).filter(function (p) { return p.id === id; })[0] || null;
  }

  // What the choices ask to verify: one rule, the rules of one proposal, or (nothing
  // chosen) every rule. "filter" says whether tools with no bearing are left out.
  function scopeOf(data, choices) {
    var proposal = choices.proposal && choices.proposal !== "any" ? proposalById(data, choices.proposal) : null;
    if (proposal) { return { proposal: proposal, rule: null, ruleIds: proposal.rules.slice(), filter: true }; }
    var rule = choices.rule && choices.rule !== "any" ? ruleById(data, choices.rule) : null;
    if (rule) { return { proposal: null, rule: rule, ruleIds: [rule.id], filter: true }; }
    return { proposal: null, rule: null, ruleIds: ((data.rules && data.rules.items) || []).map(function (r) { return r.id; }), filter: false };
  }

  // For each rule, each thing that must be established and where a set of tools leaves it:
  // "established" (a tool in the set can establish it), "supported" (a tool in the set
  // supplies evidence only) or "open". Tools outside the set that would establish or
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

  // Every supporting measure a tool requires, directly or through another supporting
  // measure (dependsOn, followed recursively), nearest first. The tool itself is not included.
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

  // 0 for a tool that depends on nothing, 1 for a tool that depends only on
  // such tools, and so on. Used to put supporting measures first.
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
      proposal: typeof choices.proposal === "string" && choices.proposal ? choices.proposal : "any",
      tools: Array.isArray(choices.tools) && choices.tools.length ? choices.tools.filter(function (t) { return typeof t === "string"; }) : null
    };
  }

  function buildPackage(data, method, rawChoices) {
    var choices = normaliseChoices(rawChoices, method);
    var interventions = data.interventions;
    var map = byId(interventions);
    var weights = computeWeights(choices.priorities, method);
    var cells = ruleCells(data);
    if (choices.rule !== "any" && !ruleById(data, choices.rule)) { choices.rule = "any"; }
    if (choices.proposal !== "any" && !proposalById(data, choices.proposal)) { choices.proposal = "any"; }
    if (choices.proposal !== "any") { choices.rule = "any"; }
    var scope = scopeOf(data, choices);
    // Tools picked by hand replace the selection rules; unknown ids are dropped.
    var manual = choices.tools ? interventions.map(function (iv) { return iv.id; }).filter(function (id) { return choices.tools.indexOf(id) !== -1; }) : [];
    choices.tools = manual.length ? manual : null;

    // One row per tool: its fit and whether it passes each test. Rule 4 looks at the
    // tool and at its whole chain of supporting measures, and at the chosen rule.
    var rows = interventions.map(function (iv) {
      var fit = computeFit(iv, weights, method);
      var withinLimit = withinInvasivenessLimit(iv, choices.maxInvasiveness, method);
      var chain = supportChain(iv.id, map);
      var blockedBy = chain.filter(function (dep) { return !withinInvasivenessLimit(map[dep], choices.maxInvasiveness, method); });
      var bears = !scope.filter || scope.ruleIds.some(function (rid) { return bearsOnRule(iv.id, rid, cells); });
      var ruleCell = choices.rule !== "any" && cells[choices.rule] ? cells[choices.rule][iv.id] : null;
      var feasible = withinLimit && blockedBy.length === 0 && bears;
      var meets = meetsThreshold(fit, method);
      // A tool that establishes part of what is to be verified is included whatever its fit.
      var establishes = scope.filter && scope.ruleIds.some(function (rid) { return cells[rid] && cells[rid][iv.id] === "Verifies"; });
      return {
        id: iv.id, fit: fit, withinLimit: withinLimit, supportChain: chain, blockedBy: blockedBy,
        bearsOnRule: bears, ruleCell: ruleCell, establishes: establishes,
        feasible: feasible, meetsThreshold: meets, qualifies: feasible && (meets || establishes)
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
      var reason = choices.tools ? "notChosen" : !r.bearsOnRule ? "rule" : !r.withinLimit ? "invasiveness" : r.blockedBy.length ? "supportingMeasure" : "fit";
      return { id: r.id, reason: reason, blockedBy: r.blockedBy.slice(), meetsThreshold: r.meetsThreshold, fit: r.fit };
    });

    // Rule 8: the trailing state's stance and reason, for each tool in the package.
    var rivalNotes = layers.map(function (layer) {
      return { id: layer.id, stances: map[layer.id].stances.trailingState, note: map[layer.id].why.trailingState };
    });

    // Rule 10: blind spots. Routes no tool in the package reaches; actors expected to
    // circumvent or undermine any tool in it.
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
      scope: scope,
      coverage: noneWithinLimit ? null : coverage(data, scope.ruleIds, resolved.ids)
    };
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

  // ---------- rule 9: wording ----------

  // Every sentence below is built from the user's choices and the scores.
  // Nothing is asserted that the data does not contain.
  function explain(result, data, method) {
    var map = byId(data.interventions);
    var choices = result.choices;
    var threshold = method.builder.threshold.toFixed(1);
    var out = { priorities: "", why: [], givesUp: "", notes: [] };

    // Sentence 1: what the user asked for.
    if (!choices.priorities.length) {
      out.priorities = "No priority was selected, so every criterion counts equally.";
    } else {
      var phrases = choices.priorities.map(function (p) { return criterionById(method, p).phrase; });
      var ratio = method.builder.pickedWeight / method.builder.baseWeight;
      out.priorities = "The selected priorities are " + joinList(phrases) + ". " +
        (phrases.length === 1 ? "It counts " : "Each counts ") + ratio + " times as much as the other criteria.";
    }

    var cells = ruleCells(data);
    var scope = result.scope || scopeOf(data, choices);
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
      if (verifies.length) { parts.push(joinList(verifies) + (verifies.length === 1 ? " establishes part of what must be shown" : " each establish part of what must be shown")); }
      if (helps.length) { parts.push(joinList(helps) + (helps.length === 1 ? " only adds" : " only add") + " supporting evidence"); }
      var lead = scope.proposal
        ? "For the proposal to verify (" + scope.proposal.name + "), which imposes " +
          joinList(scope.ruleIds.map(function (rid) { return lower(ruleById(data, rid).name); })) + ", "
        : "For the rule to verify (" + lower(rule.name) + "), ";
      out.rule = lead + (parts.length ? parts.join("; ") + "." : "no tool here bears on it.") +
        (scope.proposal ? " Tools with no bearing on its rules are left out." : " Tools with no bearing on the rule are left out.");
    }

    if (result.noneWithinLimit) {
      var noneBear = result.rows.every(function (r) { return !r.bearsOnRule; });
      out.why.push(noneBear
        ? "No tool here bears on the chosen rule, so there is no package to show. This is a gap in the toolkit, not a result of the other choices."
        : rule
          ? "No tool that bears on the rule is, together with its supporting measures, within the limit on invasiveness for AI labs, so there is no package to show. A higher limit shows more options."
          : "No tool, together with its supporting measures, is within the limit on invasiveness for AI labs, so there is no package to show. A higher limit shows more options.");
      return out;
    }

    if (result.manual) {
      // Tools picked by hand: the selection rules were not applied, so there is nothing
      // to say about fit; only the supporting measures that were added.
      out.priorities = "The tools in this package were chosen by hand, so the priorities and the limit on invasiveness were not applied.";
      result.layers.forEach(function (layer) {
        if (layer.role === "supporting") {
          out.why.push(map[layer.id].name + " is added as a supporting measure for " +
            joinList(layer.supportFor.map(function (d) { return inText(map[d]); })) + ".");
        }
      });
    } else {
    // Sentence 2: why these tools.
    if (result.noneQualify) {
      var closest = map[result.selected[0]];
      out.why.push("No option fits the priorities well: none reaches an overall fit of " + threshold +
        " out of 5. The closest is " + inText(closest) + ", shown here.");
    } else if (!choices.priorities.length) {
      out.why.push(scope.filter
        ? "Each tool shown establishes part of what must be shown, or only adds evidence and has an overall fit of at least " + threshold +
          " out of 5, or is needed as a supporting measure."
        : "Each tool shown either has an overall fit of at least " + threshold +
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

      // Optional pairing sentence: a selected tool is weak on a priority that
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

    // Notes: one per tool that needs a word of explanation.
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
      if (ex.reason === "rule") {
        out.notes.push(iv.name + " is left out: it has no bearing on the chosen rule.");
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

    // Blind spots (rule 10), as sentences.
    var bs = result.blindSpots;
    var routeLabel = function (r) { return (method.routes || {})[r] || r; };
    out.blindSpots = [];
    if (bs.missedRoutes.length) {
      out.blindSpots.push("Routes to more capable AI that no tool in this package reaches: " + joinList(bs.missedRoutes.map(routeLabel)) + ".");
    } else {
      out.blindSpots.push("Every route to more capable AI is reached by at least one tool in this package.");
    }
    if (bs.partlyRoutes.length) {
      out.blindSpots.push("Reached only in part: " + joinList(bs.partlyRoutes.map(routeLabel)) + ".");
    }
    // Who would work around it: grouped by actor, in the order of method.actors, each tool
    // with its stance and the reason from the tool page.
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
    lines.push("Suggested verification package (" + (data.siteTitle || "") + ")");
    lines.push("Rule to verify: " + (rule ? rule.name : "any"));
    if (result.scope.proposal) {
      lines.push("Proposal to verify: " + result.scope.proposal.name + " (rules: " +
        result.scope.ruleIds.map(function (rid) { return ruleById(data, rid).name; }).join(", ") + ")");
    }
    if (result.manual) { lines.push("Tools chosen by hand."); }
    lines.push("Priorities: " + (result.choices.priorities.length
      ? result.choices.priorities.map(function (p) { return criterionById(method, p).priorityLabel; }).join(", ") : "all criteria equally"));
    lines.push("Maximum invasiveness for AI labs: " + (limitWords[result.choices.maxInvasiveness] || result.choices.maxInvasiveness));
    lines.push("");
    if (result.noneWithinLimit) {
      lines.push(text.why.join(" "));
      return lines.join("\n");
    }
    lines.push("Tools:");
    describeChain(result, data).forEach(function (c) { lines.push("- " + c.name + " (" + c.label.toLowerCase() + ")"); });
    lines.push("");
    if (text.rule) { lines.push(text.rule); }
    lines.push(text.priorities + " " + text.why.join(" "));
    if (text.givesUp) { lines.push(text.givesUp); }
    text.notes.forEach(function (n) { lines.push("- " + n); });
    lines.push("");
    lines.push("What this package establishes:");
    var statusWord = { established: "Established", supported: "Supported", open: "Open" };
    function named(list) {
      return list.map(function (x) { return map[x.id].name + (x.note ? " (" + x.note + ")" : ""); }).join("; ");
    }
    result.coverage.rules.forEach(function (r) {
      lines.push(r.name + ": " + r.established + " of " + r.total + " established");
      r.objectives.forEach(function (o) {
        var by = o.status === "established" ? named(o.establishedBy) : o.status === "supported" ? named(o.supportedBy) : "";
        lines.push("- " + statusWord[o.status] + ": " + o.text + (by ? " [" + by + "]" : "") + ". Stays open: " + o.open);
      });
    });
    lines.push("");
    lines.push("What it asks for:");
    result.asks.forEach(function (a) {
      lines.push("- " + map[a.id].name + ": invasiveness for AI labs " + wordFor(criterionById(method, "invasiveness"), a.invasiveness, method).toLowerCase() +
        ", burden on government " + wordFor(criterionById(method, "burden"), a.burden, method).toLowerCase());
    });
    lines.push("");
    lines.push("Who would work around it:");
    if (text.workarounds.length) {
      text.workarounds.forEach(function (g) {
        g.tools.forEach(function (w) {
          lines.push("- " + g.actor + ", " + map[w.id].name + " (" + w.stances.map(function (s) { return method.stances[s].toLowerCase(); }).join(", ") + "): " + w.note);
        });
      });
    } else {
      lines.push("- Every actor is expected to cooperate with every tool in this package.");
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
    objectivesFor: objectivesFor,
    proposalList: proposalList,
    scopeOf: scopeOf,
    coverage: coverage,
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
