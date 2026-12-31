/**
 * Halalit home — horizontal shelf rows (home-only list + baked coverUrl per row).
 */
(function (global) {
  var BAND = {
    young_child: "young_child",
    older_child_young_teen: "older_child_young_teen",
    older_teen_adult: "older_teen_adult",
  };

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

  function buildPool() {
    var Shelf = global.HalalitHomeShelfData;
    if (!Shelf || !Shelf.books || !Shelf.books.length) return [];
    var out = [];
    for (var i = 0; i < Shelf.books.length; i++) {
      var b = Shelf.books[i];
      if (!b || !b.title) continue;
      out.push({
        title: b.title,
        author: b.author || "",
        ageBand: b.ageBand || BAND.older_child_young_teen,
        popular: !!b.popular,
        coverUrl: String(b.coverUrl || "").trim(),
      });
    }
    return out;
  }

  function popularList(pool) {
    var out = [];
    for (var i = 0; i < pool.length; i++) {
      if (pool[i].popular) out.push(pool[i]);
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

  function coverUrlForBook(b) {
    if (b.coverUrl) return b.coverUrl;
    var Art = global.HalalitHomeCoverArt;
    if (Art && typeof Art.urlFor === "function") {
      return Art.urlFor(b.title, b.author) || "";
    }
    return "";
  }

  function renderCoverLink(b, coverUrl, Page) {
    var href = Page ? Page.urlForBook(b.title, b.author) : "#";
    var titleAttr = Page ? Page.escapeHtml(b.title) : b.title;
    var img =
      coverUrl
        ? '<img class="halalit-cover-thumb__img halalit-home-shelf__img" src="' +
          (Page ? Page.escapeHtml(coverUrl) : coverUrl) +
          '" alt="" width="140" height="210" loading="eager" decoding="async" fetchpriority="high" referrerpolicy="no-referrer" />'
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
      html += renderCoverLink(books[i], coverUrlForBook(books[i]), Page);
    }
    track.innerHTML = html;
    var imgs = track.querySelectorAll(".halalit-home-shelf__img");
    for (var j = 0; j < imgs.length; j++) {
      imgs[j].addEventListener("error", function onCoverImgError() {
        var span = document.createElement("span");
        span.className = "halalit-home-shelf__placeholder";
        span.setAttribute("aria-hidden", "true");
        span.textContent = "\uD83D\uDCD6";
        this.removeEventListener("error", onCoverImgError);
        this.replaceWith(span);
      });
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
        '<p class="muted" style="font-size:0.9rem">Home shelves are empty — run the home shelf build script in the repo.</p>';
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

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(typeof window !== "undefined" ? window : this);