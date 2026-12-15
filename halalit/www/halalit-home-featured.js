/**
 * Halalit home — featured covers from owner Amazon affiliate pool only.
 */
(function (global) {
  function boot() {
    var host = document.getElementById("halalitFeaturedCovers");
    if (!host) return;
    var Aff = global.HalalitAmazonAffiliate;
    var featured =
      Aff && typeof Aff.homeFeaturedCovers === "function" ? Aff.homeFeaturedCovers(6) : [];
    var Page = global.HalalitBookPage;
    if (!featured.length) {
      host.innerHTML =
        '<p class="muted" style="font-size:0.9rem">Featured covers appear here when titles are in your affiliate link pool.</p>';
      return;
    }
    var html = "";
    for (var i = 0; i < featured.length; i++) {
      var b = featured[i];
      var href = Page ? Page.urlForBook(b.title, b.author) : "#";
      var img =
        "https://covers.openlibrary.org/b/title/" + encodeURIComponent(b.title) + "-M.jpg";
      html +=
        '<a href="' +
        href +
        '" title="' +
        (Page ? Page.escapeHtml(b.title) : b.title) +
        '"><img src="' +
        img +
        '" alt="" loading="lazy" /></a>';
    }
    host.innerHTML = html;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(typeof window !== "undefined" ? window : this);