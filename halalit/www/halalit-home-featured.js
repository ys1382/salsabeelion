/**
 * Halalit home — horizontal shelf rows with arrow scroll + Open Library covers.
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

  function normKeyPart(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[\u2018\u2019]/g, "'");
  }

  function bookKey(title, author) {
    return normKeyPart(title) + "|" + normKeyPart(author);
  }

  function shelfAuthorFor(title, author) {
    var a = String(author || "").trim();
    var VS = global.HalalitBookcheckVetSource;
    if (!a && VS && typeof VS.resolveImplicitAuthor === "function") {
      a = VS.resolveImplicitAuthor(title, "") || "";
    }
    return a;
  }

  function hasOwnerShelfNote(title, author) {
    var auth = shelfAuthorFor(title, author);
    var VS = global.HalalitBookcheckVetSource;
    if (VS && typeof VS.resolveHandVetHint === "function" && VS.resolveHandVetHint(title, auth)) {
      return true;
    }
    var Cur = global.HalalitCuratedShelfWarnings;
    if (!Cur) return false;
    if (typeof Cur.verifiedCleanMatch === "function" && Cur.verifiedCleanMatch(title, auth)) {
      return true;
    }
    if (typeof Cur.userDiscretionParkedMatch === "function" && Cur.userDiscretionParkedMatch(title, auth)) {
      return true;
    }
    if (typeof Cur.match === "function" && Cur.match(title, auth)) return true;
    if (typeof Cur.deityComfortMatch === "function" && Cur.deityComfortMatch(title, auth)) return true;
    if (typeof Cur.parentNoteMatch === "function" && Cur.parentNoteMatch(title, auth)) return true;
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
      add(row.title, row.author, row.ageBand, true);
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
    for (var p = 0; p < HOME_POPULAR_ORDER.length; p++) {
      var c = HOME_POPULAR_ORDER[p];
      var key = bookKey(c.title, c.author);
      if (!byKey[key]) continue;
      if (used[key]) continue;
      used[key] = true;
      out.push(byKey[key]);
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
    return rows;
  }

  function canonicalRow(b) {
    var Data = global.HalalitSuggestsData;
    if (Data && typeof Data.canonicalBook === "function") {
      var c = Data.canonicalBook(b.title, b.author);
      if (c && c.title) return { title: c.title, author: c.author || b.author || "" };
    }
    return b;
  }

  function bakedCoverUrl(title, author) {
    var Art = global.HalalitHomeCoverArt;
    if (!Art || typeof Art.urlFor !== "function") return "";
    var canon = { title: title, author: shelfAuthorFor(title, author) };
    var Data = global.HalalitSuggestsData;
    if (Data && typeof Data.canonicalBook === "function") {
      var c = Data.canonicalBook(canon.title, canon.author);
      if (c && c.title) canon = { title: c.title, author: c.author || canon.author || "" };
    }
    return Art.urlFor(canon.title, canon.author) || Art.urlFor(title, shelfAuthorFor(title, author)) || "";
  }

  function paintAuthorSafeCover(card, title, author) {
    if (!card || !card.isConnected) return;
    var Cover = global.HalalitCoverThumb;
    if (!Cover || typeof Cover.fetchCoverDoc !== "function" || typeof Cover.coverUrlFromDoc !== "function") {
      return;
    }
    var auth = shelfAuthorFor(title, author);
    Cover.fetchCoverDoc(title, auth, { requireEligible: false, preferRecentCover: true }).then(function (doc) {
      if (!doc || !card.isConnected) return;
      var url = Cover.coverUrlFromDoc(doc, "L");
      if (!url) return;
      var img = card.querySelector("img.halalit-home-shelf__img");
      var ph = card.querySelector(".halalit-home-shelf__placeholder");
      if (!img) {
        img = document.createElement("img");
        img.className = "halalit-cover-thumb__img halalit-home-shelf__img";
        img.width = 140;
        img.height = 210;
        img.loading = "eager";
        img.decoding = "async";
        img.referrerPolicy = "no-referrer";
        img.alt = "";
        if (ph) ph.remove();
        card.insertBefore(img, card.firstChild);
      }
      if (img.getAttribute("src") !== url) img.setAttribute("src", url);
    });
  }

  function renderCoverLink(b, coverUrl, Page) {
    var href = Page ? Page.urlForBook(b.title, b.author) : "#";
    var titleAttr = Page ? Page.escapeHtml(b.title) : b.title;
    var img =
      coverUrl
        ? '<img class="halalit-cover-thumb__img halalit-home-shelf__img" src="' +
          (Page ? Page.escapeHtml(coverUrl) : coverUrl) +
          '" alt="" width="140" height="210" loading="eager" decoding="async" referrerpolicy="no-referrer" />'
        : '<span class="halalit-home-shelf__placeholder" aria-hidden="true">📖</span>';
    return (
      '<a href="' +
      href +
      '" class="halalit-home-shelf__card" role="listitem" title="' +
      titleAttr +
      '" data-author="' +
      (Page ? Page.escapeHtml(b.author || "") : b.author || "") +
      '">' +
      img +
      '<span class="halalit-home-shelf__label">' +
      titleAttr +
      "</span></a>"
    );
  }

  function paintRow(track, books, Page, onDone) {
    if (!books.length) {
      track.innerHTML =
        '<p class="muted halalit-home-shelf__empty">More hand-checked titles coming soon.</p>';
      if (onDone) onDone();
      return;
    }
  var html = "";
  for (var i = 0; i < books.length; i++) {
    var row = canonicalRow(books[i]);
    var url = bakedCoverUrl(row.title, row.author);
    html += renderCoverLink(row, url, Page);
  }
  track.innerHTML = html;
    var links = track.querySelectorAll(".halalit-home-shelf__card");
    for (var li = 0; li < links.length; li++) {
      var card = links[li];
      var label = card.getAttribute("title") || "";
      var book = li < books.length ? canonicalRow(books[li]) : null;
      var t = book ? book.title : label;
      var a = book ? book.author : "";
      if (!bakedCoverUrl(t, a) || card.querySelector(".halalit-home-shelf__placeholder")) {
        paintAuthorSafeCover(card, t, a);
      }
    }
  if (onDone) onDone();
  }

  function scrollStep(track) {
    var viewport = track.parentElement;
    var w = viewport && viewport.clientWidth ? viewport.clientWidth : track.clientWidth;
    return Math.max(220, Math.round(w * 0.82));
  }

  function updateNavState(section) {
    var track = section.querySelector(".halalit-home-shelf__track");
    var prev = section.querySelector(".halalit-home-shelf__nav--prev");
    var next = section.querySelector(".halalit-home-shelf__nav--next");
    if (!track || !prev || !next) return;
    var max = track.scrollWidth - track.clientWidth;
    var x = track.scrollLeft;
    prev.disabled = x <= 4;
    next.disabled = max <= 4 || x >= max - 4;
  }

  function wireShelfNav(section) {
    var track = section.querySelector(".halalit-home-shelf__track");
    var prev = section.querySelector(".halalit-home-shelf__nav--prev");
    var next = section.querySelector(".halalit-home-shelf__nav--next");
    if (!track || !prev || !next) return;
    prev.addEventListener("click", function () {
      track.scrollBy({ left: -scrollStep(track), behavior: "smooth" });
    });
    next.addEventListener("click", function () {
      track.scrollBy({ left: scrollStep(track), behavior: "smooth" });
    });
    track.addEventListener("scroll", function () {
      updateNavState(section);
    });
    updateNavState(section);
  }

  function shelfSectionHtml(row) {
    return (
      '<section class="halalit-home-shelf" aria-labelledby="halalit-home-shelf-' +
      row.id +
      '">' +
      '<h3 class="halalit-home-shelf__heading" id="halalit-home-shelf-' +
      row.id +
      '">' +
      row.heading +
      "</h3>" +
      '<div class="halalit-home-shelf__carousel">' +
      '<button type="button" class="halalit-home-shelf__nav halalit-home-shelf__nav--prev" aria-label="Scroll this row left">‹</button>' +
      '<div class="halalit-home-shelf__viewport">' +
      '<div class="halalit-home-shelf__track" role="list" data-row="' +
      row.id +
      '" tabindex="0"></div></div>' +
      '<button type="button" class="halalit-home-shelf__nav halalit-home-shelf__nav--next" aria-label="Scroll this row right">›</button>' +
      "</div></section>"
    );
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
    var html = "";
    for (var r = 0; r < ROWS.length; r++) {
      var row = ROWS[r];
      var books =
        row.band === null ? popular : booksForBand(pool, row.band, row.band ? exclude : {});
      if (row.band && !books.length) continue;
      html += shelfSectionHtml(row);
    }
    host.innerHTML = html;
    host.addEventListener(
      "error",
      function (e) {
        var img = e.target;
        if (!img || !img.classList || !img.classList.contains("halalit-home-shelf__img")) return;
        if (img.dataset.coverRetry === "1") return;
        img.dataset.coverRetry = "1";
        var card = img.closest ? img.closest(".halalit-home-shelf__card") : null;
        if (!card) return;
        var label = card.getAttribute("title") || "";
        paintAuthorSafeCover(card, label, card.getAttribute("data-author") || "");
      },
      true
    );
    var sections = host.querySelectorAll(".halalit-home-shelf");
    for (var t = 0; t < sections.length; t++) {
      var section = sections[t];
      var track = section.querySelector(".halalit-home-shelf__track");
      if (!track) continue;
      var rowId = track.getAttribute("data-row");
      var list = rowId === "popular" ? popular : booksForBand(pool, trackToBand(rowId), exclude);
      wireShelfNav(section);
      paintRow(track, list, Page, function () {
        updateNavState(section);
      });
    }
    global.addEventListener("resize", function () {
      var secs = host.querySelectorAll(".halalit-home-shelf");
      for (var si = 0; si < secs.length; si++) updateNavState(secs[si]);
    });
  }

  function trackToBand(rowId) {
    if (rowId === "young") return BAND.young_child;
    if (rowId === "middle") return BAND.older_child_young_teen;
    if (rowId === "adult") return BAND.older_teen_adult;
    return null;
  }

  function bootWhenReady() {
    var wait =
      global.HalalitOwnerVetsRuntime && global.HalalitOwnerVetsRuntime.ready
        ? global.HalalitOwnerVetsRuntime.ready
        : Promise.resolve();
    wait.then(boot).catch(function () {
      boot();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootWhenReady);
  } else {
    bootWhenReady();
  }
})(typeof window !== "undefined" ? window : this);