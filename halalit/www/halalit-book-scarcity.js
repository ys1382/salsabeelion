/**
 * Halalit — book scarcity reader nudge (server trend; not a stock guarantee).
 */
(function (global) {
  var API_BASE = "/halalit/api";
  var cache = Object.create(null);
  var CACHE_MS = 5 * 60 * 1000;

  var NUDGE_STATUSES = {
    availability_declining: true,
    getting_harder_to_find: true,
    scarce: true,
    preservation_priority: true,
  };

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/"/g, "&quot;");
  }

  function cacheKey(title, author) {
    return String(title || "").toLowerCase() + "|" + String(author || "").toLowerCase();
  }

  function fetchScarcity(title, author) {
    var key = cacheKey(title, author);
    var hit = cache[key];
    if (hit && Date.now() - hit.at < CACHE_MS) {
      return Promise.resolve(hit.data);
    }
    var q =
      "title=" +
      encodeURIComponent(title || "") +
      "&author=" +
      encodeURIComponent(author || "");
    return fetch(API_BASE + "/book/scarcity?" + q, { credentials: "same-origin" })
      .then(function (r) {
        return r.json();
      })
      .then(function (data) {
        cache[key] = { at: Date.now(), data: data };
        return data;
      })
      .catch(function () {
        return { ok: false };
      });
  }

  function placeholderHtml(title, author) {
    return (
      '<p class="halalit-scarcity halalit-scarcity--loading" data-scarcity-title="' +
      escapeHtml(title) +
      '" data-scarcity-author="' +
      escapeHtml(author || "") +
      '" hidden></p>'
    );
  }

  function toneForStatus(status) {
    if (status === "widely_available") return "clear";
    if (status === "insufficient_data") return "note";
    if (status === "availability_declining" || status === "getting_harder_to_find") return "preview";
    return "note";
  }

  function bodyForCloseUp(data) {
    if (!data || !data.ok) {
      return "Halalit couldn’t check availability right now. Try again later.";
    }
    if (!data.matched) {
      return "This title isn’t on Halalit’s affiliate availability watch yet.";
    }
    if (data.readerMessage) return data.readerMessage;
    if (data.status === "widely_available") {
      return "Recent checks suggest new copies are still showing up from usual sellers. Not a stock guarantee—just a trend.";
    }
    if (data.status === "insufficient_data") {
      return "Halalit is still gathering enough checks to call a trend. Check back after the next scheduled run.";
    }
    return (
      "Status: " +
      (data.statusLabel || data.status || "Unknown") +
      ". Halalit tracks gradual shifts, not one-day sellouts."
    );
  }

  function renderNudge(el, data) {
    if (!el || !data || !data.ok) {
      if (el) el.remove();
      return;
    }
    var show = data.readerMessage && NUDGE_STATUSES[data.status];
    if (!show) {
      el.remove();
      return;
    }
    el.hidden = false;
    el.className = "halalit-scarcity halalit-scarcity--nudge";
    el.innerHTML =
      '<span class="halalit-scarcity__label">' +
      escapeHtml(data.statusLabel || "Availability") +
      "</span> " +
      escapeHtml(data.readerMessage);
  }

  function renderCloseUpBox(el, data) {
    if (!el) return;
    var tone = toneForStatus(data && data.status);
    var statusWord =
      data && data.matched && data.statusLabel ? data.statusLabel : data && data.ok ? "Checking…" : "Unavailable";
    if (data && data.matched && data.status === "insufficient_data") statusWord = "Insufficient Data";
    el.className =
      "halalit-suggests__box halalit-suggests__box--" + tone + " halalit-scarcity-closeup";
    el.hidden = false;
    el.innerHTML =
      '<h3 class="halalit-suggests__box-title">Finding a copy</h3>' +
      '<p class="halalit-suggests__box-status">' +
      escapeHtml(statusWord) +
      "</p>" +
      '<p class="halalit-suggests__box-line">' +
      escapeHtml(bodyForCloseUp(data)) +
      "</p>";
  }

  function bookCloseUpHtml(title, author) {
    return (
      '<section class="halalit-suggests__box halalit-suggests__box--note halalit-scarcity-closeup" hidden ' +
      'data-scarcity-closeup="1" data-scarcity-title="' +
      escapeHtml(title) +
      '" data-scarcity-author="' +
      escapeHtml(author || "") +
      '"><h3 class="halalit-suggests__box-title">Finding a copy</h3>' +
      '<p class="halalit-suggests__box-status">Checking…</p>' +
      '<p class="halalit-suggests__box-line muted">Pulling availability trend…</p></section>'
    );
  }

  function hydrate(root) {
    var scope = root || document;
    var nodes = scope.querySelectorAll(".halalit-scarcity[data-scarcity-title]");
    for (var i = 0; i < nodes.length; i++) {
      (function (el) {
        var title = el.getAttribute("data-scarcity-title") || "";
        var author = el.getAttribute("data-scarcity-author") || "";
        if (!title) return;
        fetchScarcity(title, author).then(function (data) {
          renderNudge(el, data);
        });
      })(nodes[i]);
    }
    var closeups = scope.querySelectorAll("[data-scarcity-closeup]");
    for (var c = 0; c < closeups.length; c++) {
      (function (el) {
        var title = el.getAttribute("data-scarcity-title") || "";
        var author = el.getAttribute("data-scarcity-author") || "";
        if (!title) return;
        fetchScarcity(title, author).then(function (data) {
          renderCloseUpBox(el, data);
        });
      })(closeups[c]);
    }
  }

  function affiliateSuffixHtml(title, author) {
    return placeholderHtml(title, author);
  }

  global.HalalitBookScarcity = {
    fetchScarcity: fetchScarcity,
    placeholderHtml: placeholderHtml,
    affiliateSuffixHtml: affiliateSuffixHtml,
    bookCloseUpHtml: bookCloseUpHtml,
    hydrate: hydrate,
  };
})(typeof window !== "undefined" ? window : global);