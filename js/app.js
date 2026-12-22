// Pacing explorer: draws the main page (index.html) and the mechanism pages (tool.html#<id>).
// Data comes from data/*.js, the package-builder rules from js/builder.js.
// No network calls, no storage, no tracking.

(function () {
  "use strict";

  var DATA = window.PACING_DATA;
  var GLOSSARY = window.PACING_GLOSSARY;
  var METHOD = window.PACING_METHOD;
  var B = window.PacingBuilder;

  var view = document.getElementById("view");
  var tooltip = document.getElementById("tooltip");
  var page = document.body.getAttribute("data-page");

  if (!DATA || !GLOSSARY || !METHOD || !B) {
    view.textContent = "The page could not load its data files. Check that the data and js folders sit next to this page.";
    return;
  }

  B.expandProposals(DATA);
  var L = METHOD.labels;
  var T = METHOD.sectionTitles;
  var interventions = DATA.interventions;
  var byId = {}, byName = {};
  interventions.forEach(function (iv) { byId[iv.id] = iv; byName[iv.name] = iv; });

  // Colours come from data/method.js so there is one place to change them.
  Object.keys(METHOD.colours).forEach(function (k) {
    document.documentElement.style.setProperty("--c-" + k, METHOD.colours[k]);
  });

  // ---------- small DOM helpers ----------

  function append(node, children) {
    if (children === null || children === undefined || children === false) { return; }
    if (Array.isArray(children)) { children.forEach(function (c) { append(node, c); }); return; }
    if (typeof children === "string" || typeof children === "number") {
      node.appendChild(document.createTextNode(String(children)));
      return;
    }
    node.appendChild(children);
  }

  function h(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === false || v === null || v === undefined) { return; }
        if (k === "class") { node.className = v; }
        else if (k.slice(0, 2) === "on") { node.addEventListener(k.slice(2), v); }
        else { node.setAttribute(k, v === true ? "" : v); }
      });
    }
    append(node, children);
    return node;
  }

  function criterion(id) {
    return METHOD.criteria.filter(function (c) { return c.id === id; })[0];
  }

  // A link to a mechanism's page. It carries the page the reader is on, with their choices, so that
  // the mechanism's page can lead back to exactly that page.
  function toolHref(id) {
    var back = page === "package" ? "package.html" + location.search
      : page === "tool" ? cameFrom()
      : location.search ? "index.html" + location.search + "#tools" : "";
    return "tool.html" + (back ? "?back=" + encodeURIComponent(back) : "") + "#" + id;
  }
  // Where a mechanism's page leads back to: the package or the main page the reader came from.
  function cameFrom() {
    var back = new URLSearchParams(location.search).get("back") || "";
    return /^(package|index)\.html(\?[^#]*)?(#[\w-]*)?$/.test(back) ? back : "";
  }

  // ---------- rich text: **bold**, *italic*, [links](https://...), glossary terms ----------

  var termIndex = {};
  var termPatterns = [];
  GLOSSARY.forEach(function (entry, i) {
    entry.match.forEach(function (m) { termIndex[m.toLowerCase()] = i; termPatterns.push(m); });
  });
  termPatterns.sort(function (a, b) { return b.length - a.length; });
  var termRegex = new RegExp(
    "(^|[^A-Za-z0-9-])(" +
    termPatterns.map(function (p) { return p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") +
    ")(?![A-Za-z0-9-])", "gi");

  // A context remembers which glossary terms have been underlined already on this page.
  function newCtx(from) {
    var seen = {};
    if (from) { Object.keys(from.seen).forEach(function (k) { seen[k] = true; }); }
    return { seen: seen };
  }

  function linkTerms(piece, ctx, frag) {
    if (!ctx) { frag.appendChild(document.createTextNode(piece)); return; }
    var last = 0;
    var m;
    termRegex.lastIndex = 0;
    while ((m = termRegex.exec(piece)) !== null) {
      var idx = termIndex[m[2].toLowerCase()];
      if (idx === undefined || ctx.seen[idx]) { continue; }
      ctx.seen[idx] = true;
      var start = m.index + m[1].length;
      frag.appendChild(document.createTextNode(piece.slice(last, start)));
      frag.appendChild(h("button", { type: "button", class: "term", "data-term": idx, "aria-expanded": "false" }, m[2]));
      last = start + m[2].length;
    }
    frag.appendChild(document.createTextNode(piece.slice(last)));
  }

  // **bold** and *italic*, with glossary terms underlined.
  function emphasis(str, ctx) {
    var frag = document.createDocumentFragment();
    String(str).split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).forEach(function (part) {
      if (!part) { return; }
      var m = /^\*\*([^*]+)\*\*$/.exec(part);
      if (m) { var strong = h("strong"); linkTerms(m[1], ctx, strong); frag.appendChild(strong); return; }
      m = /^\*([^*]+)\*$/.exec(part);
      if (m) { var em = h("em"); linkTerms(m[1], ctx, em); frag.appendChild(em); return; }
      linkTerms(part, ctx, frag);
    });
    return frag;
  }

  // Links open in a new tab and load nothing until they are clicked. Only http(s) addresses become links.
  // Glossary terms are not underlined inside link text.
  // ctx null = no glossary tooltips (used inside tables of figures and in the sources).
  function rich(str, ctx) {
    var frag = document.createDocumentFragment();
    var text = String(str);
    var re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
    var last = 0;
    var m;
    while ((m = re.exec(text)) !== null) {
      frag.appendChild(emphasis(text.slice(last, m.index), ctx));
      if (/^https?:\/\//i.test(m[2])) {
        frag.appendChild(h("a", { href: m[2], target: "_blank", rel: "noopener noreferrer" }, emphasis(m[1], null)));
      } else {
        frag.appendChild(emphasis(m[0], ctx));
      }
      last = m.index + m[0].length;
    }
    frag.appendChild(emphasis(text.slice(last), ctx));
    return frag;
  }

  function para(str, ctx) { return h("p", null, rich(str, ctx)); }

  // Paragraphs and lists: [{type: "p", text}, {type: "ul" | "ol", items: [...]}].
  function richBlocks(blocks, ctx) {
    return blocks.map(function (b) {
      if (b.type === "p") { return para(b.text, ctx); }
      return h(b.type, { class: "bullets" }, b.items.map(function (it) { return h("li", null, rich(it, ctx)); }));
    });
  }

  // The key to the scores: one row per criterion, its levels as a numbered list (a column per level
  // does not fit the page). The levels may hold glossary terms.
  function scoreKey(key, ctx) {
    return h("div", { class: "table-scroll", tabindex: "0", role: "region", "aria-label": T.howWeScore }, h("table", { class: "data-table score-key" }, [
      h("thead", null, h("tr", null, [key.header[0], L.levels].map(function (c) { return h("th", { scope: "col" }, c); }))),
      h("tbody", null, key.rows.map(function (r) {
        return h("tr", null, [
          h("th", { scope: "row", "data-label": key.header[0] }, r[0]),
          h("td", { "data-label": L.levels }, h("ol", { class: "levels" }, r.slice(1).map(function (c) { return h("li", null, rich(c, ctx)); })))
        ]);
      }))
    ]));
  }

  function table(header, rows, cls, firstColHeader, label) {
    return h("div", { class: "table-scroll", tabindex: "0", role: "region", "aria-label": label }, h("table", { class: "data-table " + cls }, [
      h("thead", null, h("tr", null, header.map(function (c) { return h("th", { scope: "col" }, c); }))),
      h("tbody", null, rows.map(function (r) {
        return h("tr", null, r.map(function (c, i) {
          return i === 0 && firstColHeader ? h("th", { scope: "row", "data-label": header[i] }, c) : h("td", { "data-label": header[i] }, c);
        }));
      }))
    ]));
  }

  // ---------- one shared tooltip (glossary terms) ----------

  var tipAnchor = null;
  var tipPinned = false;
  var tipCloseTimer = null;

  function showTip(anchor, content, pinned) {
    hideTip();
    tooltip.textContent = "";
    append(tooltip, content);
    tooltip.hidden = false;
    tipAnchor = anchor;
    tipPinned = !!pinned;
    anchor.setAttribute("aria-describedby", "tooltip");
    anchor.setAttribute("aria-expanded", "true");
    var r = anchor.getBoundingClientRect();
    var tw = tooltip.offsetWidth;
    var th = tooltip.offsetHeight;
    var left = Math.min(Math.max(8, r.left + r.width / 2 - tw / 2), window.innerWidth - tw - 8);
    var top = r.bottom + 8;
    if (top + th > window.innerHeight - 8 && r.top - th - 8 > 0) { top = r.top - th - 8; }
    tooltip.style.left = Math.max(8, left) + "px";
    tooltip.style.top = top + "px";
  }

  function hideTip() {
    window.clearTimeout(tipCloseTimer);
    if (tipAnchor) {
      tipAnchor.removeAttribute("aria-describedby");
      tipAnchor.setAttribute("aria-expanded", "false");
    }
    tipAnchor = null;
    tipPinned = false;
    tooltip.hidden = true;
  }

  function termTip(button, pinned) {
    var entry = GLOSSARY[Number(button.getAttribute("data-term"))];
    if (!entry) { return; }
    showTip(button, [h("strong", null, entry.term), h("span", { class: "def" }, entry.definition)], pinned);
  }

  function closestTerm(target) {
    return target && target.closest ? target.closest("button.term") : null;
  }

  function deferTipClose() {
    window.clearTimeout(tipCloseTimer);
    tipCloseTimer = window.setTimeout(function () {
      if (!tipPinned && document.activeElement !== tipAnchor) { hideTip(); }
    }, 180);
  }
  tooltip.addEventListener("mouseenter", function () { window.clearTimeout(tipCloseTimer); });
  tooltip.addEventListener("mouseleave", deferTipClose);
  document.addEventListener("mouseover", function (e) {
    var t = closestTerm(e.target);
    if (t) {
      window.clearTimeout(tipCloseTimer);
      if (!tipPinned && t !== tipAnchor) { termTip(t, false); }
    }
  });
  document.addEventListener("mouseout", function (e) {
    var t = closestTerm(e.target);
    if (t && !t.contains(e.relatedTarget) && !tooltip.contains(e.relatedTarget)) { deferTipClose(); }
  });
  document.addEventListener("focusin", function (e) {
    var t = closestTerm(e.target);
    if (t && !tipPinned) { termTip(t, false); }
  });
  document.addEventListener("focusout", function (e) {
    if (closestTerm(e.target)) { hideTip(); }
  });
  document.addEventListener("click", function (e) {
    var t = closestTerm(e.target);
    if (t) {
      if (tipPinned && tipAnchor === t) { hideTip(); } else { termTip(t, true); }
    } else if (tipPinned && !tooltip.contains(e.target)) {
      hideTip();
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { hideTip(); }
  });
  window.addEventListener("scroll", function () { if (!tooltip.hidden) { hideTip(); } }, { passive: true });

  // ---------- stance badges, ranking badges ----------

  function stanceBadges(stances) {
    return h("span", { class: "badges" }, stances.map(function (s) { return h("span", { class: "badge-stance stance-" + s }, METHOD.stances[s]); }));
  }

  function rankBadge(value) {
    var kind = { Core: "core", Partial: "partial", Option: "option", Verifies: "core", Helps: "partial" }[value] || "none";
    return h("span", { class: "rank rank-" + kind }, value);
  }

  // ---------- score meters ----------

  function dots(c, score) {
    var box = h("span", { class: "dots dots-" + c.kind, "aria-hidden": "true" });
    for (var i = 1; i <= 5; i++) { box.appendChild(h("span", { class: "pip" + (i <= score ? " on" : "") })); }
    return box;
  }

  // One row: label, five marks, word. Activate with a click, Enter, or Space to read the justification.
  function rubricRow(c) {
    return (METHOD.howWeScore.table.rows || []).filter(function (r) { return r[0] === c.label; })[0];
  }

  function meterRow(c, scoreObj, id) {
    var score = scoreObj.score;
    var pinned = false;
    var rubric = rubricRow(c);
    var confidence = (METHOD.confidenceWords || {})[scoreObj.confidence];
    // Under the justification: the failure scenario the score was given for (when the run named one),
    // the definition of the level scored, and how far the runs agreed.
    var note = h("div", { class: "justification", id: id, hidden: true }, [
      h("p", null, rich(scoreObj.justification, null)),
      scoreObj.scenario ? h("p", { class: "rubric" }, [h("span", { class: "rubric-lead" }, L.scenario + ": "), scoreObj.scenario]) : null,
      rubric ? h("p", { class: "rubric" }, [
        h("span", { class: "rubric-lead" }, L.onThisScale + ": "),
        score + " means \u201c" + rubric[score] + "\u201d. ",
        page === "tool" ? h("a", { href: "#" + location.hash.slice(1).split("/")[0] + "/how-we-score" }, T.howWeScore + " \u2193") : null
      ]) : null,
      confidence ? h("p", { class: "rubric" }, [h("span", { class: "rubric-lead" }, L.confidence + ": "), confidence]) : null
    ]);
    var row = h("button", { type: "button", class: "meter-row", "aria-expanded": "false", "aria-controls": id }, [
      h("span", { class: "meter-label" }, c.label),
      h("span", { class: "meter-reading" }, [
        dots(c, score),
        h("span", { class: "meter-word" }, B.wordFor(c, score, METHOD))
      ]),
      h("span", { class: "visually-hidden" }, " (" + score + " out of 5)"),
      h("span", { class: "chev", "aria-hidden": "true" })
    ]);
    function show(open) {
      note.hidden = !open;
      row.setAttribute("aria-expanded", open ? "true" : "false");
    }
    row.addEventListener("click", function () {
      pinned = !pinned;
      show(pinned);
    });
    return h("li", { class: "meter-item" }, [row, note]);
  }

  // =====================================================================
  // THE MAIN PAGE
  // =====================================================================

  var homeOrder = ["introduction", "methodology", "proposals", "tools", "builder", "appendix"];
  // The contents list: the numbered sections, each with its subsections.
  function methodId(title) { return "method-" + title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }
  var homeContents = [
    { id: "introduction", label: L.introduction },
    { id: "methodology", label: T.methodology, children: DATA.methodology.parts.map(function (part) { return { id: methodId(part.title), label: part.title }; }) },
    { id: "proposals", label: T.proposals, children: [{ id: "explore-proposals", label: L.exploreProposals }, { id: "implicit-gaps", label: L.whatEachSays }, { id: "decompose-rules", label: L.decompose }] },
    { id: "tools", label: T.tools, children: [{ id: "most-core", label: L.reliesOn }, { id: "explore-mechanisms", label: L.exploreMechanisms }, { id: "strategic-considerations", label: L.strategicConsiderations }] },
    { id: "builder", label: T.builder },
    { id: "appendix", label: T.appendix, children: [{ id: "our-classifications", label: "Our classifications" }, { id: "glossary", label: T.glossary }, { id: "sources", label: L.sources }] }
  ];

  // The proposals ticked in "Explore proposals". The tables that follow show only these.
  // The choice travels in the address ("proposals="); nothing is stored in the browser.
  function slug(name) { return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }
  // With no "proposals=" in the address, the proposals of METHOD.defaultSelectedProposals are
  // ticked; "proposals=none" means the visitor has unticked everything.
  var proposalsParam = new URLSearchParams(location.search).get("proposals");
  var selectedProposals = proposalsParam === null ? (METHOD.defaultSelectedProposals || []).slice()
    : proposalsParam.split(",").filter(function (id) { return id && id !== "none"; });
  var selectionListeners = [];
  function selectedNames() {
    return DATA.proposals.filters.rows.map(function (row) { return row[0]; }).filter(function (name) { return selectedProposals.indexOf(slug(name)) !== -1; });
  }
  function setSelectedProposals(ids) {
    selectedProposals = ids;
    var params = new URLSearchParams(location.search);
    params.set("proposals", ids.length ? ids.join(",") : "none");
    var query = params.toString();
    history.replaceState(null, "", location.pathname + (query ? "?" + query : "") + location.hash);
    selectionListeners.forEach(function (fn) { fn(); });
  }
  var TOP_N = METHOD.topN || 5;

  function sectionHead(id, title) {
    var index = homeOrder.indexOf(id) + 1;
    return h("div", { class: "section-heading" }, [
      h("span", { class: "section-index", "aria-hidden": "true" }, "0" + index),
      h("h2", { id: id + "-title" }, title)
    ]);
  }

  function contents(entries, extra) {
    return h("nav", { class: "toc", "aria-label": "Table of contents" }, [
      h("p", { class: "toc-heading" }, "Table of contents"),
      h("button", { type: "button", class: "toc-toggle", "aria-expanded": "false", "aria-controls": "contents-list" }, [
        h("span", { class: "toc-mobile-prefix" }, "Contents"),
        h("span", { class: "toc-current" }, "Table of contents"),
        h("span", { class: "menu-icon", "aria-hidden": "true" })
      ]),
      h("ol", { id: "contents-list" }, entries.map(function (entry, i) {
        return h("li", null, [
          h("a", { href: entry.href || "#" + entry.id, "data-section": entry.id }, [
            h("span", { class: "toc-number", "aria-hidden": "true" }, "0" + (i + 1)),
            h("span", null, entry.label)
          ]),
          entry.children ? h("ol", { class: "toc-sub" }, entry.children.map(function (child) {
            return h("li", null, h("a", { class: "toc-sub-link", href: "#" + child.id, "data-section": child.id }, h("span", null, child.label)));
          })) : null
        ]);
      })),
      extra || null,
      h("a", { class: "back-top", href: "#", "data-top": true }, "Back to top ↑")
    ]);
  }

  function renderMasthead() {
    document.body.insertBefore(h("header", { class: "masthead" },
      h("div", { class: "masthead-inner" }, [
        h("a", { class: "brand", href: "index.html", "aria-label": "Pacing the frontier: how to verify agreements? (Home)" }, [
          h("span", { class: "brand-mark", "aria-hidden": "true" }), "Pacing the frontier: how to verify agreements?"
        ]),
        h("nav", { "aria-label": "Main navigation" }, [
          h("a", { href: page === "home" ? "#glossary" : "index.html#glossary", onclick: function () {
            if (page === "home") { scrollToSection("glossary", true); }
          } }, T.glossary)
        ])
      ])
    ), document.getElementById("main"));
  }

  // Executive summary: a boxed summary under the title, then the three policy questions,
  // each a full-width door to the section that answers it.
  function renderSummary(ctx) {
    var sm = DATA.summary;
    return h("section", { class: "summary", id: "summary", "aria-labelledby": "summary-title" }, [
      h("h2", { id: "summary-title", class: "summary-title" }, T.summary),
      sm.paragraphs.map(function (ptext) { return h("p", { class: "summary-text" }, rich(ptext, ctx)); }),
      h("ul", { class: "doors" }, sm.doors.map(function (d) {
        var m = /^\*\*(.+?)\*\*\s*(.*)$/.exec(d.text);
        return h("li", { class: "door" }, h("a", { href: d.href, onclick: function () { scrollToSection(d.href.slice(1), true); } }, [
          h("span", { class: "door-question" }, m ? m[1] : d.text),
          h("span", { class: "door-arrow", "aria-hidden": "true" }, "\u2193")
        ]));
      }))
    ]);
  }

  // "Where the proposals sit": a 3 x 3 grid, one cell per combination of the two axes.
  // Figures are numbered in the order they appear on the page. In the text, a line
  // "[Figure: title]" just before a drawing becomes its caption.
  var figureCount = 0;
  function figureCaption(title) {
    figureCount += 1;
    return h("p", { class: "caption" }, [h("span", { class: "caption-number" }, "Figure " + figureCount), " \u00b7 ", title]);
  }
  var FIGURE_LINE = /^\[Figure: (.+)\]$/;

  // A caption: the table or figure number, then its title.
  function caption(key, title) {
    var num = (METHOD.captions || {})[key];
    return h("p", { class: "caption" }, num ? [h("span", { class: "caption-number" }, num), " \u00b7 ", title] : title);
  }

  function renderMap(ctx) {
    var mp = DATA.proposals.map;
    var cells = [];
    for (var scope = 3; scope >= 1; scope--) {
      for (var slow = 1; slow <= 3; slow++) {
        var here = mp.points.filter(function (pt) { return pt.slow === slow && pt.scope === scope; });
        cells.push(h("div", { class: "map-cell" + (here.length ? " has-points" : ""), role: "cell" },
          here.length ? h("ul", { class: "map-points" }, here.map(function (pt) { return h("li", null, pt.name); })) : null));
      }
    }
    var grid = h("div", { class: "map", role: "table", "aria-label": L.whereTheySit }, [
      h("div", { class: "map-y-label" }, h("span", null, mp.scopeAxis.label)),
      h("div", { class: "map-y-steps" }, mp.scopeAxis.steps.slice().reverse().map(function (s) { return h("span", null, s); })),
      h("div", { class: "map-grid" }, cells),
      h("div", { class: "map-x-steps" }, mp.slowAxis.steps.map(function (s) { return h("span", null, s); })),
      h("div", { class: "map-x-label" }, mp.slowAxis.label)
    ]);
    return h("div", { class: "map-block", id: "invasiveness-differences" }, [
      h("h3", null, L.invasivenessDifferences),
      para(mp.paragraphs[0], ctx),
      caption("map", L.whereTheySit),
      grid,
      mp.paragraphs.slice(1).map(function (ptext) { return para(ptext, ctx); })
    ]);
  }

  // A cell that lists names ("; "-separated) becomes a bulleted list; mechanism names link to their page.
  function toolList(cell) {
    if (cell === "\u2014") { return "\u2014"; }
    var idByName = {};
    interventions.forEach(function (iv) { idByName[iv.name] = iv.id; });
    return h("ul", { class: "cell-list" }, cell.split("; ").map(function (name) {
      return h("li", null, idByName[name] ? h("a", { href: toolHref(idByName[name]) }, name) : name);
    }));
  }

  // A search box and groups of filter chips, shared by the two "Explore" subsections.
  function searchBox(id, label, onInput) {
    return h("div", { class: "explore-search" }, [
      h("label", { for: id, class: "visually-hidden" }, label),
      h("input", { type: "search", id: id, placeholder: label, oninput: function (e) { onInput(e.target.value.trim().toLowerCase()); } })
    ]);
  }
  // A filter is a menu: "Any", then its options. "picked" holds the option chosen, if any.
  function selectFilter(id, label, options, picked, onChange, countFor, registry) {
    var select = h("select", { id: id, onchange: function (e) {
      picked.length = 0;
      if (e.target.value) { picked.push(e.target.value); }
      onChange();
    } }, [h("option", { value: "" }, L.anyOption)].concat(options.map(function (opt) { return h("option", { value: opt }, opt); })));
    // An option that would leave nothing, given the search and the other filters, cannot be chosen.
    function refresh() {
      [].forEach.call(select.options, function (o) {
        if (!o.value) { return; }
        o.disabled = countFor(o.value) === 0 && select.value !== o.value;
      });
    }
    if (countFor) { refresh(); if (registry) { registry.push(refresh); } }
    return h("div", { class: "filter-select" }, [h("label", { for: id, class: "filter-label" }, label), select]);
  }
  // An item passes a group of filters when no option is ticked, or one of its values is.
  function passes(values, picked) {
    return !picked.length || values.some(function (v) { return picked.indexOf(v) !== -1; });
  }

  // Section 01: explore the proposals (search, filter, tick), then what each ticked
  // proposal says about its own verification.
  function renderProposals(pageCtx) {
    var fl = DATA.proposals.filters;
    var proposals = fl.rows.map(function (row, i) {
      var blocks = DATA.proposals.items.filter(function (b) { var m = /^\[\*\*([^*]+)\*\*\]/.exec(b[0].text); return m && m[1] === row[0]; })[0] || DATA.proposals.items[i];
      return { id: slug(row[0]), name: row[0], values: row.slice(1), blocks: blocks, text: (row.join(" ") + " " + JSON.stringify(blocks)).toLowerCase() };
    });
    var query = "";
    var expanded = false;
    var picked = fl.header.slice(1).map(function () { return []; });
    var refreshers = [];
    function countProposals(k) {
      return function (opt) {
        return proposals.filter(function (p) {
          return (!query || p.text.indexOf(query) !== -1) && picked.every(function (set, j) { return j === k ? p.values[k] === opt : passes([p.values[j]], set); });
        }).length;
      };
    }
    var pickList = h("ul", { class: "pick-list" });
    // The list stays closed until it is opened, searched or filtered.
    var showAll = h("button", { type: "button", class: "text-button", "aria-expanded": "false", onclick: function () { expanded = !expanded; drawList(); } }, L.showAllProposals);
    var chosenBox = h("div", { class: "chosen-proposals" });
    var saysBox = h("div", { class: "says-box" });
    var rulesBox = h("div", { class: "says-box" });
    function isSelected(p) { return selectedProposals.indexOf(p.id) !== -1; }
    function shown() {
      return proposals.filter(function (p) {
        return (!query || p.text.indexOf(query) !== -1) && picked.every(function (set, k) { return passes([p.values[k]], set); });
      });
    }
    function select(ids) { setSelectedProposals(proposals.map(function (p) { return p.id; }).filter(function (id) { return ids.indexOf(id) !== -1; })); }
    function drawList() {
      refreshers.forEach(function (f) { f(); });
      pickList.textContent = "";
      var narrowed = !!query || picked.some(function (set) { return set.length; });
      showAll.textContent = expanded ? L.hideProposals : L.showAllProposals;
      showAll.setAttribute("aria-expanded", String(expanded));
      if (!expanded && !narrowed) { return; }
      var list = shown();
      if (!list.length) { pickList.appendChild(h("li", { class: "empty-state" }, L.noMatch)); return; }
      list.forEach(function (p) {
        var input = h("input", { type: "checkbox", value: p.id });
        input.checked = isSelected(p);
        input.addEventListener("change", function () {
          select(input.checked ? selectedProposals.concat([p.id]) : selectedProposals.filter(function (id) { return id !== p.id; }));
        });
        pickList.appendChild(h("li", null, h("label", { class: "choice pick" }, [input, h("span", { class: "pick-name" }, p.name)])));
      });
    }
    function drawChosen() {
      chosenBox.textContent = "";
      var list = proposals.filter(isSelected);
      if (!list.length) { chosenBox.appendChild(h("p", { class: "empty-state" }, L.noneSelected)); return; }
      chosenBox.appendChild(h("ul", { class: "proposal-list" }, list.map(function (p, i) {
        return h("li", null, h("details", { class: "proposal" }, [
          h("summary", null, [
            h("span", null, p.name),
            h("span", { class: "disclosure-icon", "aria-hidden": "true" })
          ]),
          h("div", { class: "proposal-body" }, [].concat(richBlocks(p.blocks, newCtx(pageCtx)), proposalRulesLine(p.name) || []))
        ]));
      })));
    }
    // Tables 1 and 2 always show the proposals listed in METHOD.alwaysShownProposals, then any
    // other proposal that is ticked.
    function tableNames() {
      var fixed = METHOD.alwaysShownProposals || [];
      var first = fixed.map(function (id) { return proposals.filter(function (p) { return p.id === id; })[0]; }).filter(Boolean);
      var rest = proposals.filter(function (p) { return fixed.indexOf(p.id) === -1 && isSelected(p); });
      return first.concat(rest).map(function (p) { return p.name; });
    }
    function drawSays() {
      saysBox.textContent = "";
      saysBox.appendChild(caption("proposalsTable", L.saysTable));
      saysBox.appendChild(saysGrid(newCtx(pageCtx), tableNames(), false));
    }
    function drawRulesGrid() {
      rulesBox.textContent = "";
      rulesBox.appendChild(caption("rulesGrid", L.rulesGridTable));
      rulesBox.appendChild(rulesGrid(tableNames()));
      rulesBox.appendChild(h("p", { class: "rules-legend" }, [
        h("span", null, [ruleMark("full", ""), L.rulesGridMain]), h("span", null, [ruleMark("half", ""), L.rulesGridAlso])
      ]));
    }
    selectionListeners.push(function () { drawList(); drawChosen(); drawSays(); drawRulesGrid(); refreshScrollCues(); });
    drawList(); drawChosen(); drawSays(); drawRulesGrid();
    return h("section", { id: "proposals", "aria-labelledby": "proposals-title" }, [
      sectionHead("proposals", T.proposals),
      h("div", { id: "explore-proposals", class: "subsection" }, [
        h("h3", null, L.exploreProposals), para(DATA.proposals.intro, pageCtx),
        h("div", { class: "explore" }, [
          searchBox("proposal-search", L.searchProposals, function (q) { query = q; drawList(); }),
          h("div", { class: "filters" }, fl.header.slice(1).map(function (label, k) { return selectFilter("proposal-filter-" + k, label, METHOD.proposalFilterOptions[k], picked[k], drawList, countProposals(k), refreshers); })),
          h("p", { class: "field-hint" }, L.selectProposals),
          pickList,
          h("div", { class: "section-actions" }, [
            showAll,
            " ",
            h("button", { type: "button", class: "text-button", onclick: function () { select(selectedProposals.concat(shown().map(function (p) { return p.id; }))); } }, L.selectAll),
            " ",
            h("button", { type: "button", class: "text-button", onclick: function () { select([]); } }, L.selectNone)
          ])
        ]),
        h("h4", { class: "chosen-title" }, L.selectedProposals),
        chosenBox
      ]),
      h("div", { id: "implicit-gaps", class: "subsection summary-block" }, [h("h3", null, L.whatEachSays), para(DATA.ranking.summary.intro, pageCtx), saysBox, para(DATA.ranking.summary.closing, pageCtx)]),
      h("div", { id: "decompose-rules", class: "subsection summary-block" }, [h("h3", null, L.decompose), para(DATA.proposals.decompose.intro, pageCtx), rulesBox])
    ]);
  }

  // Table 2: the proposals down the side, the seven pacing rules across the top, and a tag
  // where a proposal imposes the rule as a main limit or also contains it.
  function ruleMark(kind, label) { return h("span", { class: "mark mark-" + kind, role: "img", "aria-label": label }); }
  function rulesGrid(names) {
    var recs = names.map(function (name) { return DATA.proposalRecords.filter(function (r) { return r.name === name; })[0]; }).filter(Boolean);
    return h("div", { class: "method-grid-wrap table-scroll", tabindex: "0", role: "region", "aria-label": L.rulesGridTable }, h("table", { class: "method-grid rules-grid" }, [
      h("thead", null, h("tr", null, [h("td", null, "")].concat(DATA.rules.items.map(function (item) { return h("th", { scope: "col" }, item.name); })))),
      h("tbody", null, recs.map(function (r) {
        return h("tr", null, [h("th", { scope: "row" }, h("span", { class: "grid-objective" }, r.name))].concat(DATA.rules.items.map(function (item) {
          var main = r.rules.main.indexOf(item.id) !== -1, also = r.rules.also.indexOf(item.id) !== -1;
          return h("td", null, main ? ruleMark("full", L.rulesGridMain) : also ? ruleMark("half", L.rulesGridAlso) : null);
        })));
      }))
    ]));
  }

  // The whole chain, from pacing proposal to verification package: boxes joined by arrows,
  // with the verb that links two boxes under their arrow. "[Chain: box → verb → box → ...]".
  // " | label: last N" at the end puts a bracket with that label under the last N boxes.
  // The group's starting width counts its inner arrow and the padding and border of its boxes,
  // so that its boxes come out as wide as the others (see .flow-box and .flow-link in the styles).
  function chainDrawing(spec) {
    var bracket = /^(.+) \| (.+): last (\d+)$/.exec(spec);
    var parts = (bracket ? bracket[1] : spec).split(" \u2192 ");
    var nodes = parts.map(function (text, i) {
      return i % 2 === 0 ? h("div", { class: "flow-box" }, text)
        : h("div", { class: "flow-link" }, [h("span", { class: "flow-arrow", "aria-hidden": "true" }), h("span", { class: "flow-verb" }, text)]);
    });
    var label = parts.join(" ");
    if (bracket) {
      var span = Number(bracket[3]);
      var grouped = nodes.splice(nodes.length - (2 * span - 1));
      nodes.push(h("div", { class: "flow-group", style: "flex: " + span + " 1 calc(" + ((span - 1) * 4.2) + "rem + " + span + " * (.5rem + 2px))" }, [
        h("div", { class: "flow-group-row" }, grouped),
        h("div", { class: "flow-bracket" }),
        h("div", { class: "flow-bracket-label" }, bracket[2])
      ]));
      label += ". " + bracket[2] + ": " + parts.filter(function (x, i) { return i % 2 === 0; }).slice(-span).join(", ");
    }
    return h("div", { class: "flow", role: "img", "aria-label": label }, nodes);
  }

  // Under a proposal's description: every pacing rule it contains, its main limits first.
  function proposalRulesLine(name) {
    var pr = B.proposalList(DATA).filter(function (x) { return x.name === name; })[0];
    if (!pr) { return null; }
    function names(list) { return list.map(function (id) { return DATA.rules.items.filter(function (r) { return r.id === id; })[0].name; }).join("; "); }
    var also = pr.rules.filter(function (id) { return pr.main.indexOf(id) === -1; });
    var parts = [h("strong", null, "Pacing rules.")];
    if (pr.main.length) { parts.push(" Main limits: " + names(pr.main) + "."); }
    if (also.length) { parts.push(" Also contains: " + names(also) + "."); }
    return h("p", { class: "proposal-rules" }, parts);
  }

  // A table cell whose items are separated by "; " becomes a bulleted list.
  function cellList(cell, ctx) {
    var items = cell.split("; ");
    if (items.length === 1) { return rich(cell, ctx); }
    return h("ul", { class: "cell-list" }, items.map(function (item) {
      return h("li", null, rich(item.charAt(0).toUpperCase() + item.slice(1), ctx));
    }));
  }

  // What each proposal says and leaves unsaid: a grid. Each rule points to the verification
  // the proposal names, or on to "Checks?" when it names none.
  function saysGrid(ctx, names, single) {
    var sm = DATA.ranking.summary;
    var grid = h("div", { class: single ? "says says-single" : "says", role: "table", "aria-label": L.saysTable });
    grid.appendChild(h("div", { class: "says-head", role: "row" }, [sm.header[0], L.saysRule, L.saysNamed, L.saysLeft].map(function (c) {
      return h("div", { class: "says-h", role: "columnheader" }, c);
    })));
    (names || sm.rows.map(function (row) { return row[0]; })).forEach(function (name) {
      var row = sm.rows.filter(function (candidate) { return candidate[0] === name; })[0];
      if (!row) { return; }
      var items = row[1].split("; ");
      var cells = [h("div", { class: "says-name", role: "rowheader", style: "grid-row: span " + items.length }, row[0])];
      items.forEach(function (item) {
        if (item.slice(-1) === ":") {
          cells.push(h("div", { class: "says-group", role: "cell" }, item.slice(0, -1)));
          return;
        }
        var parts = item.split(" \u2192 ");
        var rule = parts[0], named = parts.slice(1).join(" \u2192 ");
        var unsaid = !named || named === "?";
        cells.push(h("div", { class: "says-rule", role: "cell" }, rich(rule, ctx)));
        cells.push(h("div", { class: "says-link" + (unsaid ? " is-unsaid" : ""), role: "cell" }, [
          h("span", { class: "says-line", "aria-hidden": "true" }),
          unsaid ? null : h("span", { class: "says-named" }, rich(named, ctx))
        ]));
        cells.push(h("div", { class: "says-left", role: "cell" }, unsaid ? [h("span", { class: "says-line says-line-end", "aria-hidden": "true" }), h("span", { class: "says-checks" }, L.checks)] : null));
      });
      grid.appendChild(h("div", { class: "says-row", role: "row" }, cells));
    });
    return h("div", { class: "table-scroll", tabindex: "0", role: "region", "aria-label": L.saysTable }, grid);
  }

  // The centrality matrix for the ticked proposals, ranked by a weighted count (Core 1,
  // Partial 0.5, Option 0.2; ties to more Core entries), the most core shown.
  function coreSummary(ctx, names) {
    var rk = DATA.ranking;
    var weight = { Core: 1, Partial: 0.5, Option: 0.2 };
    var columns = rk.header.map(function (name, i) { return i > 0 && names.indexOf(name) !== -1 ? i : -1; }).filter(function (i) { return i > 0; });
    var scored = rk.rows.map(function (row, i) {
      var cells = columns.map(function (c) { return row[c]; });
      return { name: row[0], cells: cells, order: i,
        total: cells.reduce(function (s, c) { return s + (weight[c] || 0); }, 0),
        cores: cells.filter(function (c) { return c === "Core"; }).length };
    });
    scored.sort(function (a, b) { return b.total - a.total || b.cores - a.cores || a.order - b.order; });
    var block = h("div", null, [caption("ranking", L.reliesTable)]);
    block.appendChild(table(["Rank", rk.header[0]].concat(columns.map(function (c) { return rk.header[c]; })), scored.slice(0, TOP_N).map(function (s, i) {
      var iv = byName[s.name];
      return [String(i + 1), iv ? h("a", { href: toolHref(iv.id) }, s.name) : s.name].concat(s.cells.map(rankBadge));
    }), "ranking-table", false, L.reliesTable));
    var legend = h("ul", { class: "rank-legend" });
    var re = /\*\*([^*]+?):\*\*\s*([^*]+)/g;
    var m;
    while ((m = re.exec(rk.legend)) !== null) {
      legend.appendChild(h("li", null, [rankBadge(m[1]), " ", m[2].trim()]));
    }
    block.appendChild(legend);
    return block;
  }

  // Section 02: the mechanisms the ticked proposals rely on most, then every mechanism,
  // with a search box and filters.
  function renderMechanisms(pageCtx) {
    var coreBox = h("div", { class: "core-box" });
    function drawCore() {
      coreBox.textContent = "";
      var names = selectedNames();
      if (!names.length) { coreBox.appendChild(h("p", { class: "empty-state" }, L.noneSelectedCore)); return; }
      coreBox.appendChild(coreSummary(newCtx(pageCtx), names));
    }
    selectionListeners.push(drawCore);
    drawCore();

    var cells = B.ruleCells(DATA);
    var kinds = [];
    DATA.objectives.rules.forEach(function (entry) { entry.rows.forEach(function (row) { if (kinds.indexOf(row[1]) === -1) { kinds.push(row[1]); } }); });
    var mechanisms = interventions.map(function (iv) {
      var establishes = [];
      DATA.objectives.rules.forEach(function (entry) {
        entry.rows.forEach(function (row) {
          if (B.toolsInCell(row[2], DATA).some(function (x) { return x.id === iv.id; }) && establishes.indexOf(row[1]) === -1) { establishes.push(row[1]); }
        });
      });
      return { iv: iv,
        rules: DATA.rules.items.filter(function (r) { return cells[r.id] && cells[r.id][iv.id] !== "\u2014"; }).map(function (r) { return r.name; }),
        kinds: establishes,
        stages: (B.requirementsOf(DATA, iv).acts || "").split("; "),
        text: (iv.name + " " + iv.description).toLowerCase() };
    });
    var query = "";
    var picked = [[], [], []];
    var refreshers = [];
    var filterKeys = ["rules", "kinds", "stages"];
    function countMechanisms(k) {
      return function (opt) {
        return mechanisms.filter(function (m) {
          return (!query || m.text.indexOf(query) !== -1) && filterKeys.every(function (key, j) { return j === k ? m[key].indexOf(opt) !== -1 : passes(m[key], picked[j]); });
        }).length;
      };
    }
    var cards = h("ul", { class: "cards" });
    function drawCards() {
      refreshers.forEach(function (f) { f(); });
      cards.textContent = "";
      var list = mechanisms.filter(function (m) {
        return (!query || m.text.indexOf(query) !== -1) && passes(m.rules, picked[0]) && passes(m.kinds, picked[1]) && passes(m.stages, picked[2]);
      });
      if (!list.length) { cards.appendChild(h("li", { class: "empty-state" }, L.noMatch)); return; }
      list.forEach(function (m) {
        cards.appendChild(h("li", { class: "card" }, [
          h("span", { class: "card-number", "aria-hidden": "true" }, "0" + (interventions.indexOf(m.iv) + 1)),
          h("h4", { class: "card-title" }, m.iv.name),
          h("p", { class: "card-text" }, m.iv.description),
          h("a", { class: "card-link", href: toolHref(m.iv.id), "aria-label": "Learn more: " + m.iv.name }, L.learnMore)
        ]));
      });
    }
    drawCards();
    return h("section", { id: "tools", "aria-labelledby": "tools-title" }, [
      sectionHead("tools", T.tools),
      h("div", null, DATA.mechanisms.opening.split("\n\n").map(function (p) { return para(p, pageCtx); })),
      h("div", { id: "most-core", class: "subsection relies-block" }, [h("h3", null, L.reliesOn), h("div", null, DATA.ranking.intro.split("\n\n").map(function (p) { return para(p, pageCtx); })), coreBox]),
      h("div", { id: "explore-mechanisms", class: "subsection" }, [
        h("h3", null, L.exploreMechanisms),
        h("div", null, DATA.mechanisms.exploreIntro.split("\n\n").map(function (p) { return para(p, pageCtx); })),
        h("div", { class: "explore" }, [
          searchBox("mechanism-search", L.searchMechanisms, function (q) { query = q; drawCards(); }),
          h("div", { class: "filters" }, [
            selectFilter("mechanism-filter-rule", L.filterRule, DATA.rules.items.map(function (r) { return r.name; }), picked[0], drawCards, countMechanisms(0), refreshers),
            selectFilter("mechanism-filter-kind", L.filterKind, kinds, picked[1], drawCards, countMechanisms(1), refreshers),
            selectFilter("mechanism-filter-stage", L.filterStage, METHOD.lifecycle, picked[2], drawCards, countMechanisms(2), refreshers)
          ])
        ]),
        cards
      ]),
      h("div", { id: "strategic-considerations", class: "subsection strategy" }, [h("h3", null, L.strategicConsiderations)].concat(
        DATA.strategy.paragraphs.map(function (ptext, i, list) { return h("p", { class: i === list.length - 1 ? "strategy-sources" : null }, rich(ptext, pageCtx)); })))
    ]);
  }

  var OUR_CLASSIFICATIONS = "Our classifications";
  function renderAppendix(ctx) {
    var s = h("section", { id: "appendix", "aria-labelledby": "appendix-title" }, [sectionHead("appendix", T.appendix)]);
    s.appendChild(h("details", { class: "reference", id: "our-classifications" }, [
      h("summary", null, [OUR_CLASSIFICATIONS, h("span", { class: "disclosure-icon", "aria-hidden": "true" })]),
      h("div", { class: "reference-body" }, para(METHOD.howWeScore.classifications.replace(/^\*\*[^*]+\*\*\s*/, ""), ctx))
    ]));
    var sorted = GLOSSARY.slice().sort(function (a, b) { return a.term.toLowerCase() < b.term.toLowerCase() ? -1 : 1; });
    var entries = sorted.map(function (entry) {
      return h("div", { class: "glossary-entry" }, [h("dt", null, entry.term), h("dd", null, entry.definition)]);
    });
    var count = h("p", { class: "field-hint glossary-count", role: "status" }, sorted.length + " terms");
    var empty = h("p", { class: "empty-search", hidden: true }, "No matching terms. Try another search.");
    var search = h("input", { type: "search", class: "glossary-search", placeholder: "Search terms and definitions", "aria-label": "Search glossary" });
    search.addEventListener("input", function () {
      var query = search.value.toLowerCase().trim();
      var total = 0;
      entries.forEach(function (entry) {
        entry.hidden = entry.textContent.toLowerCase().indexOf(query) === -1;
        if (!entry.hidden) { total++; }
      });
      count.textContent = query ? total + " of " + sorted.length + " terms" : sorted.length + " terms";
      empty.hidden = total !== 0;
    });
    s.appendChild(h("details", { class: "reference", id: "glossary" }, [
      h("summary", null, [T.glossary, h("span", { class: "disclosure-icon", "aria-hidden": "true" })]),
      h("div", { class: "reference-body" }, [search, count, empty, h("dl", { class: "glossary" }, entries)])
    ]));
    // Sources: the external works mentioned on the main page, in alphabetical order.
    s.appendChild(h("details", { class: "reference", id: "sources" }, [
      h("summary", null, [L.sources, h("span", { class: "disclosure-icon", "aria-hidden": "true" })]),
      h("div", { class: "reference-body" }, h("ul", { class: "bibliography" }, (DATA.bibliography || []).map(function (item) { return h("li", null, rich(item, null)); })))
    ]));
    return s;
  }

  // Methodology: an opening line, then one subsection per step of the chain from a pacing
  // proposal to a verification package. In the text, "[Diagram: A → b; c]" is drawn as a box
  // split into its parts, and a list of the three statuses is shown with their tags.
  // "[Grid: | column | column // row | cell | cell]": verification objectives down the side,
  // verification mechanisms across the top, a tag in each cell. A column whose title starts
  // with "\u2192 " is the result for the package, set apart from the others.
  var GRID_TAGS = { "Establishes": "core", "Established": "core", "Supports": "partial", "Supported": "partial", "No bearing": "option", "Open": "option" };
  function methodGrid(spec) {
    var rows = spec.split(" // ").map(function (row) { return row.replace(/^\|/, " |").split(" | ").map(function (c) { return c.trim(); }); });
    var head = rows[0].slice(1);
    var isResult = head.map(function (title) { return title.slice(0, 2) === "\u2192 "; });
    return h("div", { class: "method-grid-wrap" }, h("table", { class: "method-grid" }, [
      h("thead", null, h("tr", null, [h("td", null, "")].concat(head.map(function (title, i) {
        return h("th", { scope: "col", class: isResult[i] ? "is-result" : null }, isResult[i] ? title.slice(2) : title);
      })))),
      h("tbody", null, rows.slice(1).map(function (row) {
        return h("tr", null, [h("th", { scope: "row" }, h("span", { class: "grid-objective" }, row[0]))].concat(row.slice(1).map(function (cell, i) {
          return h("td", { class: isResult[i] ? "is-result" : null }, h("span", { class: "rank rank-" + (GRID_TAGS[cell] || "option") }, cell));
        })));
      }))
    ]));
  }

  function renderMethodology(ctx) {
    var m = DATA.methodology;
    var s = h("section", { id: "methodology", class: "intro method", "aria-labelledby": "methodology-title" }, [sectionHead("methodology", T.methodology), para(m.opening, ctx)]);
    m.parts.forEach(function (part) {
      s.appendChild(h("h3", { id: methodId(part.title) }, part.title));
      var list = null;
      // Each subsection underlines a glossary term the first time it appears in it.
      var partCtx = newCtx();
      part.text.split("\n\n").forEach(function (block) {
        var d = /^\[Diagram: (.+?) \u2192 (.+)\]$/.exec(block);
        var st = /^- \*\*(Established|Supported|Open):\*\* (.+)$/.exec(block);
        var grid = /^\[Grid: (.+)\]$/.exec(block);
        var figure = FIGURE_LINE.exec(block);
        if (!st) { list = null; }
        if (figure) {
          s.appendChild(figureCaption(figure[1]));
        } else if (grid) {
          s.appendChild(methodGrid(grid[1]));
        } else if (d) {
          var parts = d[2].split("; ");
          s.appendChild(h("div", { class: "split-rule split-example", role: "img", "aria-label": d[1] + " split into: " + parts.join(", ") }, [
            h("div", { class: "split-name" }, d[1]),
            h("div", { class: "split-link" }),
            h("ul", { class: "split-list" }, parts.map(function (text) { return h("li", null, text); }))
          ]));
        } else if (st) {
          if (!list) { list = h("ul", { class: "status-key" }); s.appendChild(list); }
          list.appendChild(h("li", null, [statusBadge(st[1].toLowerCase()), h("span", null, st[2])]));
        } else { s.appendChild(para(block, partCtx)); }
      });
    });
    return s;
  }

  function renderHome() {
    var ctx = newCtx();
    document.title = DATA.siteTitle;
    view.appendChild(h("header", { class: "site-head" }, [
      h("h1", { tabindex: "-1" }, DATA.siteTitle)
    ]));
    view.appendChild(renderSummary(ctx));
    view.appendChild(h("section", { id: "introduction", class: "intro", "aria-labelledby": "introduction-title" },
      [sectionHead("introduction", L.introduction)].concat(DATA.introduction.map(function (p) {
        var chain = /^\[Chain: (.+)\]$/.exec(p), figure = FIGURE_LINE.exec(p);
        return figure ? figureCaption(figure[1]) : chain ? chainDrawing(chain[1]) : para(p, ctx);
      }))));
    view.appendChild(renderMethodology(ctx));
    view.appendChild(contents(homeContents));
    view.appendChild(renderProposals(ctx));
    view.appendChild(renderMechanisms(ctx));
    view.appendChild(renderBuilder(ctx));
    view.appendChild(renderAppendix(ctx));
    if (location.hash) { window.requestAnimationFrame(function () { scrollToSection(location.hash.slice(1)); }); }
  }

  // =====================================================================
  // A TOOL PAGE
  // =====================================================================

  function renderTool() {
    var id = location.hash.replace(/^#/, "").split("/")[0];
    var index = 0;
    interventions.forEach(function (iv, i) { if (iv.id === id) { index = i; } });
    var iv = interventions[index];
    var ctx = newCtx();
    document.title = iv.name;
    view.textContent = "";

    var benefits = METHOD.criteria.filter(function (c) { return c.kind === "benefit"; });
    var costs = METHOD.criteria.filter(function (c) { return c.kind === "cost"; });

    var from = cameFrom();
    var fromPackage = from.indexOf("package.html") === 0;
    var allHref = from && !fromPackage ? from : "index.html#tools";
    var crumbs = h("p", { class: "crumbs" }, [
      fromPackage ? h("a", { href: from }, "\u2190 Back to the verification package") : null,
      fromPackage ? h("span", { class: "crumb-sep", "aria-hidden": "true" }, " \u00b7 ") : null,
      h("a", { href: allHref }, L.allTools)
    ]);
    view.appendChild(h("div", { class: "tool-toolbar" }, [crumbs]));
    view.appendChild(h("header", { class: "tool-head" }, [
      h("h1", { tabindex: "-1" }, iv.name)
    ]));
    var sections = [
      { key: "introduction", label: L.introduction }, { key: "overview", label: L.overview },
      { key: "contribution", label: "Contribution to pacing" }, { key: "behaviours", label: L.behaviours },
      { key: "failures", label: L.failures }, { key: "burden", label: L.burden }, { key: "appendix", label: T.appendix }
    ];
    view.appendChild(contents(sections.map(function (item) {
      return { id: "tool-" + item.key, label: item.label, href: "#" + iv.id + "/" + item.key };
    })));

    // Introduction (and, when the data has one, a link to a long-form article)
    view.appendChild(h("section", { id: "tool-introduction", "aria-labelledby": "t-intro" }, [
      h("h2", { id: "t-intro" }, L.introduction),
      para(iv.introduction, ctx),
      iv.article ? h("p", { class: "read-more" }, h("a", { href: iv.article.url, target: "_blank", rel: "noopener noreferrer" },
        [L.readMore, " ", h("span", { class: "read-more-label" }, "(" + iv.article.label + ")")])) : null
    ]));

    // Overview
    var behaviours = h("div", { class: "table-scroll", tabindex: "0", role: "region", "aria-label": L.behaviours },
      h("table", { class: "data-table behaviours" }, [
        h("thead", null, h("tr", null, [L.actor, L.stance, L.why].map(function (t) { return h("th", { scope: "col" }, t); }))),
        h("tbody", null, Object.keys(METHOD.actors).map(function (actor) {
          return h("tr", null, [
            h("th", { scope: "row" }, METHOD.actors[actor]),
            h("td", { "data-label": L.stance }, stanceBadges(iv.stances[actor])),
            h("td", { "data-label": L.why }, rich(iv.why[actor], ctx))
          ]);
        }))
      ]));
    view.appendChild(h("section", { id: "tool-overview", class: "overview", "aria-labelledby": "t-overview" }, [
      h("h2", { id: "t-overview" }, L.overview),
      h("div", { class: "overview-grid" }, [
        h("div", { class: "ov ov-achieves" }, [
          h("h3", null, L.achieves),
          h("ul", { class: "meters" }, benefits.map(function (c) { return meterRow(c, iv.scores[c.id], "j-" + c.id); }))
        ]),
        h("div", { class: "ov ov-costs" }, [
          h("h3", null, L.costs),
          h("ul", { class: "meters" }, costs.map(function (c) { return meterRow(c, iv.scores[c.id], "j-" + c.id); }))
        ])
      ])
    ]));

    // Under ideal conditions
    view.appendChild(h("section", { id: "tool-contribution", "aria-labelledby": "t-ideal" }, [
      h("h2", { id: "t-ideal" }, L.contribution),
      iv.contribution.map(function (block) {
        return [
          para(block.text, ctx),
          block.items ? h("ul", { class: "bullets" }, block.items.map(function (it) { return h("li", null, rich(it, ctx)); })) : null
        ];
      })
    ]));

    // Expected behaviours
    view.appendChild(h("section", { id: "tool-behaviours", "aria-labelledby": "t-behaviours" }, [
      h("h2", { id: "t-behaviours" }, L.behaviours),
      behaviours
    ]));

    // Failure scenarios
    view.appendChild(h("section", { id: "tool-failures", "aria-labelledby": "t-fail" }, [
      h("h2", { id: "t-fail" }, L.failures),
      para(iv.failures.intro, ctx),
      h("ul", { class: "bullets" }, iv.failures.items.map(function (it) {
        return h("li", null, [h("strong", null, it.lead), " ", rich(it.text, ctx)]);
      })),
      iv.failures.closing.map(function (p) { return para(p, ctx); })
    ]));

    // Regulatory burden
    view.appendChild(h("section", { id: "tool-burden", "aria-labelledby": "t-burden" }, [
      h("h2", { id: "t-burden" }, L.burden),
      para(iv.burden, ctx)
    ]));

    // Appendix: how we score (the criteria, what each level means, how a score is produced and how to read it) and the sources, both closed.
    var how = METHOD.howWeScore;
    view.appendChild(h("section", { id: "tool-appendix", class: "tool-appendix", "aria-labelledby": "t-appendix" }, [
      h("h2", { id: "t-appendix" }, T.appendix),
      h("details", { class: "reference", id: "tool-how-we-score" }, [
        h("summary", null, [T.howWeScore, h("span", { class: "disclosure-icon", "aria-hidden": "true" })]),
        h("div", { class: "reference-body" }, [
          para(how.intro, ctx), scoreKey(how.table, ctx),
          para(how.rules, ctx), para(how.procedure, ctx), para(how.reading, ctx),
          para(how.expected, ctx)
        ])
      ]),
      h("details", { class: "sources", id: "tool-sources" }, [
        h("summary", null, [L.sources, h("span", { class: "disclosure-icon", "aria-hidden": "true" })]),
        h("ul", { class: "source-list" }, iv.sources.map(function (s) { return h("li", null, rich(s, null)); }))
      ])
    ]));

    // Previous and next mechanism
    var prev = interventions[(index + interventions.length - 1) % interventions.length];
    var next = interventions[(index + 1) % interventions.length];
    view.appendChild(h("nav", { class: "prevnext", "aria-label": L.allTools }, [
      h("a", { class: "prev", href: toolHref(prev.id) }, [h("span", { class: "dir" }, "← " + L.previous), h("span", { class: "name" }, prev.name)]),
      h("a", { class: "all", href: fromPackage ? from : allHref }, fromPackage ? "Back to the verification package" : L.allTools),
      h("a", { class: "next", href: toolHref(next.id) }, [h("span", { class: "dir" }, L.next + " →"), h("span", { class: "name" }, next.name)])
    ]));
  }

  // =====================================================================
  // THE PACKAGE BUILDER
  // =====================================================================

  function readBuilderChoices() {
    var params = new URLSearchParams(location.search);
    return B.normaliseChoices({
      priorities: (params.get("priorities") || "").split(",").filter(Boolean),
      maxInvasiveness: params.get("limit"),
      rule: params.get("rule"),
      rules: (params.get("rules") || "").split(",").filter(Boolean),
      maxBurden: params.get("burden"),
      must: (params.get("must") || "").split(",").filter(Boolean),
      proposal: params.get("proposal"),
      setting: params.get("setting"),
      // Four weights, as "w=2,2,2,2". The form always works with weights; a package page
      // reached by an older address, without them, keeps the earlier selection rules.
      weights: params.get("w") ? params.get("w").split(",").map(Number)
        : (page === "package" ? null : [1, 2, 3, 4].map(function () { return METHOD.builder.weightDefault; })),
      // Mechanisms picked by hand belong to the package page only.
      tools: page === "package" ? (params.get("tools") || "").split(",").filter(Boolean) : []
    }, METHOD);
  }

  function ruleName(id) {
    var r = DATA.rules.items.filter(function (item) { return item.id === id; })[0];
    return r ? r.name : "Any rule";
  }

  // What the choices ask to verify, in words: a proposal with its rules, the rules ticked,
  // or every rule.
  function verifyLabel(state) {
    var scope = B.scopeOf(DATA, state);
    var names = scope.ruleIds.map(ruleName).join(", ");
    return scope.proposal ? scope.proposal.name + " (" + names + ")" : scope.filter ? names : L.everyRule;
  }
  var limitLabels = { any: "Any", medium: "Medium", low: "Low" };
  var mustLabels = { now: L.mustNow, national: L.mustNational, unilateral: L.mustUnilateral };

  var builderState = readBuilderChoices();
  // An address with "rule=" (one rule) is read as that rule ticked.
  if (builderState.rule !== "any" && builderState.rules.indexOf(builderState.rule) === -1) { builderState.rules.push(builderState.rule); }
  builderState.rule = "any";

  function choicesQuery() {
    var params = new URLSearchParams();
    if (builderState.weights) {
      if (builderState.rules && builderState.rules.length) { params.set("rules", builderState.rules.join(",")); }
      if (builderState.proposal && builderState.proposal !== "any") { params.set("proposal", builderState.proposal); }
      if (builderState.setting === "national") { params.set("setting", "national"); }
      params.set("w", builderState.weights.join(","));
      if (page === "package" && builderState.tools && builderState.tools.length) { params.set("tools", builderState.tools.join(",")); }
      return "?" + params.toString();
    }
    if (builderState.priorities.length) { params.set("priorities", builderState.priorities.join(",")); }
    params.set("limit", builderState.maxInvasiveness);
    if (builderState.maxBurden && builderState.maxBurden !== "any") { params.set("burden", builderState.maxBurden); }
    if (builderState.must && builderState.must.length) { params.set("must", builderState.must.join(",")); }
    if (builderState.rules && builderState.rules.length) { params.set("rules", builderState.rules.join(",")); }
    if (builderState.proposal && builderState.proposal !== "any") { params.set("proposal", builderState.proposal); }
    if (page === "package" && builderState.tools && builderState.tools.length) { params.set("tools", builderState.tools.join(",")); }
    return "?" + params.toString();
  }

  function packageHref() { return "package.html" + choicesQuery(); }

  function radioGroup(legend, name, options, current, onChange) {
    return h("fieldset", { class: "field" }, [
      h("legend", null, legend),
      options.map(function (o) {
        var input = h("input", { type: "radio", name: name, value: o.value });
        input.checked = o.value === current;
        input.addEventListener("change", function () { onChange(o.value); });
        return h("label", { class: "choice" }, [input, h("span", null, o.label)]);
      })
    ]);
  }

  function layerCard(layer, result) {
    var iv = byId[layer.id];
    var roleText = layer.role === "supporting" ? "Needed as a supporting measure"
      : layer.role === "closest" ? "Closest fit"
      : layer.role === "chosen" ? L.chosenByHand
      : result.rows.some(function (r) { return r.id === layer.id && r.establishes; }) ? L.establishesPart
      : result.scope.filter && !result.choices.priorities.length ? L.addsEvidence
      : (result.choices.priorities.length ? "Fits the priorities" : "Fits overall");
    return h("li", { class: "layer layer-" + layer.role }, [
      h("span", { class: "layer-role" }, roleText),
      h("a", { class: "layer-name", href: toolHref(iv.id) }, iv.name),
      layer.supportFor.length ? h("span", { class: "layer-supports" },
        "Supporting measure for: " + B.joinList(layer.supportFor.map(function (d) { return byId[d].name; }))) : null
    ]);
  }

  function workedOut(result) {
    var limit = METHOD.builder.invasivenessLimits[result.choices.maxInvasiveness];
    var threshold = METHOD.builder.threshold.toFixed(1);
    var layerById = {};
    result.layers.forEach(function (l) { layerById[l.id] = l; });

    function outcome(row) {
      var layer = layerById[row.id];
      if (!layer) { return "Left out"; }
      return layer.role === "supporting"
        ? "Included as a supporting measure for " + B.joinList(layer.supportFor.map(function (d) { return byId[d].name; }))
        : layer.role === "closest" ? "Included as the closest fit" : "Included";
    }

    var tbl = h("table", { class: "data-table sums" }, [
      h("thead", null, h("tr", null, [
        h("th", { scope: "col" }, "Criterion"),
        h("th", { scope: "col" }, "Weight"),
        result.rows.map(function (row) { return h("th", { scope: "col" }, byId[row.id].name); })
      ])),
      h("tbody", null, [
        METHOD.criteria.map(function (c, ci) {
          var picked = result.choices.priorities.indexOf(c.id) !== -1;
          return h("tr", null, [
            h("th", { scope: "row" }, [c.label, picked ? h("span", { class: "tag-picked" }, "picked") : null]),
            h("td", null, String(result.weights[c.id])),
            result.rows.map(function (row) {
              var t = row.fit.terms[ci];
              var scoreText = c.kind === "cost" ? "(6 − " + t.raw + ")" : String(t.raw);
              return h("td", null, scoreText + " × " + t.weight + " = " + t.product);
            })
          ]);
        }),
        h("tr", { class: "sum-row" }, [
          h("th", { scope: "row" }, "Fit: total ÷ sum of weights"),
          h("td", null, String(result.rows[0].fit.den)),
          result.rows.map(function (row) {
            return h("td", null, row.fit.num + " ÷ " + row.fit.den + " = " + B.formatFit(row.fit));
          })
        ]),
        h("tr", null, [
          h("th", { scope: "row" }, "Fit at least " + threshold + "?"),
          h("td", null, ""),
          result.rows.map(function (row) { return h("td", null, row.meetsThreshold ? "Yes" : "No"); })
        ]),
        result.scope.filter ? h("tr", null, [
          h("th", { scope: "row" }, "Bears on what is to be verified?"),
          h("td", null, ""),
          result.rows.map(function (row) { return h("td", null, row.establishes ? "Yes: establishes an objective" : row.bearsOnRule ? "Yes: adds evidence only" : "No"); })
        ]) : null,
        h("tr", null, [
          h("th", { scope: "row" }, "Within the invasiveness limit?"),
          h("td", null, ""),
          result.rows.map(function (row) { return h("td", null, row.withinLimit ? "Yes" : "No"); })
        ]),
        h("tr", null, [
          h("th", { scope: "row" }, "Within the burden limit and the conditions?"),
          h("td", null, ""),
          result.rows.map(function (row) {
            var other = row.violated.filter(function (v) { return v !== "invasiveness"; });
            return h("td", null, other.length ? "No: " + other.map(function (v) { return v === "burden" ? "burden" : mustLabels[v].toLowerCase(); }).join("; ") : "Yes");
          })
        ]),
        h("tr", null, [
          h("th", { scope: "row" }, "Supporting measures within the limits and conditions?"),
          h("td", null, ""),
          result.rows.map(function (row) {
            if (!row.supportChain.length) { return h("td", null, "None needed"); }
            return h("td", null, row.blockedBy.length
              ? "No: " + B.joinList(row.blockedBy.map(function (d) { return byId[d].name; }))
              : "Yes");
          })
        ]),
        h("tr", { class: "sum-row" }, [
          h("th", { scope: "row" }, "Outcome"),
          h("td", null, ""),
          result.rows.map(function (row) { return h("td", null, outcome(row)); })
        ])
      ])
    ]);

    return h("details", { class: "worked", id: "package-method" }, [
      h("summary", null, "How this was worked out"),
      h("div", { class: "worked-body" }, [
        h("ol", { class: "plain-list" }, [
          h("li", null, "Every criterion counts " + METHOD.builder.baseWeight + ". Each criterion picked as a priority counts " + METHOD.builder.pickedWeight + "."),
          h("li", null, "Scores run from 1 to 5. For the two cost criteria (burden on government, invasiveness for AI labs), the score is turned round as 6 minus the score, so that a higher number is always better."),
          h("li", null, "Fit is the sum of score × weight, divided by the sum of the weights. It stays on the 1 to 5 scale."),
          h("li", null, "The invasiveness limit (" +
            (limit >= 5 ? "no limit was set" : "scores up to " + limit + " out of 5 were allowed") +
            ") applies to each mechanism together with every supporting measure it requires, directly or through another supporting measure. If any of them is above the limit, the mechanism is left out, and the explanation names the supporting measure that caused this."),
          h("li", null, "The limit on government burden and the conditions each mechanism must meet work the same way: a mechanism that breaks one, or needs a supporting measure that does, is left out."),
          h("li", null, "If rules to verify are chosen, a mechanism that neither establishes nor supports any of their objectives is left out. With no priority picked, every other mechanism that passes these checks is included."),
          h("li", null, "With priorities picked, a mechanism that establishes an objective of a chosen rule is included whatever its fit; any other mechanism is included if its fit is at least " + threshold + "."),
          h("li", null, "If no mechanism qualifies, the single best mechanism that passes the check is shown, with a note that it falls short. If no mechanism passes the check, there is no package."),
          h("li", null, "The supporting measures of each included mechanism are added, even if they did not qualify on fit by themselves. Supporting measures are never added above the invasiveness limit.")
        ]),
        h("div", { class: "table-scroll", tabindex: "0", role: "region", "aria-label": "Fit arithmetic" }, tbl)
      ])
    ]);
  }

  // What the package establishes: for each rule in scope, each thing that must be
  // established, where the package leaves it, the mechanisms involved and what stays open.
  function statusBadge(status) {
    var kind = { established: "core", supported: "partial", open: "option" }[status];
    var word = { established: L.statusEstablished, supported: L.statusSupported, open: L.statusOpen }[status];
    return h("span", { class: "rank rank-" + kind }, word);
  }

  // The packages that no other package beats on all four dimensions, most assurance first,
  // with the share of all weights for which each would come first.
  function frontierBlock(result, headingTag) {
    var op = result.optimised;
    var inv = criterion("invasiveness"), bur = criterion("burden");
    var feasWord = function (v) { return v >= 1 ? "High" : v >= 0.5 ? "Medium" : "Low"; };
    var shown = result.layers.map(function (l) { return l.id; }).sort().join();
    var rows = op.frontier.map(function (c) {
      var isShown = c.ids.slice().sort().join() === shown;
      var q = new URLSearchParams(choicesQuery().slice(1)); q.set("tools", c.ids.join(","));
      return [
        [h("ul", { class: "cell-list" }, c.ids.map(function (id) { return h("li", null, h("a", { href: toolHref(id) }, byId[id].name)); })),
          isShown ? h("span", { class: "rank rank-core" }, L.frontierThis) : h("a", { class: "rule-detail", href: "package.html?" + q.toString() }, L.frontierOpen + " \u2192")],
        c.established + " of " + c.total + " objectives established, " + c.supported + " supported",
        B.wordFor(inv, c.invasiveness, METHOD), B.wordFor(bur, c.burden, METHOD), feasWord(c.feasibility)
      ];
    });
    return [h(headingTag, { id: "frontier" }, L.frontier),
      table([L.frontierPackage, L.colAssurance, L.colIntrusiveness, L.colCost, L.colFeasibility], rows, "frontier-table", true, L.frontier)];
  }

  function weightsWorkedOut(result) {
    var op = result.optimised;
    return h("details", { class: "worked", id: "package-method" }, [
      h("summary", null, "How this was worked out"),
      h("div", { class: "worked-body" }, h("ol", { class: "plain-list" }, [
        h("li", null, "Every set of mechanisms that bear on what is to be verified is formed, each with the supporting measures it requires: " + op.candidates + " packages."),
        h("li", null, "Assurance is the share of the objectives the package establishes, an objective it only supports counting for half."),
        h("li", null, "Intrusiveness is the highest invasiveness score among its mechanisms, and cost the highest burden score. Scores are compared, never added up."),
        h("li", null, "Feasibility is the lowest, over its mechanisms, of how soon the mechanism is available and how well it fits the setting."),
        h("li", null, "A package is dropped if another is at least as good on all four dimensions and better on one. " + op.frontier.length + " remain."),
        h("li", null, "Each dimension is put on a scale from 0 to 1 and multiplied by its weight; the package with the highest total is shown.")
      ]))
    ]);
  }

  // ---------- the package page: an assessment in seven parts ----------
  // Words used on the package page only.
  var P = {
    suggested: "Suggested verification package", byHand: "Alternative verification package", back: "\u2190 Back to the suggested package",
    supporting: "supporting measure",
    means: "What this means for the agreement",
    principal: "Principal unresolved issue", requirement: "Key implementation requirement",
    methodPointer: "The terms and tags used on this page are explained on the main page, under ",
    split: "Pacing rules split into verification objectives: what can and cannot be verified?",
    splitShort: "Pacing rules split into verification objectives", mainAlone: "For its main limits alone: ", groupMain: "Main limits", groupAlso: "Also contains", colRule: "Pacing rule", colObjectives: "Verification objectives", expandAll: "Expand all", collapseAll: "Collapse all",
    noneOnSite: "No verification mechanism on this site establishes it",
    implementation: "What implementation requires", byMechanism: "Mechanism by mechanism",
    alternatives: "Compare your options",
    less: "Less intrusive", shown: "Current verification package", more: "Higher assurance",
    implications: "Implications for the agreement",
    prerequisites: "Verification prerequisites", research: "Research and development priorities",
    negotiation: "Negotiation priorities",
    detail: "Further detail", print: "Print or save as PDF"
  };
  var statusWord = { established: "established", supported: "supported", open: "open" };
  // One plain line icon per party, drawn here so that nothing is loaded from elsewhere.
  var ACTOR_ICONS = {
    "Governments": '<path d="M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10M3 10h18L12 4 3 10z"/>',
    "AI developers": '<path d="M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16M14 10h5a1 1 0 0 1 1 1v10M3 21h18M8 8h2M8 12h2M8 16h2"/>',
    "Infrastructure providers": '<rect x="3" y="4" width="18" height="7" rx="1.5"/><rect x="3" y="13" width="18" height="7" rx="1.5"/><path d="M7 7.5h.01M7 16.5h.01"/>',
    "Parties to the agreement": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>'
  };
  function actorIcon(label) {
    var s = h("span", { class: "asks-icon", "aria-hidden": "true" });
    s.innerHTML = '<svg viewBox="0 0 24 24" focusable="false">' + (ACTOR_ICONS[label] || '<circle cx="12" cy="12" r="4"/>') + "</svg>";
    return s;
  }

  function mechLink(id) { return h("a", { href: toolHref(id) }, byId[id].name); }
  // "A, B and C" as links.
  function mechList(ids) {
    var out = [];
    ids.forEach(function (id, i) {
      if (i) { out.push(i === ids.length - 1 ? " and " : ", "); }
      out.push(mechLink(id));
    });
    return out;
  }
  function countsLine(c) { return c.established + " of " + c.total + " objectives established"; }
  // A bar in three parts: established, supported, open.
  function coverageBar(c) {
    return h("span", { class: "cov-bar", role: "img", "aria-label": c.established + " established, " + c.supported + " supported, " + c.open + " open" },
      ["established", "supported", "open"].filter(function (k) { return c[k]; }).map(function (k) {
        return h("span", { class: "cov-seg cov-seg-" + k, style: "flex-grow:" + c[k] });
      }));
  }
  function tile(label, value, note) {
    return h("div", { class: "assess-tile" }, [h("dt", null, label), h("dd", null, [h("span", { class: "tile-value" }, value), h("span", { class: "tile-note" }, note)])]);
  }

  // Each pacing rule drawn beside the verification objectives it splits into: the rule on the
  // left, its objectives on the right, each with its status. A rule's objectives fold away
  // above its bar; opening an objective shows which mechanisms bear on it, what stays open
  // and what would change it.
  function setSplitOpen(box, open) {
    var list = box.querySelector(".split-list");
    box.classList.toggle("is-open", open);
    box.querySelector(".split-name").setAttribute("aria-expanded", open ? "true" : "false");
    list.hidden = !open;
    if (!open) { [].forEach.call(list.querySelectorAll("details[open]"), function (d) { d.open = false; }); }
  }
  function splitBlock(result, ctx) {
    var cov = result.coverage, boxes = [];
    function withNote(t) { return [mechLink(t.id), t.note ? " (" + t.note + ")" : ""]; }
    function line(label, content) { return h("p", { class: "obj-line" }, [h("span", { class: "obj-label" }, label + " "), content]); }
    function joined(list) { return [].concat.apply([], list.map(function (x, i) { return i ? ["; "].concat(x) : x; })); }
    function all(open) { return function () { boxes.forEach(function (box) { setSplitOpen(box, open); }); }; }
    var nodes = [h("h2", { id: "split" }, P.split),
      h("div", { class: "split-head" }, [
        h("span", { class: "split-col" }, P.colRule),
        h("span", { "aria-hidden": "true" }),
        h("div", { class: "split-col split-col-objectives" }, [
          h("span", null, P.colObjectives),
          h("span", { class: "split-tools" }, [
            h("button", { type: "button", onclick: all(true) }, P.expandAll),
            h("button", { type: "button", onclick: all(false) }, P.collapseAll)
          ])
        ])
      ])];
    // Started from a proposal that has main limits and other pacing rules: its main limits come first.
    var pr = result.scope && result.scope.proposal;
    var grouped = pr && pr.main && pr.main.length && pr.main.length < cov.rules.length;
    var ordered = !grouped ? cov.rules : cov.rules.filter(function (r) { return pr.main.indexOf(r.id) !== -1; }).concat(cov.rules.filter(function (r) { return pr.main.indexOf(r.id) === -1; }));
    ordered.forEach(function (r, i) {
      if (grouped && (i === 0 || i === pr.main.length)) { nodes.push(h("h3", { class: "split-group" }, i === 0 ? P.groupMain : P.groupAlso)); }
      var c = { established: 0, supported: 0, open: 0, total: r.total };
      r.objectives.forEach(function (o) { c[o.status] += 1; });
      var items = r.objectives.map(function (o) {
        var inside = o.establishedBy.map(withNote).concat(o.status === "established" ? [] : o.supportedBy.map(withNote));
        var would = o.couldEstablish.map(function (t) { return [mechLink(t.id), " would establish it"]; })
          .concat(o.status === "open" ? o.couldSupport.map(function (t) { return [mechLink(t.id), " would add evidence"]; }) : []);
        return h("li", null, h("details", { class: "obj" }, [
          h("summary", null, [h("span", { class: "obj-text" }, o.text), statusBadge(o.status)]),
          h("div", { class: "obj-body" }, [
            line(o.status === "established" ? "Established by:" : o.status === "supported" ? "Evidence from:" : "In this package:",
              inside.length ? joined(inside) : "no mechanism bears on it"),
            o.status === "established" ? null : line("Adding a mechanism:", would.length ? joined(would) : P.noneOnSite.charAt(0).toLowerCase() + P.noneOnSite.slice(1)),
            line("What stays open:", rich(o.open, ctx)),
            h("p", { class: "cov-kind" }, o.kind)
          ])
        ]));
      });
      var listId = "split-objectives-" + i;
      var box = h("div", { class: "split-rule" }, [
        h("button", { type: "button", class: "split-name", "aria-controls": listId, onclick: function () { setSplitOpen(box, !box.classList.contains("is-open")); } }, r.name),
        h("div", { class: "split-link", "aria-hidden": "true" }),
        h("div", { class: "split-side" }, [
          h("ul", { class: "split-list", id: listId }, items),
          h("p", { class: "split-foot" }, [coverageBar(c), h("span", { class: "cov-rule-count" }, countsLine(c))])
        ])
      ]);
      setSplitOpen(box, cov.rules.length <= 3);
      boxes.push(box);
      nodes.push(box);
    });
    return nodes;
  }

  // Part 1: what the package is, its four measures, and what they mean for the agreement.
  function assessmentCard(result, a) {
    var national = a.setting === "national";
    var feasNote = a.feasibility.limits.length
      ? [].concat.apply(["Held back by: "], a.feasibility.limits.map(function (l, i) { return [i ? "; " : "", mechLink(l.id), " (" + l.why + ")"]; }))
      : "Every mechanism is available now" + (national ? " and works under one state's law" : "");
    var mechs = [];
    result.layers.forEach(function (l, i) {
      if (i) { mechs.push(h("span", { class: "assess-sep", "aria-hidden": "true" }, " \u00b7 ")); }
      mechs.push(mechLink(l.id));
      if (l.role === "supporting") { mechs.push(h("span", { class: "assess-role" }, " (" + P.supporting + ")")); }
    });
    return h("section", { class: "assess-card", id: "assessment" }, [
      h("p", { class: "assess-label" }, result.manual ? P.byHand : P.suggested),
      result.manual ? h("p", { class: "assess-back" }, h("a", { href: (function () { var q = new URLSearchParams(choicesQuery().slice(1)); q.delete("tools"); return "package.html?" + q.toString(); })() }, P.back)) : null,
      h("p", { class: "assess-mechs" }, mechs),
      h("dl", { class: "assess-tiles" }, [
        tile(L.colAssurance, rich(countsLine(a.counts), newCtx()), [coverageBar(a.counts), a.counts.supported + " supported, " + a.counts.open + " open",
          a.mainCounts ? h("span", { class: "tile-main" }, P.mainAlone + a.mainCounts.established + " of " + a.mainCounts.total + " established") : null]),
        tile(L.colIntrusiveness, a.intrusiveness.word, ["Deepest access: "].concat(mechList(a.intrusiveness.by))),
        tile(L.colCost, a.cost.word, ["Heaviest burden on government: "].concat(mechList(a.cost.by))),
        tile(L.colFeasibility, a.feasibility.word, feasNote)
      ]),
      h("h3", null, P.means),
      h("p", null, a.means.join(" ")),
      a.principal ? h("p", null, [h("strong", null, P.principal + ": "), a.principal.text]) : null,
      h("p", null, [h("strong", null, P.requirement + ": "), a.requirement])
    ]);
  }

  // Part 3: what the package asks, party by party; the scores stay one click away.
  function asksBlock(result, a) {
    var inv = criterion("invasiveness"), bur = criterion("burden");
    var nodes = [h("h2", { id: "what-it-asks" }, P.implementation)];
    a.asks.filter(function (g) { return g.items.length; }).forEach(function (g) {
      nodes.push(h("div", { class: "asks-group" }, [h("h3", null, [actorIcon(g.actor), g.actor]),
        h("ul", { class: "asks-list" }, g.items.map(function (it) { return h("li", null, it.text); }))]));
    });
    var reqHeader = (DATA.requirements && DATA.requirements.header) || [];
    var tbl = table([reqHeader[0] || "Mechanism", inv.label, bur.label].concat(reqHeader.slice(1, 4)), result.asks.map(function (x) {
      var req = B.requirementsOf(DATA, byId[x.id]);
      return [mechLink(x.id),
        h("span", { class: "meter-reading" }, [dots(inv, x.invasiveness), h("span", { class: "meter-word" }, B.wordFor(inv, x.invasiveness, METHOD))]),
        h("span", { class: "meter-reading" }, [dots(bur, x.burden), h("span", { class: "meter-word" }, B.wordFor(bur, x.burden, METHOD))])]
        .concat(reqHeader.length ? [req.available, req.national, req.cooperation] : []);
    }), "asks-table", true, P.byMechanism);
    nodes.push(h("details", { class: "worked" }, [h("summary", null, P.byMechanism), h("div", { class: "worked-body" }, tbl)]));
    return nodes;
  }

  // Part 4: the package beside a less intrusive one and the one with the most assurance,
  // with the difference said in objectives, not in points.
  function alternativesBlock(result, alt) {
    var inv = criterion("invasiveness"), bur = criterion("burden");
    var feasWord = function (v) { return v >= 1 ? "High" : v >= 0.5 ? "Medium" : "Low"; };
    var cols = [];
    if (alt.less) { cols.push({ label: P.less, pack: alt.less.pack }); }
    cols.push({ label: P.shown, pack: alt.shown, shown: true });
    if (alt.more) { cols.push({ label: P.more, pack: alt.more.pack }); }
    function open(c) {
      var q = new URLSearchParams(choicesQuery().slice(1)); q.set("tools", c.ids.join(","));
      return h("a", { class: "rule-detail", href: "package.html?" + q.toString() }, L.frontierOpen + " \u2192");
    }
    var rows = [
      [L.tools].concat(cols.map(function (c) { return [h("ul", { class: "cell-list" }, c.pack.ids.map(function (id) { return h("li", null, mechLink(id)); })), c.shown ? null : open(c.pack)]; })),
      [L.colAssurance].concat(cols.map(function (c) { return [coverageBar({ established: c.pack.established, supported: c.pack.supported, open: c.pack.total - c.pack.established - c.pack.supported }), c.pack.established + " of " + c.pack.total + " established, " + c.pack.supported + " supported"]; })),
      [L.colIntrusiveness].concat(cols.map(function (c) { return B.wordFor(inv, c.pack.invasiveness, METHOD); })),
      [L.colCost].concat(cols.map(function (c) { return B.wordFor(bur, c.pack.burden, METHOD); })),
      [L.colFeasibility].concat(cols.map(function (c) { return feasWord(c.pack.feasibility); }))
    ];
    var nodes = [h("h2", { id: "alternatives" }, P.alternatives),
      table([""].concat(cols.map(function (c) { return c.label; })), rows, "options-table", true, P.alternatives)];
    nodes.push(h("details", { class: "worked", id: "frontier" }, [h("summary", null, L.frontier), h("div", { class: "worked-body" }, frontierBlock(result, "h4")[1])]));
    return nodes;
  }

  // Part 6: what the assessment implies for the agreement itself.
  function implicationsBlock(result, a, text, ctx) {
    var nodes = [h("h2", { id: "implications" }, P.implications)];
    if (a.prerequisites.length || a.conditions.length) {
      nodes.push(h("h3", null, P.prerequisites));
      nodes.push(h("ul", { class: "notes" }, a.prerequisites.map(function (p) {
        return h("li", null, [mechLink(p.id), " needs ", mechLink(p.needs), p.why ? ": " : ".", p.why ? rich(p.why, ctx) : null]);
      }).concat(a.conditions.map(function (c) {
        return h("li", null, [h("strong", null, c.rule + ": "), c.text, ": established by ", mechLink(c.id), " only " + c.note + "."]);
      }))));
    }
    if (text.cost) {
      nodes.push(h("h3", { id: "cost" }, L.cost));
      nodes.push(h("p", null, text.cost.lead));
      nodes.push(h("ul", { class: "notes" }, text.cost.items.map(function (c) {
        return h("li", null, [h("strong", null, c.rule + ": "), rich(c.text, ctx), " (" + c.from + " \u2192 " + c.to + "). ", c.because]);
      })));
    }
    var kinds = [];
    a.unresolved.forEach(function (g) { if (kinds.indexOf(g.kind) === -1) { kinds.push(g.kind); } });
    if (a.notNow.length || kinds.length) {
      nodes.push(h("h3", null, P.research));
      var items = [];
      if (a.notNow.length) { items.push(h("li", null, ["Not available now: "].concat(mechList(a.notNow)).concat(["."]))); }
      if (kinds.length) { items.push(h("li", null, "New or stronger verification mechanisms are needed to establish " + B.joinList(kinds.map(B.kindPhrase)) + ".")); }
      nodes.push(h("ul", { class: "notes" }, items));
    }
    if (a.setting !== "national" && (a.needsCooperation.length || a.needsCooperationPartly.length)) {
      nodes.push(h("h3", null, P.negotiation));
      var neg = [];
      if (a.needsCooperation.length) { neg.push(h("li", null, mechList(a.needsCooperation).concat([(a.needsCooperation.length === 1 ? " needs" : " need") + " the cooperation of the state being verified, so access has to be negotiated."]))); }
      if (a.needsCooperationPartly.length) { neg.push(h("li", null, mechList(a.needsCooperationPartly).concat([(a.needsCooperationPartly.length === 1 ? " needs" : " need") + " the cooperation of the state being verified in part."]))); }
      neg.push(h("li", null, ["What the parties have to agree is listed under ", h("a", { href: "#what-it-asks" }, P.implementation), "."]));
      nodes.push(h("ul", { class: "notes" }, neg));
    }
    if (nodes.length === 1) { return []; }
    return nodes;
  }

  function renderOutput(box, formCtx, status) {
    var ctx = newCtx(formCtx);
    var result = B.buildPackage(DATA, METHOD, builderState);
    var text = B.explain(result, DATA, METHOD);
    var chain = B.describeChain(result, DATA);
    box.textContent = "";
    box.classList.toggle("is-empty", result.noneWithinLimit);

    if (result.noneWithinLimit) {
      box.appendChild(h("p", { class: "why" }, text.priorities + " " + text.why.join(" ")));
      status.textContent = "No mechanism, together with its supporting measures, is within the invasiveness limit.";
      box.appendChild(workedOut(result));
      return;
    }
    var a = B.assessment(result, DATA, METHOD);
    var alt = B.alternatives(result, DATA);
    function add(nodes) { [].concat(nodes).forEach(function (n) { if (n) { box.appendChild(n); } }); }

    add(h("p", { class: "print-only" }, DATA.siteTitle + ". " + location.href));
    add(assessmentCard(result, a));
    add(h("p", { class: "method-pointer" }, [P.methodPointer, h("a", { href: "index.html#methodology" }, T.methodology), "."]));
    add(splitBlock(result, ctx));
    add(asksBlock(result, a));
    if (alt) { add(alternativesBlock(result, alt)); }
    add(implicationsBlock(result, a, text, ctx));

    // Further detail, closed: why this package, who would work around it, blind spots, the working.
    add(h("h2", { id: "detail" }, P.detail));
    var why = [];
    if (text.rule) { why.push(h("p", null, rich(text.rule, ctx))); }
    why.push(h("p", null, rich(text.priorities + " " + text.why.join(" "), ctx)));
    if (text.givesUp) { why.push(h("p", null, rich(text.givesUp, ctx))); }
    if (text.notes.length) { why.push(h("ul", { class: "notes" }, text.notes.map(function (n) { return h("li", null, rich(n, ctx)); }))); }
    add(h("details", { class: "worked", id: "why-package" }, [h("summary", null, "Why this package"), h("div", { class: "worked-body" }, why)]));
    var around = [];
    if (text.workarounds.length) {
      text.workarounds.forEach(function (group) {
        around.push(h("p", { class: "field-hint" }, group.actor));
        around.push(h("ul", { class: "notes" }, group.tools.map(function (w) {
          return h("li", null, [h("strong", null, byId[w.id].name + ": "), stanceBadges(w.stances), " ", rich(w.note, ctx)]);
        })));
      });
    } else { around.push(h("p", null, L.noWorkarounds)); }
    add(h("details", { class: "worked", id: "workarounds" }, [h("summary", null, L.workarounds), h("div", { class: "worked-body" }, around)]));
    add(h("details", { class: "worked", id: "blind-spots" }, [h("summary", null, "Blind spots"),
      h("div", { class: "worked-body" }, h("ul", { class: "notes" }, text.blindSpots.map(function (b) { return h("li", null, rich(b, ctx)); })))]));
    if (result.optimised) { add(weightsWorkedOut(result)); }
    else if (!result.manual) { add(workedOut(result)); }

    // Part 7: print or save as PDF (every closed block is opened for the printed copy), or copy as text.
    var copyStatus = h("span", { class: "copy-status", role: "status" });
    var printBtn = h("button", { type: "button", class: "btn btn-copy", onclick: function () { window.print(); } }, P.print);
    var copyBtn = h("button", { type: "button", class: "btn btn-copy", onclick: function () {
      var plain = B.asText(result, DATA, METHOD);
      function done(ok) { copyStatus.textContent = ok ? "Copied." : "Could not copy; select the text and copy it instead."; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(plain).then(function () { done(true); }, function () { done(false); });
      } else {
        var area = h("textarea", { class: "visually-hidden", "aria-hidden": "true" }, plain);
        document.body.appendChild(area); area.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
        document.body.removeChild(area); done(ok);
      }
    } }, "Copy this package as text");
    add(h("p", { class: "copy-row" }, [printBtn, " ", copyBtn, " ", copyStatus]));
    status.textContent = "Package updated: " + chain.map(function (c) { return c.name; }).join(", ") + ".";
  }

  // For the printed copy, every closed block on the package page is opened, then closed again.
  var openedForPrint = [], rulesOpenedForPrint = [];
  window.addEventListener("beforeprint", function () {
    if (page !== "package") { return; }
    rulesOpenedForPrint = [].slice.call(document.querySelectorAll("#package-report .split-rule:not(.is-open)"));
    rulesOpenedForPrint.forEach(function (box) { setSplitOpen(box, true); });
    openedForPrint = [].slice.call(document.querySelectorAll("#package-report details:not([open])"));
    openedForPrint.forEach(function (d) { d.open = true; });
  });
  window.addEventListener("afterprint", function () {
    openedForPrint.forEach(function (d) { d.open = false; }); openedForPrint = [];
    rulesOpenedForPrint.forEach(function (box) { setSplitOpen(box, false); }); rulesOpenedForPrint = [];
  });

  // Paragraphs separated by a blank line; those that start with "- " are shown as one list.
  function openingBlocks(str, ctx) {
    var out = [], list = null;
    str.split("\n\n").forEach(function (p) {
      if (p.slice(0, 2) === "- ") {
        if (!list) { list = h("ul", { class: "bullets" }); out.push(list); }
        list.appendChild(h("li", null, rich(p.slice(2), ctx)));
      } else { list = null; out.push(para(p, ctx)); }
    });
    return out;
  }

  function renderBuilder(pageCtx) {
    var s = h("section", { id: "builder", "aria-labelledby": "builder-title" }, [sectionHead("builder", T.builder), h("div", null, openingBlocks(DATA.builder.opening, pageCtx))]);
    var resultsLink = h("a", {
      class: "view-results", href: packageHref(), target: "_blank", rel: "noopener",
      "aria-label": "View suggested package (opens in a new tab)"
    }, ["View suggested package", h("span", { "aria-hidden": "true" }, " ↗")]);
    var pickStatus = h("p", { class: "field-hint pick-status", id: "pick-status", role: "status" });
    function refresh() { resultsLink.href = packageHref(); }

    var max = METHOD.builder.maxPicks;
    function pickText() { return builderState.priorities.length + " of " + max + " picked."; }
    pickStatus.textContent = pickText();

    var order = METHOD.builder.priorityOrder || METHOD.criteria.map(function (c) { return c.id; });
    var priorityField = h("fieldset", { class: "field field-priorities" }, [
      h("legend", null, "What matters most?"),
      h("p", { class: "field-hint" }, "Pick up to " + max + "."),
      h("div", { class: "choices" }, order.map(function (id) {
        var c = criterion(id);
        var input = h("input", { type: "checkbox", name: "priority", value: id, "aria-describedby": "pick-status" });
        input.checked = builderState.priorities.indexOf(id) !== -1;
        input.addEventListener("change", function () {
          if (input.checked) {
            if (builderState.priorities.length >= max) {
              input.checked = false;
              pickStatus.textContent = "Up to " + max + " can be picked. Untick one to pick another.";
              return;
            }
            builderState.priorities.push(id);
          } else {
            builderState.priorities = builderState.priorities.filter(function (p) { return p !== id; });
          }
          pickStatus.textContent = pickText();
          refresh();
        });
        return h("label", { class: "choice" }, [input, h("span", null, c.priorityLabel)]);
      })),
      pickStatus
    ]);

    // Rules to verify: tick boxes, with the proposals as presets.
    var ruleBoxes = [];
    var proposalSelect = h("select", { id: "proposal-select", onchange: function (e) {
      var chosen = B.proposalList(DATA).filter(function (pr) { return pr.id === e.target.value; })[0];
      builderState.proposal = chosen ? chosen.id : "any";
      if (chosen) {
        // A proposal that is national law sets the setting; any other is read as an agreement.
        var binds = (DATA.proposals.filters.rows.filter(function (row) { return row[0] === chosen.name; })[0] || [])[3];
        builderState.setting = binds === "National law" ? "national" : "states";
        settingSelect.value = builderState.setting;
        builderState.rules = chosen.rules.slice();
        ruleBoxes.forEach(function (box) { box.checked = chosen.rules.indexOf(box.value) !== -1; });
      }
      refresh();
    } }, [h("option", { value: "any", selected: builderState.proposal === "any" }, L.noProposal)].concat(
      B.proposalList(DATA).map(function (pr) { return h("option", { value: pr.id, selected: builderState.proposal === pr.id }, pr.name); })));
    var ruleField = h("fieldset", { class: "field field-priorities field-rules" }, [
      h("legend", null, L.rulesToVerify),
      h("p", { class: "field-hint" }, L.rulesHint),
      h("label", { for: "proposal-select", class: "field-label" }, L.startFromProposal),
      proposalSelect,
      h("div", { class: "choices" }, DATA.rules.items.map(function (r) {
        var input = h("input", { type: "checkbox", name: "rule", value: r.id });
        input.checked = builderState.rules.indexOf(r.id) !== -1;
        input.addEventListener("change", function () {
          builderState.rules = ruleBoxes.filter(function (box) { return box.checked; }).map(function (box) { return box.value; });
          builderState.proposal = "any";
          proposalSelect.value = "any";
          refresh();
        });
        ruleBoxes.push(input);
        return h("label", { class: "choice" }, [input, h("span", null, [r.name, h("span", { class: "choice-note" }, r.text)])]);
      }))
    ]);

    var settingSelect = h("select", { id: "setting-select", onchange: function (e) { builderState.setting = e.target.value; refresh(); } }, [
      h("option", { value: "states", selected: builderState.setting !== "national" }, L.settingStates),
      h("option", { value: "national", selected: builderState.setting === "national" }, L.settingNational)
    ]);
    ruleField.appendChild(h("label", { for: "setting-select", class: "field-label" }, L.setting));
    ruleField.appendChild(settingSelect);

    var dimensionLabels = [L.dimAssurance, L.dimIntrusiveness, L.dimCost, L.dimFeasibility];
    var sliders = [];
    var weightField = h("fieldset", { class: "field field-weights" }, [
      h("legend", null, L.weightsLegend),
      h("p", { class: "field-hint" }, L.weightsHint),
      dimensionLabels.map(function (label, i) {
        var out = h("output", { class: "weight-value", for: "weight-" + i }, String(builderState.weights[i]));
        var input = h("input", { type: "range", id: "weight-" + i, min: "0", max: String(METHOD.builder.weightMax), step: "1", value: String(builderState.weights[i]) });
        input.addEventListener("input", function () { builderState.weights[i] = Number(input.value); out.textContent = input.value; refresh(); });
        sliders.push({ input: input, out: out });
        return h("div", { class: "weight-row" }, [h("label", { for: "weight-" + i }, label), input, out]);
      })
    ]);

    var form = h("form", { class: "builder-form", "aria-label": "Choices", onsubmit: function (e) { e.preventDefault(); } }, [
      ruleField,
      weightField,
      h("button", { type: "button", class: "btn", onclick: function () {
        var d = METHOD.builder.weightDefault;
        builderState = { priorities: [], maxInvasiveness: "any", maxBurden: "any", must: [], rule: "any", rules: [], proposal: "any", tools: null, setting: "states", weights: [d, d, d, d] };
        ruleBoxes.forEach(function (box) { box.checked = false; });
        proposalSelect.value = "any";
        settingSelect.value = "states";
        sliders.forEach(function (s) { s.input.value = String(d); s.out.textContent = String(d); });
        refresh();
      } }, "Reset choices")
    ]);

    form.appendChild(resultsLink);
    s.appendChild(form);
    refresh();
    return s;
  }

  function renderPackage() {
    var ctx = newCtx();
    var editHref = "index.html" + choicesQuery() + "#builder";
    document.title = "Suggested package | " + DATA.siteTitle;
    view.textContent = "";
    view.appendChild(h("p", { class: "package-toolbar crumbs" }, h("a", { href: editHref }, "← Back to package builder")));
    view.appendChild(h("header", { class: "package-head" }, [
      h("h1", { tabindex: "-1" }, "Verifying: " + verifyLabel(builderState).replace(/ \(.*\)$/, ""))
    ]));
    if (builderState.weights) {
      view.appendChild(h("dl", { class: "package-choices" }, [
        h("div", null, [h("dt", null, L.rulesToVerify), h("dd", null, verifyLabel(builderState))]),
        h("div", null, [h("dt", null, L.setting), h("dd", null, builderState.setting === "national" ? L.settingNational : L.settingStates)]),
        h("div", null, [h("dt", null, L.weights), h("dd", null, [L.colAssurance, L.colIntrusiveness, L.colCost, L.colFeasibility].map(function (name, i) {
          return name + " " + builderState.weights[i];
        }).join(", "))])
      ]));
    } else
    view.appendChild(h("dl", { class: "package-choices" }, [
      h("div", null, [h("dt", null, L.rulesToVerify), h("dd", null, verifyLabel(builderState))]),
      h("div", null, [h("dt", null, L.maxInvasiveness), h("dd", null, limitLabels[builderState.maxInvasiveness])]),
      h("div", null, [h("dt", null, L.maxBurden), h("dd", null, limitLabels[builderState.maxBurden])]),
      h("div", null, [h("dt", null, L.mustLegend),
        h("dd", null, builderState.must.length ? builderState.must.map(function (m) { return mustLabels[m]; }).join("; ") : L.noConditions)]),
      h("div", null, [h("dt", null, "What matters most?"),
        h("dd", null, builderState.priorities.length
          ? builderState.priorities.map(function (id) { return criterion(id).priorityLabel; }).join(", ")
          : "All criteria equally")])
    ]));
    var output = h("article", { class: "builder-output package-output", id: "package-report", "aria-label": "Suggested package" });
    var status = h("p", { class: "visually-hidden", role: "status" });
    renderOutput(output, ctx, status);
    view.appendChild(status);
    view.appendChild(output);
    var sections = [
      { id: "assessment", label: "Assessment" },
      { id: "split", label: P.splitShort },
      { id: "what-it-asks", label: P.implementation },
      { id: "alternatives", label: P.alternatives },
      { id: "implications", label: P.implications },
      { id: "detail", label: P.detail }
    ].filter(function (entry) { return document.getElementById(entry.id); });
    view.appendChild(contents(sections, h("a", { class: "toc-method", href: editHref }, "Edit choices →")));
    if (location.hash) { window.requestAnimationFrame(function () { scrollToSection(location.hash.slice(1)); }); }
  }

  // ---------- presentation: compact contents, reading position and scroll cues ----------

  var contentsCleanup = function () {};

  function scrollToSection(id, focus) {
    var section = document.getElementById(id);
    if (!section) { return; }
    var parent = section.parentElement;
    while (parent) { if (parent.tagName === "DETAILS") { parent.open = true; } parent = parent.parentElement; }
    if (section.tagName === "DETAILS") { section.open = true; }
    section.scrollIntoView({ block: "start" });
    if (focus) { section.setAttribute("tabindex", "-1"); section.focus({ preventScroll: true }); }
  }

  function setupContents() {
    contentsCleanup();
    var nav = document.querySelector(".toc");
    if (!nav) { return; }
    var toggle = nav.querySelector(".toc-toggle");
    var links = Array.prototype.slice.call(nav.querySelectorAll("a[data-section]"));
    function closeMenu() {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { closeMenu(); toggle.focus(); }
    });
    links.forEach(function (link) {
      link.addEventListener("click", function () {
        closeMenu();
        scrollToSection(link.getAttribute("data-section"), true);
      });
    });
    nav.querySelector("[data-top]").addEventListener("click", function (e) {
      e.preventDefault(); closeMenu();
      window.scrollTo({ top: 0, behavior: "smooth" });
      var heading = view.querySelector("h1");
      if (heading) { heading.focus({ preventScroll: true }); }
    });
    function outsideClick(e) { if (!nav.contains(e.target)) { closeMenu(); } }
    document.addEventListener("click", outsideClick);
    var queued = false;
    function markCurrent() {
      queued = false;
      var current = links[0];
      links.forEach(function (link) {
        var section = document.getElementById(link.getAttribute("data-section"));
        if (section && section.getBoundingClientRect().top <= Math.min(200, window.innerHeight * .3)) { current = link; }
      });
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) { current = links[links.length - 1]; }
      links.forEach(function (link) {
        if (link === current) { link.setAttribute("aria-current", "location"); }
        else { link.removeAttribute("aria-current"); }
      });
      nav.querySelector(".toc-current").textContent = current.lastChild.textContent;
    }
    function queueCurrent() { if (!queued) { queued = true; window.requestAnimationFrame(markCurrent); } }
    window.addEventListener("scroll", queueCurrent, { passive: true });
    window.addEventListener("resize", queueCurrent);
    contentsCleanup = function () {
      document.removeEventListener("click", outsideClick);
      window.removeEventListener("scroll", queueCurrent);
      window.removeEventListener("resize", queueCurrent);
    };
    markCurrent();
  }

  function refreshScrollCues() {
    Array.prototype.forEach.call(document.querySelectorAll(".table-scroll"), function (region) {
      var overflow = region.scrollWidth > region.clientWidth + 1;
      region.classList.toggle("is-scrollable", overflow);
      region.tabIndex = overflow ? 0 : -1;
    });
  }
  window.addEventListener("resize", refreshScrollCues);
  if (window.ResizeObserver) {
    var tableResize = new ResizeObserver(refreshScrollCues);
    tableResize.observe(view);
  }
  // Builder results and mechanism pages are replaced in place; update their scroll regions too.
  var presentationObserver = new MutationObserver(function (records) {
    if (records.some(function (record) { return record.type === "childList"; })) { refreshScrollCues(); }
  });
  presentationObserver.observe(view, { childList: true, subtree: true });

  // =====================================================================
  // Start-up
  // =====================================================================

  renderMasthead();
  if (page === "tool") {
    renderTool();
    var currentTool = location.hash.split("/")[0];
    function handleToolRoute() {
      var mechanism = location.hash.split("/")[0];
      if (mechanism !== currentTool) {
        hideTip(); renderTool(); setupContents(); currentTool = mechanism;
        window.scrollTo(0, 0);
        var heading = view.querySelector("h1");
        if (heading) { heading.focus({ preventScroll: true }); }
      }
      var section = location.hash.split("/")[1];
      if (section) {
        var target = document.getElementById("tool-" + section);
        if (target && target.tagName === "DETAILS") { target.open = true; }
        scrollToSection("tool-" + section, true);
      }
    }
    window.addEventListener("hashchange", handleToolRoute);
    window.requestAnimationFrame(handleToolRoute);
  } else {
    if (page === "package") { renderPackage(); }
    else { renderHome(); }
    window.addEventListener("hashchange", function () { scrollToSection(location.hash.slice(1)); });
  }

  setupContents();
  refreshScrollCues();

  document.querySelector(".skip-link").addEventListener("click", function (e) {
    e.preventDefault();
    document.getElementById("main").focus();
  });

  // Printing: open every closed <details> for the print, then put them back as they were.
  var reopened = [];
  var filteredForPrint = [];
  window.addEventListener("beforeprint", function () {
    reopened = Array.prototype.filter.call(document.querySelectorAll("details"), function (d) { return !d.open; });
    reopened.forEach(function (d) { d.open = true; });
    filteredForPrint = Array.prototype.slice.call(document.querySelectorAll(".glossary-entry[hidden]"));
    filteredForPrint.forEach(function (entry) { entry.hidden = false; });
    Array.prototype.forEach.call(document.querySelectorAll(".justification"), function (n) { n.hidden = false; });
  });
  window.addEventListener("afterprint", function () {
    reopened.forEach(function (d) { d.open = false; });
    reopened = [];
    filteredForPrint.forEach(function (entry) { entry.hidden = true; });
    filteredForPrint = [];
    Array.prototype.forEach.call(document.querySelectorAll(".meter-row"), function (r) {
      var n = document.getElementById(r.getAttribute("aria-controls"));
      if (n) { n.hidden = r.getAttribute("aria-expanded") !== "true"; }
    });
  });
})();
