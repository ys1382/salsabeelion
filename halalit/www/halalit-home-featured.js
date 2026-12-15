/**
 * Halalit home — featured covers (affiliate pool + Open Library cover_i/ISBN art).
 */
(function (global) {
  function renderCoverLink(b, coverUrl) {
    var Page = global.HalalitBookPage;
    var href = Page ? Page.urlForBook(b.title, b.author) : "#";
    var titleAttr = Page ? Page.escapeHtml(b.title) : b.title;
    var img =
      coverUrl
        ? '<img class="halalit-cover-thumb__img halalit-featured-covers__img" src="' +
          (Page ? Page.escapeHtml(coverUrl) : coverUrl) +
          '" alt="" width="120" height="180" loading="lazy" decoding="async" referrerpolicy="no-referrer" />'
        : '<span class="halalit-featured-covers__placeholder" aria-hidden="true">📖</span>';
    return (
      '<a href="' +
      href +
      '" title="' +
      titleAttr +
      '">' +
      img +
      "</a>"
    );
  }

  var Cover = global.HalalitCoverThumb;

  function boot() {
    var host = document.getElementById("halalitFeaturedCovers");
    if (!host) return;
    var Aff = global.HalalitAmazonAffiliate;
    var featured =
      Aff && typeof Aff.homeFeaturedCovers === "function" ? Aff.homeFeaturedCovers(6) : [];
  if (!featured.length) {
      host.innerHTML =
        '<p class="muted" style="font-size:0.9rem">Featured covers appear when titles are in your affiliate link pool.</p>';
      return;
    }
    host.innerHTML = featured
      .map(function () {
        return '<span class="halalit-featured-covers__slot muted">…</span>';
      })
      .join("");

    featured.forEach(function (b, idx) {
      var slot = host.children[idx];
      if (!slot) return;
      function paint(url) {
        slot.outerHTML = renderCoverLink(b, url);
      }
      if (Cover && typeof Cover.fetchCoverDoc === "function") {
        Cover.fetchCoverDoc(b.title, b.author, { requireEligible: false }).then(function (doc) {
          var url =
            doc && typeof Cover.coverUrlFromDoc === "function"
              ? Cover.coverUrlFromDoc(doc, "L")
              : null;
          paint(url);
        });
      } else {
        paint(null);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(typeof window !== "undefined" ? window : this);