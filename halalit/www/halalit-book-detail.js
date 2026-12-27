/**
 * Halalit — book detail page (cover, summary, flat notes, buy).
 */
(function (global) {
  function el(id) {
    return document.getElementById(id);
  }

  function normalizeOlTitle(doc) {
    if (!doc) return "";
    var t = doc.title;
    if (Array.isArray(t)) t = t[0];
    return String(t || "").trim();
  }

  function authorLine(doc) {
    if (!doc || !doc.author_name || !doc.author_name.length) return "";
    return doc.author_name.join(", ");
  }

  function pickBestDoc(docs, title, author) {
    var BC = global.HalalitBookcheck;
    if (BC && typeof BC.scoreDocForLookup === "function") {
      var scored = [];
      for (var i = 0; i < docs.length; i++) {
        scored.push(BC.scoreDocForLookup(docs[i], title, author, i));
      }
      scored.sort(function (a, b) {
        return b.score - a.score;
      });
      return scored.length ? scored[0].doc : null;
    }
    return docs[0] || null;
  }

  function mergeAiHint(hint, aiResult, doc, pack, title, author) {
    var AI = global.HalalitBookcheckAi;
    if (!aiResult || !aiResult.ok || !AI) return hint;
    var aiText = AI.buildAiSupplementText(aiResult);
    if (!aiText) return hint;
    var Policy = global.HalalitFamilyShelfPolicy;
    var blob = ((pack && pack.combined) || "") + " " + aiText;
    var next =
      Policy && typeof Policy.inferCatalogFamilyHint === "function"
        ? Policy.inferCatalogFamilyHint(doc || { title: title, author_name: author ? [author] : [] }, {
            supplementText: blob,
          })
        : hint;
    next.signals = AI.appendAiSignals(hint.signals || [], aiResult);
    if (Policy && typeof Policy.reconcileHintLgbtqWithAiScan === "function") {
      next = Policy.reconcileHintLgbtqWithAiScan(next, aiResult, doc, (pack && pack.combined) || "");
    }
    return next;
  }

  function vetSourceFor(title, author, hint, aiOk) {
    var VS = global.HalalitBookcheckVetSource;
    if (!VS || typeof VS.resolveVetSource !== "function") return "catalog_only";
    return VS.resolveVetSource(title, author, hint && hint.tier, { aiScanOk: !!aiOk });
  }

  function normCoverKeyPart(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[\u2018\u2019]/g, "'");
  }

  function shelfCoverUrl(title, author) {
    var Shelf = global.HalalitHomeShelfData;
    if (!Shelf || !Shelf.books || !Shelf.books.length) return "";
    var t = normCoverKeyPart(title);
    var a = normCoverKeyPart(author);
    for (var i = 0; i < Shelf.books.length; i++) {
      var row = Shelf.books[i];
      if (!row || !row.coverUrl) continue;
      if (normCoverKeyPart(row.title) !== t) continue;
      if (a && row.author && normCoverKeyPart(row.author) !== a) continue;
      return String(row.coverUrl);
    }
    return "";
  }

  function bakedCoverUrl(title, author) {
    var fromShelf = shelfCoverUrl(title, author);
    if (fromShelf) return fromShelf.replace(/-L\.jpg$/i, "-M.jpg");
    var Art = global.HalalitHomeCoverArt;
    if (Art && typeof Art.urlFor === "function") {
      var u = Art.urlFor(title, author);
      if (u) return u.replace(/-L\.jpg$/i, "-M.jpg");
    }
    return "";
  }

  function coverUrl(doc, title, author) {
    var Thumb = global.HalalitCoverThumb;
    if (Thumb && typeof Thumb.coverUrlFromDoc === "function") {
      var fromDoc = Thumb.coverUrlFromDoc(doc) || "";
      if (fromDoc) return fromDoc;
    }
    if (doc && doc.cover_i) {
      return "https://covers.openlibrary.org/b/id/" + doc.cover_i + "-M.jpg";
    }
    return bakedCoverUrl(title, author);
  }

  function isbnFromDoc(doc) {
    if (!doc || !doc.isbn || !doc.isbn.length) return "";
    return String(doc.isbn[0]);
  }

  function fetchWorkDescription(doc) {
    var key = doc && doc.key;
    if (!key || String(key).indexOf("/works/") !== 0) return Promise.resolve("");
    return global
      .fetch("https://openlibrary.org" + key + ".json")
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (work) {
        if (!work) return "";
        var d = work.description;
        if (typeof d === "string") return d;
        if (d && typeof d.value === "string") return d.value;
        return "";
      })
      .catch(function () {
        return "";
      });
  }

  function renderPage(mount, title, author, doc, hint, report, vetSource, aiPending) {
    var Page = global.HalalitBookPage;
    var esc = Page && Page.escapeHtml ? Page.escapeHtml : function (s) {
      return String(s);
    };
    var VS = global.HalalitBookcheckVetSource;
    var banner =
      VS && typeof VS.bannerHtml === "function"
        ? VS.bannerHtml(vetSource, { experienced: false, fanserviceNotChecked: false })
        : "";
    if (aiPending) {
      banner +=
        '<p class="bookcheck-vet-banner bookcheck-vet-banner--ai muted"><strong>AI vetting in progress…</strong> Catalog info is shown; theme notes will update when the scan finishes.</p>';
    }
    var ttl = doc ? normalizeOlTitle(doc) : title;
    var auth = doc ? authorLine(doc) : author;
    var VSdisp = global.HalalitBookcheckVetSource;
    if (VSdisp && typeof VSdisp.canonicalBarcodeBook === "function") {
      var canon = VSdisp.canonicalBarcodeBook(title || ttl, author || auth);
      if (canon && canon.title) ttl = canon.title;
      if (canon && canon.author) auth = canon.author || auth;
    }
    if (!auth && author) auth = author;
    var isbn = isbnFromDoc(doc);
    var url = coverUrl(doc, title, author);
    var coverInner = url
      ? '<img src="' + esc(url) + '" alt="" />'
      : '<span aria-hidden="true">📖</span>';
    var Aff = global.HalalitAmazonAffiliate;
    var buy =
      Aff && typeof Aff.blockHtml === "function" ? Aff.blockHtml(ttl, auth) : "";
    var notes =
      Page && typeof Page.flatNotesHtml === "function"
        ? Page.flatNotesHtml(report || { hintDetail: hint && hint.detail })
        : "";
    mount.innerHTML =
      '<nav class="top" style="font-family:system-ui,sans-serif;font-size:0.85rem;margin-bottom:1rem"><a href="./index.html">HalaLit</a> · <a href="./index.html#bookcheck">Bookcheck</a></nav>' +
      banner +
      '<header class="halalit-book-page__header">' +
      '<div class="halalit-book-page__cover">' +
      coverInner +
      "</div>" +
      "<div>" +
      "<h1>" +
      esc(ttl) +
      "</h1>" +
      '<p class="halalit-book-page__author">' +
      (auth ? esc(auth) : "Author unknown") +
      "</p>" +
      (isbn ? '<p class="halalit-book-page__isbn">ISBN ' + esc(isbn) + "</p>" : "") +
      buy +
      "</div></header>" +
      '<section id="bookDetailSummary"></section>' +
      '<h2 class="halalit-book-page__notes-title">Notes</h2>' +
      '<div id="bookDetailNotes">' +
      notes +
      "</div>";
    return el("bookDetailSummary");
  }

  function boot() {
    var mount = el("bookDetailMount");
    if (!mount) return;
    var q = global.HalalitBookPage && global.HalalitBookPage.parseQuery
      ? global.HalalitBookPage.parseQuery()
      : { title: "", author: "" };
    if (!q.title) {
      mount.innerHTML = '<p class="muted">No book specified. <a href="./index.html#bookcheck">Look up a book</a>.</p>';
      return;
    }
    var title = q.title;
    var author = q.author;
    var earlyCover = bakedCoverUrl(title, author);
    mount.innerHTML = earlyCover
      ? '<div class="halalit-book-page__header halalit-book-page__header--loading">' +
        '<div class="halalit-book-page__cover"><img src="' +
        (global.HalalitBookPage ? global.HalalitBookPage.escapeHtml(earlyCover) : earlyCover) +
        '" alt="" /></div>' +
        '<div><p class="halalit-book-page__status muted">Loading notes…</p></div></div>'
      : '<p class="halalit-book-page__status">Loading book…</p>';
    var VS = global.HalalitBookcheckVetSource;
    var hand =
      VS && typeof VS.resolveHandVetHint === "function" ? VS.resolveHandVetHint(title, author) : null;
    var Policy = global.HalalitFamilyShelfPolicy;
    if (Policy && typeof Policy.hardExclusionDetailForTitle === "function") {
      var early = Policy.hardExclusionDetailForTitle(title, author);
      if (early) {
        hand = { tier: "flag_review", detail: early, signals: [] };
      }
    }
    var params = new URLSearchParams();
    params.set("limit", "8");
    params.set("fields", "key,title,author_name,subject,first_publish_year,publish_year,cover_i,isbn");
    params.set("title", title);
    if (author) params.set("author", author);
    var searchUrl = "https://openlibrary.org/search.json?" + params.toString();
    var AI = global.HalalitBookcheckAi;
    var graphic =
      VS && typeof VS.titleLooksGraphic === "function" && VS.titleLooksGraphic(title, author, null);
    var aiPromise =
      hand && (hand.tier === "verified_clean" || hand.tier === "flag_review")
        ? Promise.resolve(null)
        : AI && typeof AI.fetchThemeScan === "function"
          ? AI.fetchThemeScan(title, author, graphic, {})
          : Promise.resolve(null);

    function finishFromCatalog(data) {
      var docs = (data && data.docs) || [];
      var Pins = global.HalalitCatalogPins;
      if (Pins && typeof Pins.filterCatalogDocs === "function") {
        var pinPack = Pins.filterCatalogDocs(docs, title, author);
        docs = pinPack.docs || docs;
      }
      var Thumb = global.HalalitCoverThumb;
      var doc =
        Thumb && typeof Thumb.pickDocWithCover === "function"
          ? Thumb.pickDocWithCover(docs, title, author, { preferRecentCover: true })
          : null;
      if (!doc) doc = pickBestDoc(docs, title, author);
      var BC = global.HalalitBookcheck;
      if (
        hand &&
        doc &&
        BC &&
        typeof BC.queryMatchesCatalogDoc === "function" &&
        !BC.queryMatchesCatalogDoc(title, author, normalizeOlTitle(doc), authorLine(doc))
      ) {
        doc = null;
      }
      var packP = fetchWorkDescription(doc).then(function (desc) {
        return { combined: desc, description: desc };
      });
      var hint = hand || { tier: "unclear", detail: "", signals: [] };
      if (!hand && doc && Policy && typeof Policy.inferCatalogFamilyHint === "function") {
        hint = Policy.inferCatalogFamilyHint(doc);
      }
      return packP.then(function (pack) {
        function paint(aiResult, pending) {
          var merged = mergeAiHint(hint, aiResult, doc, pack, title, author);
          var Report = global.HalalitBookcheckReport;
          var report =
            Report && typeof Report.build === "function"
              ? Report.build({
                  title: title,
                  author: author,
                  doc: doc,
                  hint: merged,
                  supplementText: pack.combined,
                  descriptionOnly: pack.description,
                  hadWikipedia: false,
                  aiScanOk: !!(aiResult && aiResult.ok),
                  aiThemes:
                    AI && aiResult && aiResult.ok && typeof AI.presentThemeBriefs === "function"
                      ? AI.presentThemeBriefs(aiResult)
                      : [],
                })
              : null;
          var vetTitle = doc ? normalizeOlTitle(doc) : title;
          var vetAuthor = doc ? authorLine(doc) : author;
          if (hand && (!doc || !vetTitle)) {
            vetTitle = title;
            vetAuthor = author;
          }
          if (
            hand &&
            doc &&
            BC &&
            typeof BC.queryMatchesCatalogDoc === "function" &&
            BC.queryMatchesCatalogDoc(title, author, vetTitle, vetAuthor)
          ) {
            vetTitle = title;
            vetAuthor = author;
          }
          var vet = vetSourceFor(vetTitle, vetAuthor, merged, aiResult && aiResult.ok);
          var summaryEl = renderPage(mount, title, author, doc, merged, report, vet, !!pending);
          if (summaryEl && pack.description) {
            summaryEl.innerHTML =
              '<p class="halalit-book-page__summary">' +
              (global.HalalitBookPage ? global.HalalitBookPage.escapeHtml(pack.description) : pack.description) +
              "</p>";
          }
          if (pending) return;
          var notesHost = el("bookDetailNotes");
          if (notesHost && global.HalalitBookPage) {
            notesHost.innerHTML = global.HalalitBookPage.flatNotesHtml(report);
          }
        }
        if (!aiPromise) {
          paint(null, false);
          return;
        }
        paint(null, true);
        aiPromise.then(function (aiResult) {
          paint(aiResult, false);
        });
      });
    }

    function canRenderWithoutCatalog() {
      return !!(hand || bakedCoverUrl(title, author));
    }

    global
      .fetch(searchUrl)
      .then(function (r) {
        if (!r.ok) throw new Error("catalog");
        return r.json();
      })
      .then(finishFromCatalog)
      .catch(function () {
        if (!canRenderWithoutCatalog()) {
          mount.innerHTML =
            '<p class="muted">Could not load this book. <a href="./index.html#bookcheck">Try Bookcheck</a>.</p>';
          return;
        }
        finishFromCatalog({ docs: [] }).catch(function () {
          mount.innerHTML =
            '<p class="muted">Could not load this book. <a href="./index.html#bookcheck">Try Bookcheck</a>.</p>';
        });
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(typeof window !== "undefined" ? window : this);