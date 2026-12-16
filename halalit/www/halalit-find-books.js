/**
 * Halalit — find a new book (genre + age → hand-vetted list).
 */
(function (global) {
  var BAND = {
    young_child: "young_child",
    older_child_young_teen: "older_child_young_teen",
    older_teen_adult: "older_teen_adult",
  };

  function themeNameFor(id, themes) {
    for (var i = 0; i < themes.length; i++) {
      if (themes[i].id === id) return themes[i].name;
    }
    return id;
  }

  function flattenPool() {
    var Data = global.HalalitSuggestsData;
    if (!Data || typeof Data.flattenPool !== "function") return [];
    var themes = Data.THEMES || [];
    var raw = Data.flattenPool();
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var row = raw[i];
      out.push({
        title: row.title,
        author: row.author,
        ageBand: row.ageBand,
        themeId: row.themeId,
        themeName: themeNameFor(row.themeId, themes),
      });
    }
    return out;
  }

  function bandMatches(readerBand, bookBand) {
    var order = { young_child: 1, older_child_young_teen: 2, older_teen_adult: 3 };
    return (order[readerBand] || 2) >= (order[bookBand] || 2);
  }

  function coverThumb(title, author) {
    var Art = global.HalalitHomeCoverArt;
    if (Art && typeof Art.urlFor === "function") {
      var baked = Art.urlFor(title, author);
      if (baked) return baked.replace(/-L\.jpg$/i, "-S.jpg").replace(/-M\.jpg$/i, "-S.jpg");
    }
    return "https://covers.openlibrary.org/b/title/" + encodeURIComponent(title) + "-S.jpg";
  }

  function listMeta(title, author, Page) {
    var Suggests = global.HalalitSuggests;
    var verdict = "";
    if (Suggests && typeof Suggests.buildBookPageModel === "function") {
      verdict = Suggests.buildBookPageModel(title, author).verdict || "";
    }
    var blurb = "";
    if (Suggests && typeof Suggests.localBookBlurb === "function") {
      blurb = Suggests.localBookBlurb(title, author) || "";
    } else {
      var Blurbs = global.HalalitSuggestsBlurbs;
      if (Blurbs && typeof Blurbs.get === "function") blurb = Blurbs.get(title, author) || "";
    }
    if (blurb && blurb.length > 220) {
      var cut = blurb.slice(0, 220);
      var dot = cut.lastIndexOf(". ");
      blurb = (dot > 80 ? cut.slice(0, dot + 1) : cut) + "…";
    }
    var Aff = global.HalalitAmazonAffiliate;
    var buy =
      Aff && typeof Aff.linkRowCompactHtml === "function" ? Aff.linkRowCompactHtml(title, author) : "";
    return { verdict: verdict, blurb: blurb, buy: buy };
  }

  function boot() {
    var genreSel = document.getElementById("findGenre");
    var ageSel = document.getElementById("findAge");
    var list = document.getElementById("findResults");
    if (!genreSel || !ageSel || !list) return;

    var pool = flattenPool();
    var themes = {};
    for (var i = 0; i < pool.length; i++) {
      themes[pool[i].themeId] = pool[i].themeName || pool[i].themeId;
    }
    var themeIds = Object.keys(themes).sort();
    genreSel.innerHTML = '<option value="">All genres</option>';
    for (var t = 0; t < themeIds.length; t++) {
      var opt = document.createElement("option");
      opt.value = themeIds[t];
      opt.textContent = themes[themeIds[t]] || themeIds[t];
      genreSel.appendChild(opt);
    }

    function render() {
      var genre = genreSel.value;
      var age = ageSel.value || BAND.older_child_young_teen;
      var Page = global.HalalitBookPage;
      var rows = [];
      for (var j = 0; j < pool.length; j++) {
        var row = pool[j];
        if (genre && row.themeId !== genre) continue;
        if (!bandMatches(age, row.ageBand)) continue;
        rows.push(row);
      }
      rows.sort(function (a, b) {
        return a.title.localeCompare(b.title);
      });
      if (!rows.length) {
        list.innerHTML = "<li class='muted'>No hand-vetted picks for that combo yet—try another genre or age.</li>";
        return;
      }
      var html = "";
      for (var k = 0; k < rows.length; k++) {
        var b = rows[k];
        var href = Page ? Page.urlForBook(b.title, b.author) : "#";
        var meta = listMeta(b.title, b.author, Page);
        html +=
          '<li class="halalit-find-list__item"><a class="halalit-find-list__main" href="' +
          href +
          '"><div class="halalit-find-list__thumb"><img src="' +
          coverThumb(b.title, b.author) +
          '" alt="" loading="lazy" /></div><div class="halalit-find-list__body"><p class="halalit-find-list__title">' +
          (Page ? Page.escapeHtml(b.title) : b.title) +
          '</p><p class="halalit-find-list__author">' +
          (b.author ? (Page ? Page.escapeHtml(b.author) : b.author) : "Hand-vetted pick") +
          "</p>" +
          (meta.verdict
            ? '<p class="halalit-find-list__verdict">' + (Page ? Page.escapeHtml(meta.verdict) : meta.verdict) + "</p>"
            : "") +
          (meta.blurb
            ? '<p class="halalit-find-list__blurb">' + (Page ? Page.escapeHtml(meta.blurb) : meta.blurb) + "</p>"
            : "") +
          (meta.buy ? '<div class="halalit-find-list__buy">' + meta.buy + "</div>" : "") +
          "</div></a></li>";
      }
      list.innerHTML = html;
    }

    genreSel.addEventListener("change", render);
    ageSel.addEventListener("change", render);
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(typeof window !== "undefined" ? window : this);