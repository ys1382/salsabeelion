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
    if (!Data) return [];
    var themes = Data.THEMES || [];
    var out = [];
    var seen = {};
    function push(title, author, ageBand, themeId) {
      var key = (title + "|" + author).toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      out.push({
        title: title,
        author: author || "",
        ageBand: ageBand || BAND.older_child_young_teen,
        themeId: themeId,
        themeName: themeNameFor(themeId, themes),
      });
    }
    var standalone = Data.STANDALONES || [];
    for (var s = 0; s < standalone.length; s++) {
      var row = standalone[s];
      if (!row || !row.title) continue;
      var ids = row.themeIds || ["adventure"];
      for (var ti = 0; ti < ids.length; ti++) {
        push(row.title, row.author, row.ageBand, ids[ti]);
      }
    }
    var series = Data.SERIES || [];
    for (var si = 0; si < series.length; si++) {
      var ser = series[si];
      if (!ser || !ser.volumes) continue;
      var sTheme = (ser.themeIds && ser.themeIds[0]) || "adventure";
      for (var v = 0; v < ser.volumes.length; v++) {
        var vol = ser.volumes[v];
        if (!vol || !vol.title) continue;
        push(vol.title, vol.author, vol.ageBand, sTheme);
      }
    }
    return out;
  }

  function bandMatches(readerBand, bookBand) {
    var order = { young_child: 1, older_child_young_teen: 2, older_teen_adult: 3 };
    return (order[readerBand] || 2) >= (order[bookBand] || 2);
  }

  function coverThumb(title, author) {
    return "https://covers.openlibrary.org/b/title/" + encodeURIComponent(title) + "-S.jpg";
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
        html +=
          "<li><a href=\"" +
          href +
          '"><div class="halalit-find-list__thumb"><img src="' +
          coverThumb(b.title, b.author) +
          '" alt="" loading="lazy" /></div><div><p class="halalit-find-list__title">' +
          (Page ? Page.escapeHtml(b.title) : b.title) +
          '</p><p class="halalit-find-list__author">' +
          (b.author ? (Page ? Page.escapeHtml(b.author) : b.author) : "Hand-vetted pick") +
          "</p></div></a></li>";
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