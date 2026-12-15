/**
 * Halalit home — horizontal shelf rows (popular + age bands).
 */
(function (global) {
  var BAND = {
    young_child: "young_child",
    older_child_young_teen: "older_child_young_teen",
    older_teen_adult: "older_teen_adult",
  };

  /** Display priority — mainstream hand-vetted / flagged titles first. */
  var HOME_POPULAR_ORDER = [
    { title: "Harry Potter and the Sorcerer's Stone", author: "J. K. Rowling" },
    { title: "The Hobbit", author: "J. R. R. Tolkien" },
    { title: "Charlotte's Web", author: "E. B. White" },
    { title: "The Girl Who Drank the Moon", author: "Kelly Barnhill" },
    { title: "Fablehaven", author: "Brandon Mull" },
    { title: "The Lion, the Witch and the Wardrobe", author: "C. S. Lewis" },
    { title: "Ameena's Ramadan Diary", author: "Sara Kabil" },
    { title: "Where the Wild Things Are", author: "Maurice Sendak" },
    { title: "The Berenstain Bears and the Messy Room", author: "Stan and Jan Berenstain" },
    { title: "Fortunately, the Milk", author: "Neil Gaiman" },
    { title: "Ramona and Her Father", author: "Beverly Cleary" },
    { title: "Spirit Animals", author: "Scholastic" },
    { title: "Chronicles of Prydain", author: "Lloyd Alexander" },
    { title: "Artemis Fowl", author: "Eoin Colfer" },
    { title: "Green Deen", author: "Ibrahim Abdul-Matin" },
    { title: "To Kill a Mockingbird", author: "Harper Lee" },
    { title: "Pax", author: "Sara Pennypacker" },
    { title: "The Lorax", author: "Dr. Seuss" },
    { title: "Guess How Much I Love You", author: "Sam McBratney" },
    { title: "Winnie-the-Pooh", author: "A. A. Milne" },
    { title: "Matilda", author: "Roald Dahl" },
    { title: "Echo Mountain", author: "Lauren Wolk" },
    { title: "Pay Attention, Carter Jones", author: "Gary D. Schmidt" },
  ];

  var ROWS = [
    { id: "popular", heading: "Popular on Halalit’s shelf", band: null },
    { id: "young", heading: "Little kids", band: BAND.young_child },
    { id: "middle", heading: "Older kids & young teens", band: BAND.older_child_young_teen },
    { id: "adult", heading: "Older teens & adults", band: BAND.older_teen_adult },
  ];

  var MAX_PER_ROW = 36;
  var MAX_POPULAR = 22;

  function normKeyPart(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[\u2018\u2019]/g, "'");
  }

  function bookKey(title, author) {
    return normKeyPart(title) + "|" + normKeyPart(author);
  }

  function hasOwnerShelfNote(title, author) {
    var VS = global.HalalitBookcheckVetSource;
    if (VS && typeof VS.resolveHandVetHint === "function" && VS.resolveHandVetHint(title, author)) {
      return true;
    }
    var Cur = global.HalalitCuratedShelfWarnings;
    if (!Cur) return false;
    if (typeof Cur.verifiedCleanMatch === "function" && Cur.verifiedCleanMatch(title, author)) {
      return true;
    }
    if (typeof Cur.userDiscretionParkedMatch === "function" && Cur.userDiscretionParkedMatch(title, author)) {
      return true;
    }
    if (typeof Cur.match === "function" && Cur.match(title, author)) return true;
    if (typeof Cur.deityComfortMatch === "function" && Cur.deityComfortMatch(title, author)) return true;
    if (typeof Cur.parentNoteMatch === "function" && Cur.parentNoteMatch(title, author)) return true;
    return false;
  }

  function contentBandFor(title, author, ageBandHint) {
    if (ageBandHint) return ageBandHint;
    var Age = global.HalalitBookquestAgeRatings;
    if (Age && typeof Age.contentBand === "function") {
      return Age.contentBand(null, title, author);
    }
    return BAND.older_child_young_teen;
  }

  function buildPool() {
    var Data = global.HalalitSuggestsData;
    var raw = Data && typeof Data.flattenPool === "function" ? Data.flattenPool() : [];
    var out = [];
    var seen = {};
    function add(title, author, ageBandHint, requireNote) {
      var key = bookKey(title, author);
      if (seen[key]) return;
      if (requireNote && !hasOwnerShelfNote(title, author)) return;
      seen[key] = true;
      out.push({
        title: title,
        author: author || "",
        ageBand: contentBandFor(title, author, ageBandHint),
      });
    }
    for (var p = 0; p < HOME_POPULAR_ORDER.length; p++) {
      var pop = HOME_POPULAR_ORDER[p];
      add(pop.title, pop.author, null, true);
    }
    for (var i = 0; i < raw.length; i++) {
      var row = raw[i];
      add(row.title, row.author, row.ageBand, false);
    }
    return out;
  }

  function popularList(pool) {
    var byKey = {};
    for (var i = 0; i < pool.length; i++) {
      byKey[bookKey(pool[i].title, pool[i].author)] = pool[i];
    }
    var out = [];
    var used = {};
    for (var p = 0; p < HOME_POPULAR_ORDER.length && out.length < MAX_POPULAR; p++) {
      var c = HOME_POPULAR_ORDER[p];
      var key = bookKey(c.title, c.author);
      if (!byKey[key]) continue;
      if (used[key]) continue;
      used[key] = true;
      out.push(byKey[key]);
    }
    if (out.length < 10) {
      for (var s = 0; s < pool.length && out.length < MAX_POPULAR; s++) {
        var b = pool[s];
        var k = bookKey(b.title, b.author);
        if (used[k]) continue;
        used[k] = true;
        out.push(b);
      }
    }
    return out;
  }

  function booksForBand(pool, band, excludeKeys) {
    var rows = [];
    for (var i = 0; i < pool.length; i++) {
      var b = pool[i];
      var key = bookKey(b.title, b.author);
      if (excludeKeys[key]) continue;
      if (b.ageBand !== band) continue;
      rows.push(b);
    }
    rows.sort(function (a, b) {
      return a.title.localeCompare(b.title);
    });
    return rows.slice(0, MAX_PER_ROW);
  }

  function renderCoverLink(b, coverUrl, Page) {
    var href = Page ? Page.urlForBook(b.title, b.author) : "#";
    var titleAttr = Page ? Page.escapeHtml(b.title) : b.title;
    var img =
      coverUrl
        ? '<img class="halalit-cover-thumb__img halalit-home-shelf__img" src="' +
          (Page ? Page.escapeHtml(coverUrl) : coverUrl) +
          '" alt="" width="120" height="180" loading="lazy" decoding="async" referrerpolicy="no-referrer" />'
        : '<span class="halalit-home-shelf__placeholder" aria-hidden="true">📖</span>';
    return (
      '<a href="' +
      href +
      '" class="halalit-home-shelf__card" role="listitem" title="' +
      titleAttr +
      '">' +
      img +
      '<span class="halalit-home-shelf__label">' +
      titleAttr +
      "</span></a>"
    );
  }

  function paintRow(track, books, Page, Cover) {
    if (!books.length) {
      track.innerHTML =
        '<p class="muted halalit-home-shelf__empty">More hand-checked titles coming soon.</p>';
      return;
    }
    track.innerHTML = books
      .map(function () {
        return '<span class="halalit-home-shelf__slot muted">…</span>';
      })
      .join("");
    books.forEach(function (b, idx) {
      var slot = track.children[idx];
      if (!slot) return;
      function paint(url) {
        slot.outerHTML = renderCoverLink(b, url, Page);
      }
      if (Cover && typeof Cover.fetchCoverDoc === "function") {
        Cover.fetchCoverDoc(b.title, b.author, { requireEligible: false }).then(function (doc) {
          var url =
            doc && typeof Cover.coverUrlFromDoc === "function"
              ? Cover.coverUrlFromDoc(doc, "M")
              : null;
          paint(url);
        });
      } else {
        paint(null);
      }
    });
  }

  function boot() {
    var host = document.getElementById("halalitHomeShelves");
    if (!host) return;
    var pool = buildPool();
    if (!pool.length) {
      host.innerHTML =
        '<p class="muted" style="font-size:0.9rem">Shelf rows fill in as more titles are hand-checked.</p>';
      return;
    }
    var popular = popularList(pool);
    var exclude = {};
    for (var i = 0; i < popular.length; i++) {
      exclude[bookKey(popular[i].title, popular[i].author)] = true;
    }
    var Page = global.HalalitBookPage;
    var Cover = global.HalalitCoverThumb;
    var html = "";
    for (var r = 0; r < ROWS.length; r++) {
      var row = ROWS[r];
      var books =
        row.band === null ? popular : booksForBand(pool, row.band, row.band ? exclude : {});
      if (row.band && !books.length) continue;
      html +=
        '<section class="halalit-home-shelf" aria-labelledby="halalit-home-shelf-' +
        row.id +
        '">' +
        '<h3 class="halalit-home-shelf__heading" id="halalit-home-shelf-' +
        row.id +
        '">' +
        row.heading +
        "</h3>" +
        '<div class="halalit-home-shelf__track" role="list" data-row="' +
        row.id +
        '"></div></section>';
    }
    host.innerHTML = html;
    var tracks = host.querySelectorAll(".halalit-home-shelf__track");
    for (var t = 0; t < tracks.length; t++) {
      var track = tracks[t];
      var rowId = track.getAttribute("data-row");
      var list = rowId === "popular" ? popular : booksForBand(pool, trackToBand(rowId), exclude);
      paintRow(track, list, Page, Cover);
    }
  }

  function trackToBand(rowId) {
    if (rowId === "young") return BAND.young_child;
    if (rowId === "middle") return BAND.older_child_young_teen;
    if (rowId === "adult") return BAND.older_teen_adult;
    return null;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(typeof window !== "undefined" ? window : this);