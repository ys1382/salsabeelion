/**
 * Halalit — baked home shelf cover URLs (regenerate: node halalit/scripts/build-home-cover-art.mjs).
 */
(function (global) {
  function normPart(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[‘’]/g, "'")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }
  function bookKey(title, author) {
    return normPart(title) + "|" + normPart(author);
  }
  var URLS = {
  "ameena s ramadan diary|sara kabil": "https://covers.openlibrary.org/b/id/10874682-L.jpg",
  "pax|sara pennypacker": "https://covers.openlibrary.org/b/id/7442551-L.jpg",
  "spirit animals|scholastic": "https://covers.openlibrary.org/b/id/9395674-L.jpg",
  "castle glower|jessica day george": "https://covers.openlibrary.org/b/id/8612355-L.jpg",
  "snow and rose|emily winfield martin": "https://covers.openlibrary.org/b/id/10220115-L.jpg",
  "the dragon thief|zetta elliott": "https://covers.openlibrary.org/b/id/15507617-L.jpg",
  "the enchanted bridge|zetta elliott": "https://covers.openlibrary.org/b/id/13106067-L.jpg",
  "the last bear|hannah gold": "https://covers.openlibrary.org/b/id/13143857-L.jpg",
  "the war of the witches|zetta elliott": "https://covers.openlibrary.org/b/id/14538905-L.jpg"
};
  function urlFor(title, author) {
    var k = bookKey(title, author);
    if (URLS[k]) return URLS[k];
    var t = normPart(title);
    var keys = Object.keys(URLS);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i].indexOf(t + "|") === 0) return URLS[keys[i]];
    }
    return "";
  }
  global.HalalitHomeCoverArt = { bookKey: bookKey, urlFor: urlFor, URLS: URLS };
})(typeof window !== "undefined" ? window : this);
