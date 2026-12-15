/**
 * Book Wander — Halalit-original book cards (generated).
 * Regenerate: python3 halalit/scripts/build_suggests_book_blurbs.py
 */
(function (global) {
  var GENERATED_AT = "__GENERATED_AT__";
  var BY_KEY = __BY_KEY_JSON__;
  function normPart(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }
  function keyFor(title, author) {
    return normPart(title) + "|" + normPart(author);
  }
  global.HalalitSuggestsBlurbs = {
    generatedAt: GENERATED_AT,
    get: function (title, author) {
      var k = keyFor(title, author);
      var t = BY_KEY[k];
      return typeof t === "string" ? t : "";
    },
  };
})(typeof window !== "undefined" ? window : globalThis);