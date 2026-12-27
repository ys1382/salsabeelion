/**
 * Halalit — canonical catalog pins for famous titles (Bookcheck, library enrich, Book Quest).
 * When the reader types the core title only, narrow Open Library hits to the main novel/book.
 * If they type a longer title (e.g. "… coloring book"), do not narrow — they asked for that edition.
 */
(function (global) {
  function normKey(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function normalizeOlTitle(doc) {
    var t = doc && doc.title;
    if (Array.isArray(t)) return String(t[0] || "").trim();
    return String(t || "").trim();
  }

  function authorLine(doc) {
    var names = doc && doc.author_name;
    return names && names.length ? names.join(", ") : "";
  }

  /** Reader spelled out a non-main edition in the search box — show full catalog list. */
  var VARIANT_IN_QUERY_RE =
    /\bcoloring\b|\bcolouring\b|\bactivity\s+book\b|\bworkbook\b|\bstudy\s+guide\b|\bsparknotes\b|\bcliffsnotes\b|\baudiobook\b|\bfilm\s+comic\b|\bpicture\s+book\b|\bgraphic\s+novel\b|\bcomic\s+adaptation\b|\bart\s+of\b|\bsketchbook\b|\bart\s+book\b|\bhow\s+to\s+draw\b|\bmanga\b|\bgraphic\s+novel\s+adaptation\b/i;

  /** Catalog row is a tie-in / art book / comic — not the main novel for a pin. */
  var NON_MAIN_DOC_TITLE_RE =
    /\bcoloring\b|\bcolouring\b|\bactivity\s+book\b|\bworkbook\b|\bstudy\s+guide\b|\baudiobook\b|\bfilm\s+comic\b|\bfilm\s+comics\b|\bpicture\s+book\b|\bgraphic\s+novel\b|\bcomic\s+adaptation\b|\bthe\s+art\s+of\b|\bsketchbook\b|\bart\s+book\b|\bvolume\s+\d+\b|\bvol\.?\s*\d+\b|\bpaperback,\s*reprint\b|\bby\s+hayao\s+miyazaki\b|\bmagazine\b|\bjournal\b|\bcompanion\b|\bcritical\s+essay\b|\banalysis\s+of\b|\bmuggle\b|\bcollector'?s\b|\bbehind\s+the\s+scenes\b/i;

  /**
   * @typedef {object} CatalogPin
   * @property {string} id
   * @property {string} queryExactNorm — normalized query must equal this (core title only)
   * @property {string} [docTitleExactNorm] — catalog row title must equal this
   * @property {string} authorNeedle — substring required in author line (normalized)
   * @property {boolean} [requireAuthorNeedle] — pin only when query author matches authorNeedle
   * @property {RegExp} [authorExcludeRe]
   * @property {RegExp} [rejectDocTitleRe] — never pick these catalog rows for this pin
   * @property {string[]} [altDocTitleNorms] — other normalized titles (e.g. foreign edition names)
   * @property {string[]} [preferWorkKeys] — Open Library /works/… keys, best first
   * @property {number} [preferCoverI] — Open Library cover id when a newer reprint is not in the search batch
   * @property {string[]} [preferIsbns] — ISBNs for a recent reprint; tried before cover_i when set
   */

  /** @type {CatalogPin[]} */
  var PINS = [
    {
      id: "heidi",
      queryExactNorm: "heidi",
      docTitleExactNorm: "heidi",
      authorNeedle: "spyri",
      authorExcludeRe: /abridged|retold|adaptation|picture book|coloring/i,
    },
    {
      id: "fablehaven",
      queryExactNorm: "fablehaven",
      docTitleExactNorm: "fablehaven",
      authorNeedle: "mull",
      authorExcludeRe: /cookbook|imagination|caretaker/i,
    },
    {
      id: "kiki-delivery-service",
      queryExactNorm: "kiki s delivery service",
      docTitleExactNorm: "kiki s delivery service",
      authorNeedle: "kadono",
      authorExcludeRe: /miyazaki|oniki|animejyu|studio ghibli|je park|sumino/i,
      preferWorkKeys: ["/works/OL26649W", "/works/OL20760219W", "/works/OL39182246W"],
    },
    {
      id: "inkheart",
      queryExactNorm: "inkheart",
      docTitleExactNorm: "inkheart",
      authorNeedle: "funke",
      requireAuthorNeedle: true,
      authorExcludeRe: /sander|mason|herman|adaptation|film/i,
      rejectDocTitleRe: /\bankheart\s+4\b/i,
      altDocTitleNorms: ["tintenherz"],
      preferWorkKeys: ["/works/OL941669W"],
    },
    {
      id: "ramona-quimby",
      queryExactNorm: "ramona quimby",
      docTitleExactNorm: "ramona quimby age 8",
      authorNeedle: "cleary",
      authorExcludeRe: /adaptation|picture book|coloring/i,
      rejectDocTitleRe:
        /\bcomplete\b|\bcollection\b|\bnovels\s*\(|\bseries\b|\bdiary\b|\bart\s+of\b|\bmeet\b|\bnovel[\s-]?ties\b|\bstudy\s+guide\b|\bbook\s+guide\b|\bbeverly\s+cleary's\b/i,
      preferWorkKeys: ["/works/OL43423017W", "/works/OL151947W"],
      preferIsbns: ["9780062453273", "0062453270"],
      preferCoverI: 10789433,
    },
    {
      id: "ramona-and-her-father",
      queryExactNorm: "ramona and her father",
      docTitleExactNorm: "ramona and her father",
      authorNeedle: "cleary",
      authorExcludeRe: /adaptation|picture book|coloring/i,
      rejectDocTitleRe: /\bcomplete\b|\bcollection\b|\bnovels\s*\(|\bseries\b|\bbeezus\b/i,
      preferWorkKeys: ["/works/OL151989W"],
      preferCoverI: 10582568,
    },
    {
      id: "beezus-and-ramona",
      queryExactNorm: "beezus and ramona",
      docTitleExactNorm: "beezus and ramona",
      authorNeedle: "cleary",
      authorExcludeRe: /adaptation|picture book|coloring/i,
      rejectDocTitleRe:
        /\bcomplete\b|\bcollection\b|\bnovels\s*\(|\bbest\s+of\b|\bnovel[\s-]?ties\b|\bstudy\s+guide\b/i,
      preferWorkKeys: ["/works/OL151996W"],
      preferIsbns: ["9780062804235", "0062804235", "9780545357777", "0545357772"],
      preferCoverI: 15087592,
    },
    {
      id: "tripods",
      queryExactNorm: "tripods",
      docTitleExactNorm: "the white mountains",
      authorNeedle: "christopher",
      altDocTitleNorms: ["white mountains"],
      rejectDocTitleRe: /\bcomplete\b|\bcollection\b|\bboxed\b|\bset\b|\bcompanion\b/i,
    },
    {
      id: "tripods-the",
      queryExactNorm: "the tripods",
      docTitleExactNorm: "the white mountains",
      authorNeedle: "christopher",
      altDocTitleNorms: ["white mountains"],
      rejectDocTitleRe: /\bcomplete\b|\bcollection\b|\bboxed\b|\bset\b/i,
    },
    {
      id: "white-mountains",
      queryExactNorm: "the white mountains",
      docTitleExactNorm: "the white mountains",
      authorNeedle: "christopher",
      altDocTitleNorms: ["white mountains"],
    },
    {
      id: "harry-potter-sorcerers-stone",
      queryExactNorm: "harry potter and the sorcerer s stone",
      docTitleExactNorm: "harry potter and the sorcerer s stone",
      authorNeedle: "rowling",
      authorExcludeRe: /adaptation|study|coloring|magazine|muggle|companion/i,
      rejectDocTitleRe: /magazine|muggle|companion|critical|analysis|guide|essay|collector/i,
      altDocTitleNorms: ["harry potter and the philosopher s stone"],
      preferIsbns: ["9780590353427", "059035342X", "9781338596702"],
      preferCoverI: 8739161,
    },
    {
      id: "jinx",
      queryExactNorm: "jinx",
      docTitleExactNorm: "jinx",
      authorNeedle: "blackwood",
      authorExcludeRe: /cabot|meg\s*cabot/i,
      rejectDocTitleRe: /\bgraphic\b|\bcomic\b/i,
      preferIsbns: ["9780062129901", "0062129900"],
      preferCoverI: 8027146,
    },
    {
      id: "this-totally-bites",
      queryExactNorm: "this totally bites",
      docTitleExactNorm: "this totally bites",
      authorNeedle: "ames",
      authorExcludeRe: /friedman/i,
      altDocTitleNorms: ["this totally bites poison apple 2"],
      preferCoverI: 10545226,
    },
    {
      id: "dragons-in-a-bag-zetta",
      queryExactNorm: "dragons in a bag",
      docTitleExactNorm: "dragons in a bag",
      authorNeedle: "elliott",
      authorExcludeRe: /collection set|5 books|boxed|super summary/i,
      rejectDocTitleRe: /\bcollection\b|\bset\b|\b\d+\s*books\b/i,
      preferCoverI: 8539817,
    },
    {
      id: "the-dragon-thief-zetta",
      queryExactNorm: "the dragon thief",
      docTitleExactNorm: "the dragon thief",
      authorNeedle: "elliott",
      altDocTitleNorms: ["dragon thief"],
      authorExcludeRe: /collection set|5 books|boxed/i,
      rejectDocTitleRe: /\bcollection\b|\bset\b|\b\d+\s*books\b/i,
      preferCoverI: 15507617,
    },
    {
      id: "the-enchanted-bridge-zetta",
      queryExactNorm: "the enchanted bridge",
      docTitleExactNorm: "enchanted bridge",
      authorNeedle: "elliott",
      altDocTitleNorms: ["enchanted bridge", "the enchanted bridge"],
      authorExcludeRe: /collection set|5 books|boxed/i,
      rejectDocTitleRe: /\bcollection\b|\bset\b|\b\d+\s*books\b/i,
      preferCoverI: 13106067,
    },
    {
      id: "the-war-of-the-witches-zetta",
      queryExactNorm: "the war of the witches",
      docTitleExactNorm: "war of the witches",
      authorNeedle: "elliott",
      altDocTitleNorms: ["war of the witches", "the war of the witches"],
      authorExcludeRe: /collection set|5 books|boxed|dicks|terrance|khalid|carranza|maite|super summary/i,
      rejectDocTitleRe: /\bcollection\b|\bset\b|\bwitch queen\b|\bmoon beam\b|\b\d+\s*books\b/i,
      preferCoverI: 14538905,
    },
    {
      id: "pax-pennypacker",
      queryExactNorm: "pax",
      docTitleExactNorm: "pax",
      authorNeedle: "pennypacker",
      requireAuthorNeedle: true,
      authorExcludeRe: /welters|sacrament|penance|o\.s\.b/i,
      rejectDocTitleRe: /sacrament|penance|confession|o\.s\.b/i,
      preferCoverI: 7442551,
      preferIsbns: ["9780062377012"],
    },
  /* AUTO-PINS-START — regenerate: node halalit/scripts/build-home-cover-art.mjs */
    {
      id: "auto-ameena-s-ramadan-diary",
      queryExactNorm: "ameena s ramadan diary",
      docTitleExactNorm: "ameena s ramadan diary",
      authorNeedle: "kabil",
      preferCoverI: 10874682,
    },
    {
      id: "auto-spirit-animals",
      queryExactNorm: "spirit animals",
      docTitleExactNorm: "wild born",
      authorNeedle: "scholastic",
      preferCoverI: 9395674,
    },
    {
      id: "auto-castle-glower",
      queryExactNorm: "castle glower",
      docTitleExactNorm: "tuesdays at the castle",
      authorNeedle: "george",
      preferCoverI: 8612355,
    },
    {
      id: "auto-snow-and-rose",
      queryExactNorm: "snow and rose",
      docTitleExactNorm: "snow rose",
      authorNeedle: "martin",
      preferCoverI: 10220115,
    },
    {
      id: "auto-the-last-bear",
      queryExactNorm: "the last bear",
      docTitleExactNorm: "last bear",
      authorNeedle: "gold",
      preferCoverI: 13143857,
    },/* AUTO-PINS-END */
  ];

  function queryWantsNonMainEdition(queryTitle) {
    return VARIANT_IN_QUERY_RE.test(String(queryTitle || ""));
  }

  var OTHER_TRIPODS_VOL_RE =
    /\b(city of gold and lead|pool of fire|when the tripods came|tripods?\s*#?\s*[23])\b/i;

  function queryMentionsWhiteMountains(queryTitle) {
    return /\bwhite\s+mountains?\b/i.test(String(queryTitle || ""));
  }

  function queryMentionsTripodsOnly(queryTitle) {
    var q = normKey(queryTitle);
    return /\btripods?\b/.test(q) && !/\bwhite\s+mountains?\b/.test(q);
  }

  function titleOverlapScore(queryTitle, catalogTitle) {
    var q = normKey(queryTitle);
    var c = normKey(catalogTitle);
    if (!q || !c) return 0;
    if (c === q) return 100;
    if (c.indexOf(q) !== -1 || q.indexOf(c) !== -1) return 88;
    var qt = q.split(" ").filter(Boolean);
    var cs = {};
    c.split(" ").forEach(function (w) {
      cs[w] = true;
    });
    var inter = 0;
    for (var i = 0; i < qt.length; i++) if (cs[qt[i]]) inter++;
    if (!qt.length) return 0;
    return (inter / qt.length) * 72;
  }

  /** Keep pin follow-ups like a short Google list for this title—not whole series sprawl. */
  function docRelevantToQuery(queryTitle, queryAuthor, doc) {
    var ttl = normalizeOlTitle(doc);
    if (!ttl) return false;
    var ts = titleOverlapScore(queryTitle, ttl);
    if (queryMentionsWhiteMountains(queryTitle)) {
      if (OTHER_TRIPODS_VOL_RE.test(ttl)) return false;
      if (/\btripods?\b/i.test(ttl) && !/\bwhite\s+mountains?\b/i.test(ttl)) return false;
      if (/\bwhite\s+mountains?\b/i.test(ttl)) return true;
      return ts >= 58;
    }
    if (queryMentionsTripodsOnly(queryTitle)) {
      if (/\btripods?\b/i.test(ttl) || /\bwhite\s+mountains?\b/i.test(ttl)) return ts >= 40;
      return false;
    }
    return ts >= 52;
  }

  function findPinForQuery(queryTitle, queryAuthor) {
    if (queryWantsNonMainEdition(queryTitle)) return null;
    var qn = normKey(queryTitle);
    if (!qn) return null;
    var qa = normKey(queryAuthor);
    for (var i = 0; i < PINS.length; i++) {
      if (PINS[i].queryExactNorm !== qn) continue;
      var pin = PINS[i];
      if (pin.requireAuthorNeedle) {
        if (!qa || qa.indexOf(normKey(pin.authorNeedle)) === -1) return null;
      }
      return pin;
    }
    return null;
  }

  function authorMatchesPin(doc, pin) {
    if (!pin.authorNeedle) return true;
    var auth = normKey(authorLine(doc));
    if (!auth || auth.indexOf(normKey(pin.authorNeedle)) === -1) return false;
    if (pin.authorExcludeRe && pin.authorExcludeRe.test(auth)) return false;
    return true;
  }

  function docRejectedByPin(doc, pin) {
    var rawTitle = normalizeOlTitle(doc);
    if (pin.rejectDocTitleRe && pin.rejectDocTitleRe.test(rawTitle)) return true;
    if (NON_MAIN_DOC_TITLE_RE.test(normKey(rawTitle))) return true;
    return false;
  }

  function docMatchesPin(doc, pin) {
    if (docRejectedByPin(doc, pin)) return false;
    var key = String(doc.key || "");
    if (pin.preferWorkKeys && pin.preferWorkKeys.indexOf(key) !== -1) {
      return authorMatchesPin(doc, pin);
    }
    var ttl = normKey(normalizeOlTitle(doc));
    var titleOk = pin.docTitleExactNorm ? ttl === pin.docTitleExactNorm : false;
    if (!titleOk && pin.altDocTitleNorms) {
      for (var a = 0; a < pin.altDocTitleNorms.length; a++) {
        if (ttl === pin.altDocTitleNorms[a]) {
          titleOk = true;
          break;
        }
      }
    }
    if (!titleOk) return false;
    return authorMatchesPin(doc, pin);
  }

  function collectPinMatches(list, pin) {
    var matches = [];
    var seen = {};
    function tryAdd(doc) {
      var k = String(doc.key || "");
      if (k && seen[k]) return;
      if (!docMatchesPin(doc, pin)) return;
      if (k) seen[k] = true;
      matches.push(doc);
    }
    if (pin.preferWorkKeys) {
      for (var p = 0; p < pin.preferWorkKeys.length; p++) {
        for (var i = 0; i < list.length; i++) {
          if (String(list[i].key || "") === pin.preferWorkKeys[p]) tryAdd(list[i]);
        }
      }
    }
    for (var j = 0; j < list.length; j++) tryAdd(list[j]);
    return matches;
  }

  function pickPreferredDoc(matches, pin) {
    if (!matches.length) return null;
    if (matches.length === 1) return matches[0];
    var prefer = pin.preferWorkKeys || [];
    for (var p = 0; p < prefer.length; p++) {
      for (var i = 0; i < matches.length; i++) {
        if (String(matches[i].key || "") === prefer[p]) return matches[i];
      }
    }
    var best = matches[0];
    var bestYear = publishYearForPick(matches[0]);
    for (var j = 1; j < matches.length; j++) {
      var y = publishYearForPick(matches[j]);
      if (y > bestYear) {
        bestYear = y;
        best = matches[j];
      }
    }
    return best;
  }

  /** Latest known print year from Open Library (not first-edition year). */
  function newestCatalogYear(doc) {
    var py = doc && doc.publish_year;
    if (py && py.length) {
      var max = 0;
      for (var i = 0; i < py.length; i++) {
        var y = py[i];
        if (typeof y === "number" && y > 0 && y < 3000 && y > max) max = y;
      }
      if (max) return max;
    }
    var y = doc && doc.first_publish_year;
    if (typeof y === "number" && y > 0 && y < 3000) return y;
    return 0;
  }

  function publishYearForPick(doc) {
    return newestCatalogYear(doc);
  }

  /**
   * @param {object[]} docs — Open Library search docs
   * @param {string} queryTitle
   * @param {string} [_queryAuthor] — reserved; pin uses query title shape only unless extended later
   * @returns {{ docs: object[], pinned: boolean, pinId: string|null, message: string|null }}
   */
  function filterCatalogDocs(docs, queryTitle, queryAuthor) {
    var list = docs && docs.length ? docs.slice() : [];
    var pin = findPinForQuery(queryTitle, queryAuthor);
    if (!pin) return { docs: list, pinned: false, pinId: null, message: null };
    var matches = collectPinMatches(list, pin);
    if (!matches.length) return { docs: list, pinned: false, pinId: pin.id, message: null };
    var chosen = pickPreferredDoc(matches, pin);
    if (!chosen) return { docs: list, pinned: false, pinId: pin.id, message: null };
    if (pin.preferCoverI != null && pin.preferCoverI === pin.preferCoverI) {
      chosen = Object.assign({}, chosen, { cover_i: pin.preferCoverI });
    } else if (pin.preferIsbns && pin.preferIsbns.length) {
      chosen = Object.assign({}, chosen, { cover_i: undefined });
    }
    if (pin.preferIsbns && pin.preferIsbns.length) {
      var merged = pin.preferIsbns.slice();
      var seenIsbn = {};
      for (var si = 0; si < merged.length; si++) seenIsbn[merged[si]] = true;
      var oldIsbn = chosen.isbn || [];
      for (var oi = 0; oi < oldIsbn.length; oi++) {
        if (!seenIsbn[oldIsbn[oi]]) merged.push(oldIsbn[oi]);
      }
      chosen = Object.assign({}, chosen, { isbn: merged });
    }
    var out = [];
    var seen = {};
    function pushDoc(d) {
      var k = String((d && d.key) || "") || normKey(normalizeOlTitle(d)) + "|" + normKey(authorLine(d));
      if (seen[k]) return;
      seen[k] = true;
      out.push(d);
    }
    pushDoc(chosen);
    for (var ri = 0; ri < list.length && out.length < 16; ri++) {
      var row = list[ri];
      if (row === chosen) continue;
      if (!docRelevantToQuery(queryTitle, queryAuthor, row)) continue;
      pushDoc(row);
    }
    return {
      docs: out,
      pinned: true,
      pinId: pin.id,
      message: "Halalit matched the main book for this title—not tie-ins or art editions.",
    };
  }

  global.HalalitCatalogPins = {
    PINS: PINS,
    VARIANT_IN_QUERY_RE: VARIANT_IN_QUERY_RE,
    NON_MAIN_DOC_TITLE_RE: NON_MAIN_DOC_TITLE_RE,
    queryWantsNonMainEdition: queryWantsNonMainEdition,
    findPinForQuery: findPinForQuery,
    filterCatalogDocs: filterCatalogDocs,
    docRelevantToQuery: docRelevantToQuery,
    newestCatalogYear: newestCatalogYear,
  };
})(typeof window !== "undefined" ? window : globalThis);
