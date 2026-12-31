#!/usr/bin/env node
/**
 * Publish halalit-canonical-books.json → halalit/www/halalit-canonical-books-data.js
 * Run: node halalit/scripts/publish-canonical-books.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const jsonPath = path.join(root, "halalit-canonical-books.json");
const outPath = path.join(root, "www/halalit-canonical-books-data.js");

const raw = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
const books = (raw.books || []).filter((b) => b && b.title);

const body = `/**
 * Halalit — canonical title + author (regenerate: node halalit/scripts/publish-canonical-books.mjs)
 * Edit source: halalit/halalit-canonical-books.json (or Owner → Canonical books tool)
 * Resolve logic mirrors halalit/scripts/canonical-book-identity.mjs
 */
(function (global) {
  var BOOKS = ${JSON.stringify(books, null, 2)};

  function normPart(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[\\u2018\\u2019]/g, "'")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function bookKey(title, author) {
    return normPart(title) + "|" + normPart(author);
  }

  function authorTokens(author) {
    return normPart(author)
      .split(" ")
      .filter(function (w) {
        return w.length >= 2;
      });
  }

  function authorsMatch(want, have) {
    var q = normPart(want);
    var h = normPart(have);
    if (!q || !h) return !q && !h;
    if (q === h) return true;
    if (h.indexOf(q) !== -1 || q.indexOf(h) !== -1) return true;
    var qTok = authorTokens(want);
    var hTok = authorTokens(have);
    var qLast = qTok.length ? qTok[qTok.length - 1] : "";
    var hLast = hTok.length ? hTok[hTok.length - 1] : "";
    return qLast.length >= 3 && qLast === hLast;
  }

  var byExact = Object.create(null);
  var byTitle = Object.create(null);
  var byAlsoTitle = Object.create(null);
  for (var i = 0; i < BOOKS.length; i++) {
    var b = BOOKS[i];
    byExact[bookKey(b.title, b.author || "")] = b;
    var tk = normPart(b.title);
    if (!byTitle[tk]) byTitle[tk] = [];
    byTitle[tk].push(b);
    var alts = b.alsoTitles || [];
    for (var a = 0; a < alts.length; a++) {
      var ak = normPart(alts[a]);
      if (!ak) continue;
      if (!byAlsoTitle[ak]) byAlsoTitle[ak] = [];
      byAlsoTitle[ak].push(b);
    }
  }

  function candidatesForTitle(title) {
    var tk = normPart(title);
    var list = (byTitle[tk] || []).concat(byAlsoTitle[tk] || []);
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < list.length; i++) {
      var id = list[i].id || bookKey(list[i].title, list[i].author);
      if (seen[id]) continue;
      seen[id] = true;
      out.push(list[i]);
    }
    return out;
  }

  function resolve(title, author) {
    var t = String(title || "").trim();
    var inputAuthor = String(author || "").trim();
    if (!t) return null;
    var ex = byExact[bookKey(t, inputAuthor)];
    if (ex) return { title: t, author: ex.author || inputAuthor, book: ex, ambiguous: false };
    var candidates = candidatesForTitle(t);
    if (!candidates.length) return { title: t, author: inputAuthor, book: null, ambiguous: false };
    if (inputAuthor) {
      var matched = [];
      for (var j = 0; j < candidates.length; j++) {
        if (authorsMatch(inputAuthor, candidates[j].author)) matched.push(candidates[j]);
      }
      if (matched.length === 1) {
        return { title: t, author: matched[0].author || inputAuthor, book: matched[0], ambiguous: false };
      }
      if (matched.length > 1) return { title: t, author: inputAuthor, book: null, ambiguous: true };
    }
    if (candidates.length === 1) {
      return { title: t, author: candidates[0].author || inputAuthor, book: candidates[0], ambiguous: false };
    }
    return { title: t, author: inputAuthor, book: null, ambiguous: true };
  }

  function authorForTitle(title) {
    var r = resolve(title, "");
    return r && r.author ? r.author : "";
  }

  function recordFor(title, author) {
    var r = resolve(title, author);
    return r && r.book ? r.book : null;
  }

  global.HalalitCanonicalBooks = {
    books: BOOKS,
    resolve: resolve,
    authorForTitle: authorForTitle,
    recordFor: recordFor,
  };
})(typeof window !== "undefined" ? window : this);
`;

fs.writeFileSync(outPath, body);
process.stderr.write(`Wrote ${outPath} (${books.length} books)\n`);