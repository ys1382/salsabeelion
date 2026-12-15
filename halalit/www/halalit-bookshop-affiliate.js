/**
 * Owner Bookshop.org affiliate links — same contract as HalalitAmazonAffiliate.
 * Add explicit URLs when the owner sends them; no default shop-wide embed.
 */
(function (global) {
  var ENTRIES = [];

  function linkForBook(title, author) {
    var tl = String(title || "").toLowerCase();
    var al = String(author || "").toLowerCase();
    if (!tl) return null;
    for (var i = 0; i < ENTRIES.length; i++) {
      var e = ENTRIES[i];
      if (!e.titleRe.test(tl)) continue;
      if (e.authorRe && al && !e.authorRe.test(al)) continue;
      return { url: e.url, label: e.label || "View on Bookshop.org" };
    }
    return null;
  }

  global.HalalitBookshopAffiliate = {
    linkForBook: linkForBook,
  };
})(typeof window !== "undefined" ? window : global);