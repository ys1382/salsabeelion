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

  var byExact = Object.create(null);
  var byTitle = Object.create(null);
  for (var i = 0; i < BOOKS.length; i++) {
    var b = BOOKS[i];
    byExact[bookKey(b.title, b.author || "")] = b;
    var tk = normPart(b.title);
    if (!byTitle[tk]) byTitle[tk] = [];
    byTitle[tk].push(b);
  }

  function resolve(title, author) {
    var t = String(title || "").trim();
    var a = String(author || "").trim();
    if (!t) return null;
  var ex = byExact[bookKey(t, a)];
    if (ex) return { title: ex.title, author: ex.author || a };
    var list = byTitle[normPart(t)];
    if (!list || !list.length) return { title: t, author: a };
    if (a) {
      for (var j = 0; j < list.length; j++) {
        if (normPart(list[j].author).indexOf(normPart(a)) !== -1) {
          return { title: list[j].title, author: list[j].author || a };
        }
      }
    }
    if (list.length === 1) return { title: list[0].title, author: list[0].author || a };
    return { title: t, author: a };
  }

  function authorForTitle(title) {
    var r = resolve(title, "");
    return r && r.author ? r.author : "";
  }

  global.HalalitCanonicalBooks = {
    books: BOOKS,
    resolve: resolve,
    authorForTitle: authorForTitle,
  };
})(typeof window !== "undefined" ? window : this);
`;

fs.writeFileSync(outPath, body);
process.stderr.write(`Wrote ${outPath} (${books.length} books)\n`);