/**
 * Halalit home — featured covers linking to book detail.
 */
(function (global) {
  var FEATURED = [
    { title: "Charlotte's Web", author: "E. B. White" },
    { title: "Fablehaven", author: "Brandon Mull" },
    { title: "Because of Winn-Dixie", author: "Kate DiCamillo" },
    { title: "The Hobbit", author: "J. R. R. Tolkien" },
    { title: "Ameena's Ramadan Diary", author: "Sara Kabil" },
    { title: "The Girl Who Drank the Moon", author: "Kelly Barnhill" },
  ];

  function boot() {
    var host = document.getElementById("halalitFeaturedCovers");
    if (!host) return;
    var Page = global.HalalitBookPage;
    var html = "";
    for (var i = 0; i < FEATURED.length; i++) {
      var b = FEATURED[i];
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