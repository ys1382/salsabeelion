/**
 * Halalit — shared book detail URL + flat notes helper.
 */
(function (global) {
  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/"/g, "&quot;");
  }

  function urlForBook(title, author) {
    var params = new URLSearchParams();
    if (title) params.set("title", title);
    if (author) params.set("author", author);
    var q = params.toString();
    return "./book.html" + (q ? "?" + q : "");
  }

  function parseQuery() {
    var params = new URLSearchParams(global.location.search || "");
    return {
      title: (params.get("title") || "").trim(),
      author: (params.get("author") || "").trim(),
    };
  }

  function flatNotesHtml(report) {
    var Report = global.HalalitBookcheckReport;
    if (!Report || typeof Report.categoryNotesHtml !== "function" || !report) {
      return '<ul class="halalit-book-page__notes"><li class="muted">No notes yet for this title.</li></ul>';
    }
    var boxed = Report.categoryNotesHtml(report);
    if (!boxed) {
      return '<ul class="halalit-book-page__notes"><li class="muted">No notes yet for this title.</li></ul>';
    }
    var tmp = document.createElement("div");
    tmp.innerHTML = boxed;
    var bullets = [];
    var lis = tmp.querySelectorAll(".bookcheck-halalit-note li, .bookcheck-flag-list li");
    if (lis.length) {
      for (var i = 0; i < lis.length; i++) {
        var t = (lis[i].textContent || "").trim();
        if (t) bullets.push(t);
      }
    }
    if (!bullets.length && report.hintDetail) {
      bullets.push(String(report.hintDetail).trim());
    }
    if (!bullets.length) {
      return '<ul class="halalit-book-page__notes"><li class="muted">No theme notes yet—check back after AI vetting finishes.</li></ul>';
    }
    var html = '<ul class="halalit-book-page__notes">';
    for (var b = 0; b < bullets.length; b++) {
      html += "<li>" + escapeHtml(bullets[b]) + "</li>";
    }
    html += "</ul>";
    return html;
  }

  global.HalalitBookPage = {
    urlForBook: urlForBook,
    parseQuery: parseQuery,
    flatNotesHtml: flatNotesHtml,
    escapeHtml: escapeHtml,
  };
})(typeof window !== "undefined" ? window : this);