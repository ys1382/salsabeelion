/**
 * Owner’s Office — catalog audit dashboard (affiliate, flags, summary, vet).
 */
(function (global) {
  var STORAGE_KEY = "halalitCatalogAudit";
  var FIELDS = ["amazon", "bookshop", "flags", "summary", "vet"];
  var PAGE_SIZE = 80;


  function normKey(title, author) {
    return (
      String(title || "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ") +
      "\n" +
      String(author || "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ")
    );
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/"/g, "&quot;");
  }

  function readOverrides() {
    var Store = global.HalalitAccountStorage;
    var raw = "";
    if (Store && typeof Store.getItem === "function") raw = Store.getItem(STORAGE_KEY) || "";
    if (!raw) {
      try {
        raw = global.localStorage.getItem(STORAGE_KEY) || "";
      } catch (e) {}
    }
    if (!raw) return { version: 1, books: {} };
    try {
      var doc = JSON.parse(raw);
      if (!doc || typeof doc !== "object") return { version: 1, books: {} };
      doc.books = doc.books && typeof doc.books === "object" ? doc.books : {};
      return doc;
    } catch (e) {
      return { version: 1, books: {} };
    }
  }

  function persistOverrides(doc) {
    var text = JSON.stringify(doc);
    var Store = global.HalalitAccountStorage;
    if (Store && typeof Store.setItem === "function") {
      Store.setItem(STORAGE_KEY, text);
      return;
    }
    try {
      global.localStorage.setItem(STORAGE_KEY, text);
    } catch (e) {}
  }

  function bookOverride(doc, key) {
    return doc.books[key] || {};
  }

  function isFieldNa(doc, key, field) {
    var o = bookOverride(doc, key);
    return !!(o.na && o.na[field]);
  }

  function setFieldNa(doc, key, field, on) {
    if (!doc.books[key]) doc.books[key] = {};
    if (!doc.books[key].na) doc.books[key].na = {};
    if (on) doc.books[key].na[field] = true;
    else delete doc.books[key].na[field];
    if (doc.books[key].na && !Object.keys(doc.books[key].na).length) delete doc.books[key].na;
  }

  function validAmazonUrl(url) {
    var u = String(url || "").trim();
    if (!/^https:\/\//i.test(u)) return false;
    if (/^https:\/\/amzn\.to\/[A-Za-z0-9]+$/i.test(u)) return true;
    if (/^https:\/\/link\.amazon\/[A-Za-z0-9]{6,}$/i.test(u)) return true;
    if (/^https:\/\/(www\.)?amazon\./i.test(u)) return true;
    return false;
  }

  function validBookshopUrl(url) {
    var u = String(url || "").trim();
    return /^https:\/\/(www\.)?bookshop\.org\/\S+/i.test(u);
  }

  function linkStatus(url, kind, hasUrl, invalidUrl) {
    if (invalidUrl && hasUrl) return { state: "broken", title: "Broken or malformed link" };
    if (hasUrl && (kind === "amazon" ? validAmazonUrl(url) : validBookshopUrl(url))) {
      return { state: "ok", title: "Link present" };
    }
    if (hasUrl) return { state: "broken", title: "Broken or malformed link" };
    return { state: "warn", title: "Missing" };
  }

  function amazonAudit(title, author, doc, key) {
    if (isFieldNa(doc, key, "amazon")) return { state: "na", title: "Not applicable" };
    var o = bookOverride(doc, key);
    var url = o.amazonUrl || "";
    var Aff = global.HalalitAmazonAffiliate;
    if (!url && Aff && typeof Aff.linkForBook === "function") {
      var hit = Aff.linkForBook(title, author);
      if (hit && hit.url) url = hit.url;
    }
    return linkStatus(url, "amazon", !!url, url && !validAmazonUrl(url));
  }

  function bookshopAudit(title, author, doc, key) {
    if (isFieldNa(doc, key, "bookshop")) return { state: "na", title: "Not applicable" };
    var o = bookOverride(doc, key);
    var url = o.bookshopUrl || "";
    var Bs = global.HalalitBookshopAffiliate;
    if (!url && Bs && typeof Bs.linkForBook === "function") {
      var hit = Bs.linkForBook(title, author);
      if (hit && hit.url) url = hit.url;
    }
    return linkStatus(url, "bookshop", !!url, url && !validBookshopUrl(url));
  }

  function flagsAudit(title, author, doc, key) {
    if (isFieldNa(doc, key, "flags")) return { state: "na", title: "Not applicable" };
    var Cur = global.HalalitCuratedShelfWarnings;
    if (!Cur || typeof Cur.categoryClarifyingMatch !== "function") {
      return { state: "warn", title: "Missing content flags" };
    }
    var hit = Cur.categoryClarifyingMatch(title, author);
    if (!hit || !hit.boxes || !hit.boxes.length) {
      return { state: "warn", title: "Missing content flags" };
    }
    var order =
      (Cur.categoryClarifyingOrder && Cur.categoryClarifyingOrder.length
        ? Cur.categoryClarifyingOrder
        : ["positiveRepresentation", "language", "violence", "romance", "familyNegativity"]);
    var have = {};
    for (var i = 0; i < hit.boxes.length; i++) have[hit.boxes[i].id] = true;
    for (var k = 0; k < order.length; k++) {
      if (!have[order[k]]) return { state: "warn", title: "Partial content flags" };
    }
    return { state: "ok", title: "All flag categories" };
  }

  function summaryAudit(title, author, doc, key) {
    if (isFieldNa(doc, key, "summary")) return { state: "na", title: "Not applicable" };
    var o = bookOverride(doc, key);
    if (o.summary && String(o.summary).trim().length > 20) {
      return { state: "ok", title: "Owner summary saved" };
    }
    var Cur = global.HalalitCuratedShelfWarnings;
    if (Cur && typeof Cur.match === "function") {
      var m = Cur.match(title, author);
      if (m && m.detail && String(m.detail).replace(/<[^>]+>/g, "").trim().length > 40) {
        return { state: "ok", title: "Hand-vetted note in code" };
      }
    }
    if (Cur && typeof Cur.verifiedCleanMatch === "function") {
      var vc = Cur.verifiedCleanMatch(title, author);
      if (vc && vc.detail && String(vc.detail).replace(/<[^>]+>/g, "").trim().length > 40) {
        return { state: "ok", title: "Verified-clean note" };
      }
    }
    var OnSite = global.HalalitOwnerVetsRuntime;
    if (OnSite && typeof OnSite.findEntry === "function") {
      var e = OnSite.findEntry(title, author);
      if (e && e.detail && String(e.detail).trim().length > 20) {
        return { state: "ok", title: "On-site vet note" };
      }
    }
    return { state: "warn", title: "Missing summary" };
  }

  function vetAudit(title, author, doc, key) {
    if (isFieldNa(doc, key, "vet")) return { state: "na", title: "Not applicable" };
    var OnSite = global.HalalitOwnerVetsRuntime;
    if (OnSite && typeof OnSite.findEntry === "function" && OnSite.findEntry(title, author)) {
      return { state: "ok", title: "On-site hand vet", sub: "manual" };
    }
    var Vet = global.HalalitBookcheckVetSource;
    var src = Vet && typeof Vet.resolveVetSource === "function" ? Vet.resolveVetSource(title, author, null, {}) : "catalog_only";
    if (src === "hand_vetted" || src === "owner_rejected" || src === "agent_flagged") {
      return { state: "ok", title: "Hand-vetted or settled in code", sub: "manual" };
    }
    if (src === "ai_themes" || src.indexOf("ai_staging") === 0) {
      return { state: "warn", title: "AI assessment — not hand-vetted", sub: "ai" };
    }
    return { state: "warn", title: "Needs manual vet", sub: "open" };
  }

  function rowComplete(audits) {
    for (var i = 0; i < FIELDS.length; i++) {
      var st = audits[FIELDS[i]].state;
      if (st !== "ok" && st !== "na") return false;
    }
    return true;
  }

  function collectBooks() {
    var map = {};
    function add(title, author, source) {
      var t = String(title || "").trim();
      if (!t) return;
      var a = String(author || "").trim();
      var key = normKey(t, a);
      if (!map[key]) {
        map[key] = { title: t, author: a, key: key, sources: {} };
      }
      map[key].sources[source] = true;
    }

    var Links = global.HalalitBookLinksList;
    if (Links && typeof Links.getLines === "function") {
      var lines = Links.getLines();
      for (var i = 0; i < lines.length; i++) {
        add(lines[i].title, lines[i].author, "book_links");
      }
    }

    var Bq = global.HalalitBookQuestRecIndex;
    if (Bq && Bq.TITLES) {
      for (var q = 0; q < Bq.TITLES.length; q++) {
        add(Bq.TITLES[q].title, Bq.TITLES[q].author, "book_quest");
      }
    }

    var Sd = global.HalalitSuggestsData;
    if (Sd) {
      if (Sd.STANDALONES) {
        for (var s = 0; s < Sd.STANDALONES.length; s++) {
          var b = Sd.STANDALONES[s];
          add(b.title, b.author, "book_wander");
        }
      }
      if (Sd.SERIES) {
        for (var si = 0; si < Sd.SERIES.length; si++) {
          var series = Sd.SERIES[si];
          if (!series.volumes) continue;
          for (var vi = 0; vi < series.volumes.length; vi++) {
            add(series.volumes[vi].title, series.volumes[vi].author, "book_wander");
          }
        }
      }
    }

    var list = [];
    Object.keys(map).forEach(function (k) {
      list.push(map[k]);
    });
    list.sort(function (a, b) {
      var ta = a.title.toLowerCase();
      var tb = b.title.toLowerCase();
      if (ta < tb) return -1;
      if (ta > tb) return 1;
      return a.author.toLowerCase().localeCompare(b.author.toLowerCase());
    });
    return list;
  }

  function iconClass(state) {
    if (state === "ok") return "cat-audit-icon cat-audit-icon--ok";
    if (state === "na") return "cat-audit-icon cat-audit-icon--na";
    if (state === "broken") return "cat-audit-icon cat-audit-icon--broken";
    return "cat-audit-icon cat-audit-icon--warn";
  }

  function iconChar(state) {
    if (state === "ok") return "\u2713";
    if (state === "na") return "\u2014";
    if (state === "broken") return "!";
    return "\u2022";
  }

  function buildRow(book, doc) {
    var audits = {
      amazon: amazonAudit(book.title, book.author, doc, book.key),
      bookshop: bookshopAudit(book.title, book.author, doc, book.key),
      flags: flagsAudit(book.title, book.author, doc, book.key),
      summary: summaryAudit(book.title, book.author, doc, book.key),
      vet: vetAudit(book.title, book.author, doc, book.key),
    };
    return { book: book, audits: audits, complete: rowComplete(audits) };
  }

  function aggregateStats(rows) {
    var stats = {
      total: rows.length,
      complete: 0,
      incomplete: 0,
      outstanding: { amazon: 0, bookshop: 0, flags: 0, summary: 0, vet: 0, brokenAmazon: 0, brokenBookshop: 0 },
    };
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (r.complete) stats.complete++;
      else stats.incomplete++;
      for (var f = 0; f < FIELDS.length; f++) {
        var field = FIELDS[f];
        var st = r.audits[field].state;
        if (st === "warn") stats.outstanding[field]++;
        if (field === "amazon" && st === "broken") stats.outstanding.brokenAmazon++;
        if (field === "bookshop" && st === "broken") stats.outstanding.brokenBookshop++;
      }
    }
    return stats;
  }

  function rowMatchesFilters(row, filters, search) {
    if (search) {
      var blob = (row.book.title + " " + row.book.author).toLowerCase();
      if (blob.indexOf(search) < 0) return false;
    }
    if (filters.complete && !row.complete) return false;
    if (filters.missingAmazon && row.audits.amazon.state !== "warn") return false;
    if (filters.missingBookshop && row.audits.bookshop.state !== "warn") return false;
    if (filters.missingFlags && row.audits.flags.state !== "warn") return false;
    if (filters.missingSummary && row.audits.summary.state !== "warn") return false;
    if (filters.needsVet && row.audits.vet.state !== "warn") return false;
    if (filters.brokenLinks) {
      if (row.audits.amazon.state !== "broken" && row.audits.bookshop.state !== "broken") return false;
    }
    return true;
  }

  function mount(root) {
    if (!root) return;
    var state = {
      page: 0,
      search: "",
      filters: {
        missingAmazon: false,
        missingBookshop: false,
        missingFlags: false,
        missingSummary: false,
        needsVet: false,
        brokenLinks: false,
        complete: false,
      },
      editingKey: null,
      doc: readOverrides(),
    };

    function allRows() {
      return collectBooks().map(function (b) {
        return buildRow(b, state.doc);
      });
    }

    function refresh() {
      state.doc = readOverrides();
      render();
    }

    function render() {
      var rows = allRows();
      var stats = aggregateStats(rows);
      var filtered = rows.filter(function (r) {
        return rowMatchesFilters(r, state.filters, state.search.trim().toLowerCase());
      });
      var pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
      if (state.page >= pageCount) state.page = pageCount - 1;
      var slice = filtered.slice(state.page * PAGE_SIZE, state.page * PAGE_SIZE + PAGE_SIZE);

      var statsHtml =
        '<div class="catalog-audit-stats" aria-label="Catalog progress">' +
        '<div class="catalog-audit-stat"><strong>' +
        stats.total +
        '</strong><span>Books</span></div>' +
        '<div class="catalog-audit-stat"><strong>' +
        stats.complete +
        '</strong><span>Fully complete</span></div>' +
        '<div class="catalog-audit-stat"><strong>' +
        stats.incomplete +
        '</strong><span>Incomplete</span></div>' +
        '<div class="catalog-audit-stat"><strong>' +
        stats.outstanding.amazon +
        '</strong><span>Missing Amazon</span></div>' +
        '<div class="catalog-audit-stat"><strong>' +
        stats.outstanding.bookshop +
        '</strong><span>Missing Bookshop</span></div>' +
        '<div class="catalog-audit-stat"><strong>' +
        stats.outstanding.flags +
        '</strong><span>Missing flags</span></div>' +
        '<div class="catalog-audit-stat"><strong>' +
        stats.outstanding.summary +
        '</strong><span>Missing summary</span></div>' +
        '<div class="catalog-audit-stat"><strong>' +
        stats.outstanding.vet +
        '</strong><span>Needs hand vet</span></div>' +
        "</div>";

      var filtersHtml =
        '<div class="catalog-audit-filters" role="group" aria-label="Filters">' +
        '<label><input type="checkbox" data-filter="missingAmazon"' +
        (state.filters.missingAmazon ? " checked" : "") +
        " /> Missing Amazon</label>" +
        '<label><input type="checkbox" data-filter="missingBookshop"' +
        (state.filters.missingBookshop ? " checked" : "") +
        " /> Missing Bookshop</label>" +
        '<label><input type="checkbox" data-filter="missingFlags"' +
        (state.filters.missingFlags ? " checked" : "") +
        " /> Missing flags</label>" +
        '<label><input type="checkbox" data-filter="missingSummary"' +
        (state.filters.missingSummary ? " checked" : "") +
        " /> Missing summary</label>" +
        '<label><input type="checkbox" data-filter="needsVet"' +
        (state.filters.needsVet ? " checked" : "") +
        " /> Needs manual vet</label>" +
        '<label><input type="checkbox" data-filter="brokenLinks"' +
        (state.filters.brokenLinks ? " checked" : "") +
        " /> Broken links</label>" +
        '<label><input type="checkbox" data-filter="complete"' +
        (state.filters.complete ? " checked" : "") +
        " /> Fully complete</label>" +
        "</div>";

      var table =
        '<div class="catalog-audit-table-wrap"><table class="catalog-audit-table"><thead><tr>' +
        "<th>Title / author</th><th>Amazon</th><th>Bookshop</th><th>Flags</th><th>Summary</th><th>Vet</th><th>Overall</th><th></th>" +
        "</tr></thead><tbody>";

      for (var i = 0; i < slice.length; i++) {
        var row = slice[i];
        table += '<tr data-key="' + escapeHtml(row.book.key) + '">';
        table +=
          '<td class="cat-audit-title"><strong>' +
          escapeHtml(row.book.title) +
          "</strong>" +
          (row.book.author ? '<br><span class="muted">' + escapeHtml(row.book.author) + "</span>" : "") +
          "</td>";
        FIELDS.forEach(function (field) {
          var a = row.audits[field];
          table +=
            '<td class="cat-audit-cell"><span class="' +
            iconClass(a.state) +
            '" title="' +
            escapeHtml(a.title) +
            (a.sub ? " (" + a.sub + ")" : "") +
            '">' +
            iconChar(a.state) +
            "</span></td>";
        });
        var overall = row.complete ? iconClass("ok") : iconClass("warn");
        var overallChar = row.complete ? "\u2713" : "\u2022";
        table += '<td class="cat-audit-cell"><span class="' + overall + '">' + overallChar + "</span></td>";
        table +=
          '<td><div class="cat-audit-row-actions">' +
          '<button type="button" class="copy-btn" data-action="edit">Edit</button>' +
          '<button type="button" class="copy-btn" data-action="vet">Vet</button>' +
          '<a class="copy-btn" href="./index.html#bookcheck" target="_blank" rel="noopener">Bookcheck</a>' +
          "</div></td>";
        table += "</tr>";
        if (state.editingKey === row.book.key) {
          var o = bookOverride(state.doc, row.book.key);
          table +=
            '<tr class="cat-audit-edit-row"><td colspan="9">' +
            '<div class="cat-audit-edit-panel">' +
            "<p><strong>Edit on file</strong> — saves to your owner account. Shipped Amazon/Bookshop URLs still live in code when you add them there.</p>" +
            '<label>Short summary<textarea data-field="summary">' +
            escapeHtml(o.summary || "") +
            "</textarea></label>" +
            '<label>Amazon URL (staging)<input type="text" data-field="amazonUrl" value="' +
            escapeHtml(o.amazonUrl || "") +
            '" placeholder="https://amzn.to/…" /></label>' +
            '<label>Bookshop URL (staging)<input type="text" data-field="bookshopUrl" value="' +
            escapeHtml(o.bookshopUrl || "") +
            '" placeholder="https://bookshop.org/…" /></label>' +
            '<div class="cat-audit-na-grid" aria-label="Mark not applicable">Not applicable:' +
            FIELDS.map(function (f) {
              return (
                '<label><input type="checkbox" data-na="' +
                f +
                '"' +
                (isFieldNa(state.doc, row.book.key, f) ? " checked" : "") +
                " /> " +
                f +
                "</label>"
              );
            }).join("") +
            "</div>" +
            '<p style="margin-top:0.55rem">' +
            '<button type="button" class="import-btn" data-action="save-edit">Save</button> ' +
            '<button type="button" class="copy-btn" data-action="cancel-edit">Cancel</button>' +
            "</p></div></td></tr>";
        }
      }

      if (!slice.length) {
        table += '<tr><td colspan="9" class="muted">No books match this filter.</td></tr>';
      }
      table += "</tbody></table></div>";

      var pager =
        '<div class="catalog-audit-pager">' +
        '<button type="button" class="copy-btn" data-action="prev"' +
        (state.page <= 0 ? " disabled" : "") +
        ">Previous</button>" +
        "<span>Page " +
        (state.page + 1) +
        " of " +
        pageCount +
        " (" +
        filtered.length +
        " shown)</span>" +
        '<button type="button" class="copy-btn" data-action="next"' +
        (state.page >= pageCount - 1 ? " disabled" : "") +
        ">Next</button>" +
        "</div>";

      root.innerHTML =
        statsHtml +
        '<div class="catalog-audit-toolbar">' +
        '<input type="search" placeholder="Search title or author" value="' +
        escapeHtml(state.search) +
        '" data-action="search" aria-label="Search catalog" />' +
        filtersHtml +
        '<button type="button" class="copy-btn" data-action="refresh">Re-scan catalog</button>' +
        "</div>" +
        table +
        pager;

      var searchEl = root.querySelector('[data-action="search"]');
      if (searchEl) {
        searchEl.addEventListener("input", function () {
          state.search = searchEl.value;
          state.page = 0;
          render();
        });
      }

      root.querySelectorAll("[data-filter]").forEach(function (el) {
        el.addEventListener("change", function () {
          var k = el.getAttribute("data-filter");
          if (k && state.filters.hasOwnProperty(k)) {
            state.filters[k] = el.checked;
            state.page = 0;
            render();
          }
        });
      });
    }

    root.addEventListener("click", function (ev) {
      var btn = ev.target.closest("[data-action]");
      if (!btn || !root.contains(btn)) return;
      var action = btn.getAttribute("data-action");
      if (action === "refresh") {
        refresh();
        return;
      }
      if (action === "prev") {
        state.page = Math.max(0, state.page - 1);
        render();
        return;
      }
      if (action === "next") {
        state.page++;
        render();
        return;
      }
      var tr = btn.closest("tr[data-key]");
      if (!tr) return;
      var key = tr.getAttribute("data-key");
      if (action === "edit") {
        state.editingKey = state.editingKey === key ? null : key;
        render();
        return;
      }
      if (action === "cancel-edit") {
        state.editingKey = null;
        render();
        return;
      }
      if (action === "vet") {
        var parts = key.split("\n");
        var Ui = global.HalalitOwnerVetUi;
        var station = document.getElementById("ownerVetStation");
        if (Ui && station && typeof Ui.fillForm === "function") {
          Ui.fillForm(station, parts[0], parts[1] || "", { idPrefix: "officeOwnerVet" });
          station.open = true;
          station.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        return;
      }
      if (action === "save-edit") {
        var panel = btn.closest(".cat-audit-edit-panel");
        if (!panel) return;
        if (!state.doc.books[key]) state.doc.books[key] = {};
        var b = state.doc.books[key];
        var sumEl = panel.querySelector('[data-field="summary"]');
        var amzEl = panel.querySelector('[data-field="amazonUrl"]');
        var bsEl = panel.querySelector('[data-field="bookshopUrl"]');
        b.summary = sumEl ? String(sumEl.value || "").trim() : "";
        b.amazonUrl = amzEl ? String(amzEl.value || "").trim() : "";
        b.bookshopUrl = bsEl ? String(bsEl.value || "").trim() : "";
        b.na = {};
        panel.querySelectorAll("[data-na]").forEach(function (cb) {
          var f = cb.getAttribute("data-na");
          if (cb.checked && f) b.na[f] = true;
        });
        if (!Object.keys(b.na).length) delete b.na;
        persistOverrides(state.doc);
        state.editingKey = null;
        render();
      }
    });

    render();

    global.HalalitCatalogAudit = {
      refresh: refresh,
      collectBooks: collectBooks,
    };
  }

  global.HalalitCatalogAuditMount = mount;
})(typeof window !== "undefined" ? window : global);