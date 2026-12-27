/**
 * Halalit — Open Library cover thumbnails (Bookcheck, Book Quest).
 */
(function (global) {
  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/"/g, "&quot;");
  }

  function coverUrlFromDoc(doc, size) {
    if (!doc) return null;
    var suffix = size === "L" ? "-L.jpg" : "-M.jpg";
    if (doc.cover_i != null && doc.cover_i === doc.cover_i) {
      return "https://covers.openlibrary.org/b/id/" + String(doc.cover_i) + suffix;
    }
    var isbns = doc.isbn;
    if (!isbns || !isbns.length) return null;
    for (var i = 0; i < isbns.length; i++) {
      var isbn = String(isbns[i]).replace(/[^0-9Xx]/g, "");
      if (isbn.length === 10 || isbn.length === 13) {
        return "https://covers.openlibrary.org/b/isbn/" + isbn + suffix;
      }
    }
    return null;
  }

  function thumbHtml(url, alt) {
    if (!url) return "";
    var label = String(alt || "Book cover").trim() || "Book cover";
    return (
      '<figure class="halalit-cover-thumb">' +
      '<img class="halalit-cover-thumb__img" src="' +
      escapeHtml(url) +
      '" alt="' +
      escapeHtml(label) +
      '" width="120" height="180" loading="lazy" decoding="async" referrerpolicy="no-referrer" />' +
      '<figcaption class="halalit-cover-thumb__cap muted">Cover from Open Library</figcaption>' +
      "</figure>"
    );
  }

  var coverDocCache = Object.create(null);
  var coverDocInflight = Object.create(null);

  function coverCacheKey(title, author) {
    return normKey(title) + "|" + normKey(author);
  }

  function titleCoverFallbackUrl(title, size) {
    var suffix = size === "L" ? "-L.jpg" : "-M.jpg";
    var t = String(title || "").trim();
    if (!t) return "";
    return "https://covers.openlibrary.org/b/title/" + encodeURIComponent(t) + suffix;
  }

  function buildSearchUrl(title, author) {
    var params = new URLSearchParams();
    params.set("limit", "20");
    params.set("fields", "key,title,author_name,cover_i,isbn,first_publish_year,publish_year,edition_count");
    var t = String(title || "").trim();
    var a = String(author || "").trim();
    if (t) params.set("title", t);
    if (a) params.set("author", a);
    if (!t && !a) return null;
    return "https://openlibrary.org/search.json?" + params.toString();
  }

  function buildFallbackUrl(title, author) {
    var params = new URLSearchParams();
    params.set("limit", "20");
    params.set("fields", "key,title,author_name,cover_i,isbn,first_publish_year,publish_year,edition_count");
    var q = [String(title || "").trim(), String(author || "").trim()].filter(Boolean).join(" ").trim();
    if (!q) return null;
    params.set("q", q);
    return "https://openlibrary.org/search.json?" + params.toString();
  }

  function normKey(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function normalizeTitle(doc) {
    var t = doc && doc.title;
    if (Array.isArray(t)) return String(t[0] || "").trim();
    return String(t || "").trim();
  }

  function resolveLookupAuthor(title, author) {
    var a = String(author || "").trim();
    if (a) return a;
    var VS = global.HalalitBookcheckVetSource;
    if (VS && typeof VS.resolveImplicitAuthor === "function") {
      var imp = VS.resolveImplicitAuthor(title, "");
      if (imp) return imp;
    }
    var Data = global.HalalitSuggestsData;
    if (Data && typeof Data.uniqueAuthorForHandVettedTitle === "function") {
      return Data.uniqueAuthorForHandVettedTitle(title) || "";
    }
    return "";
  }

  function docAuthorMatches(author, doc) {
    if (!author) return true;
    var VS = global.HalalitBookcheckVetSource;
    var names = doc && doc.author_name ? doc.author_name : [];
  if (!names.length) return false;
    for (var i = 0; i < names.length; i++) {
      if (VS && typeof VS.authorsCompatible === "function") {
        if (VS.authorsCompatible(author, names[i])) return true;
      } else if (normKey(names[i]).indexOf(normKey(author)) !== -1 || normKey(author).indexOf(normKey(names[i])) !== -1) {
        return true;
      }
    }
    return false;
  }

  function titleMatchScore(d, title, author) {
    var qn = normKey(title);
    var tn = normKey(normalizeTitle(d));
    var score = 0;
    if (qn && tn === qn) score = 100;
    else if (qn && (tn.indexOf(qn) !== -1 || qn.indexOf(tn) !== -1)) score = 72;
    if (author) {
      if (docAuthorMatches(author, d)) score += 35;
      else score -= 80;
    }
    return score;
  }

  function editionYearForCover(doc) {
    var Pins = global.HalalitCatalogPins;
    if (Pins && typeof Pins.newestCatalogYear === "function") {
      return Pins.newestCatalogYear(doc);
    }
    var y = doc && doc.first_publish_year;
    if (typeof y === "number" && y > 0 && y < 3000) return y;
    return 0;
  }

  function pickDocWithCover(docs, title, author, pickOpts) {
    pickOpts = pickOpts || {};
    var preferRecent = pickOpts.preferRecentCover !== false;
    var lookupAuthor = resolveLookupAuthor(title, author);
    var list = docs && docs.length ? docs.slice() : [];
    if (!list.length) return null;
    var Pins = global.HalalitCatalogPins;
    if (Pins && typeof Pins.filterCatalogDocs === "function") {
      var pack = Pins.filterCatalogDocs(list, title, lookupAuthor || author);
      if (pack.docs && pack.docs.length) {
        if (pack.pinned && pack.docs[0] && coverUrlFromDoc(pack.docs[0])) {
          return pack.docs[0];
        }
        if (preferRecent) {
          var pinnedRecent = null;
          var pinnedYear = -1;
          for (var pr = 0; pr < pack.docs.length; pr++) {
            var pd = pack.docs[pr];
            if (!coverUrlFromDoc(pd)) continue;
            var py = editionYearForCover(pd);
            if (py >= pinnedYear) {
              pinnedYear = py;
              pinnedRecent = pd;
            }
          }
          if (pinnedRecent) return pinnedRecent;
        }
        for (var pi = 0; pi < pack.docs.length; pi++) {
          if (coverUrlFromDoc(pack.docs[pi])) return pack.docs[pi];
        }
      }
    }
    var best = null;
    var bestScore = -1;
    var bestYear = -1;
    var strongMatches = [];
    for (var i = 0; i < list.length; i++) {
      var d = list[i];
      if (!coverUrlFromDoc(d)) continue;
      if (lookupAuthor && !docAuthorMatches(lookupAuthor, d)) continue;
      var score = titleMatchScore(d, title, lookupAuthor);
      if (score > bestScore) {
        bestScore = score;
        best = d;
        bestYear = editionYearForCover(d);
      } else if (score === bestScore && score > 0 && editionYearForCover(d) > bestYear) {
        best = d;
        bestYear = editionYearForCover(d);
      }
      if (preferRecent && score >= 72) strongMatches.push(d);
    }
    if (preferRecent && strongMatches.length) {
      var recent = strongMatches[0];
      var recentYear = editionYearForCover(recent);
      for (var ri = 1; ri < strongMatches.length; ri++) {
        var ry = editionYearForCover(strongMatches[ri]);
        if (ry > recentYear) {
          recentYear = ry;
          recent = strongMatches[ri];
        }
      }
      return recent;
    }
    if (best && bestScore >= (lookupAuthor ? 50 : 0)) return best;
    return null;
  }

  /**
   * Hand-vetted display (occasion-week grid, etc.) — not blocked by Book Quest magic/substance toggles.
   */
  function shouldShowCoverThumbForHandVetted(title, author) {
    var Policy = global.HalalitFamilyShelfPolicy;
    if (!Policy) return false;
    if (typeof Policy.hardExclusionDetailForTitle === "function" && Policy.hardExclusionDetailForTitle(title, author)) {
      return false;
    }
    if (typeof Policy.noRecommendKnownFanservice === "function" && Policy.noRecommendKnownFanservice(title, author)) {
      return false;
    }
    if (typeof Policy.isHandVerifiedClean === "function" && Policy.isHandVerifiedClean(title, author)) {
      return true;
    }
    var Cur = global.HalalitCuratedShelfWarnings;
    if (Cur && typeof Cur.verifiedCleanMatch === "function" && Cur.verifiedCleanMatch(title, author)) {
      return true;
    }
    return false;
  }

  var BLOCKED_COVER_TIERS = {
    flag_review: true,
    preview_caution: true,
    fanservice_caution: true,
    teen_caution: true,
    user_discretion: true,
    ai_likely_reject: true,
  };

  /** Hand-list tiers a reader may look up. Show the cover so they can tell which book it is. */
  var LOOKUP_COVER_TIERS = {
    flag_review: true,
    preview_caution: true,
    fanservice_caution: true,
    teen_caution: true,
    user_discretion: true,
  };

  /**
   * Hide the image only when the hand note says this book's own cover is immodest.
   * A later volume ("Book 4: immodest cover") does not hide the earlier books.
   * "Preview covers" (bare knees, short tutus) still shows the image.
   */
  function lineHidesCoverImage(line) {
    var s = String(line || "");
    if (/cover to cover/i.test(s)) return false;
    if (/preview covers/i.test(s) && !/immodest/i.test(s)) return false;
    if (/immodesty fanservice on cover|fanservice on cover art/i.test(s)) return true;
    if (/immodest cover imagery/i.test(s)) return true;
    if (/immodest cover/i.test(s) && !/\bbook\s+\d+\b/i.test(s)) return true;
    if (/cover focuses on/i.test(s) && /clothes/i.test(s)) return true;
    return false;
  }

  function detailHidesCoverImage(detail) {
    var parts = String(detail || "").split(/\n+/);
    for (var i = 0; i < parts.length; i++) {
      if (lineHidesCoverImage(parts[i])) return true;
    }
    return false;
  }

  function handVetForCover(title, author) {
    var VS = global.HalalitBookcheckVetSource;
    if (!VS || typeof VS.resolveHandVetHint !== "function") return null;
    return VS.resolveHandVetHint(title, author);
  }

  /**
   * Bookcheck lookup may show a cover for a discretion or hard-reject title
   * unless that cover itself is immodest. Book Wander still uses
   * shouldShowCoverThumbForHandVetted, which stays on hand-checked clean books.
   * @param {string} title
   * @param {string} author
   * @param {string|null} [catalogHintTier]
   * @param {object|null} [shelfOpts] — same opts as isEligibleForFamilyShelf (Book Quest prefs, etc.)
   */
  function shouldShowCoverThumb(title, author, catalogHintTier, shelfOpts) {
    var hand = handVetForCover(title, author);
    if (hand && detailHidesCoverImage(hand.detail)) return false;
    var handTier = hand && hand.tier;
    if (LOOKUP_COVER_TIERS[handTier]) return true;
    if (!hand && LOOKUP_COVER_TIERS[catalogHintTier]) return true;

    var Policy = global.HalalitFamilyShelfPolicy;
    if (!Policy || typeof Policy.isEligibleForFamilyShelf !== "function") return false;
    if (typeof Policy.hardExclusionDetailForTitle === "function" && Policy.hardExclusionDetailForTitle(title, author)) {
      return false;
    }
    var tier = catalogHintTier || "";
    if (BLOCKED_COVER_TIERS[tier]) return false;
    if (hand && BLOCKED_COVER_TIERS[hand.tier]) return false;
    if (typeof Policy.noRecommendKnownFanservice === "function" && Policy.noRecommendKnownFanservice(title, author)) {
      return false;
    }
    return Policy.isEligibleForFamilyShelf(title, author, tier || null, shelfOpts || null);
  }

  function fetchCoverDocFromNetwork(title, author, fetchOpts) {
    if (!global.fetch) return Promise.resolve(null);
    var url = buildSearchUrl(title, author);
    if (!url) return Promise.resolve(null);
    return global
      .fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error("cover search failed");
        return res.json();
      })
      .then(function (data) {
        var docs = (data && data.docs) || [];
        var picked = pickDocWithCover(docs, title, author, fetchOpts);
        if (picked) return picked;
        var fallback = buildFallbackUrl(title, author);
        if (!fallback) return null;
        return global
          .fetch(fallback)
          .then(function (res2) {
            if (!res2.ok) return null;
            return res2.json();
          })
          .then(function (data2) {
            return pickDocWithCover((data2 && data2.docs) || [], title, author, fetchOpts);
          });
      })
      .catch(function () {
        return null;
      });
  }

  function fetchCoverDoc(title, author, fetchOpts) {
    fetchOpts = fetchOpts || {};
    if (fetchOpts.preferRecentCover !== false) fetchOpts.preferRecentCover = true;
    if (
      fetchOpts.requireEligible !== false &&
      !shouldShowCoverThumb(title, author, fetchOpts.catalogHintTier || null, fetchOpts.shelfOpts || null)
    ) {
      return Promise.resolve(null);
    }
    var key = coverCacheKey(title, author);
    if (Object.prototype.hasOwnProperty.call(coverDocCache, key)) {
      return Promise.resolve(coverDocCache[key]);
    }
    if (coverDocInflight[key]) return coverDocInflight[key];
    var p = fetchCoverDocFromNetwork(title, author, fetchOpts).then(
      function (doc) {
        coverDocCache[key] = doc;
        delete coverDocInflight[key];
        return doc;
      },
      function () {
        coverDocCache[key] = null;
        delete coverDocInflight[key];
        return null;
      }
    );
    coverDocInflight[key] = p;
    return p;
  }

  global.HalalitCoverThumb = {
    coverUrlFromDoc: coverUrlFromDoc,
    titleCoverFallbackUrl: titleCoverFallbackUrl,
    thumbHtml: thumbHtml,
    shouldShowCoverThumb: shouldShowCoverThumb,
    shouldShowCoverThumbForHandVetted: shouldShowCoverThumbForHandVetted,
    fetchCoverDoc: fetchCoverDoc,
    pickDocWithCover: pickDocWithCover,
  };
})(typeof window !== "undefined" ? window : globalThis);
