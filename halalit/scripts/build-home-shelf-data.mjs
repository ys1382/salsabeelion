#!/usr/bin/env node
/**
 * Build halalit-home-shelf-data.js — home page only; hand-vetted titles with explicit title+author.
 * Regenerate: node halalit/scripts/build-home-shelf-data.mjs
 * Then: node halalit/scripts/build-home-cover-art.mjs (fills coverUrl on each row)
 */
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "../..");
const outPath = path.join(root, "halalit/www/halalit-home-shelf-data.js");
const canonicalPath = path.join(root, "halalit/halalit-canonical-books.json");

function loadCanonicalMap() {
  if (!fs.existsSync(canonicalPath)) return { byTitle: new Map(), byExact: new Map() };
  const raw = JSON.parse(fs.readFileSync(canonicalPath, "utf8"));
  const byTitle = new Map();
  const byExact = new Map();
  for (const b of raw.books || []) {
    if (!b?.title) continue;
    const auth = String(b.author || "").trim();
    byExact.set(bookKey(b.title, auth), b);
    const tk = normKeyPart(b.title);
    if (!byTitle.has(tk)) byTitle.set(tk, []);
    byTitle.get(tk).push(b);
  }
  return { byTitle, byExact };
}

function canonicalAuthor(title, author, canon) {
  const t = String(title || "").trim();
  const a = String(author || "").trim();
  if (!t) return a;
  const ex = canon.byExact.get(bookKey(t, a));
  if (ex?.author) return ex.author;
  const list = canon.byTitle.get(normKeyPart(t));
  if (!list?.length) return a;
  if (a) {
    for (const row of list) {
      if (normKeyPart(row.author).includes(normKeyPart(a)) || normKeyPart(a).includes(normKeyPart(row.author))) {
        return row.author || a;
      }
    }
  }
  if (list.length === 1 && list[0].author) return list[0].author;
  return a;
}

const HOME_POPULAR = [
  { title: "Harry Potter and the Sorcerer's Stone", author: "J. K. Rowling" },
  { title: "The Hobbit", author: "J. R. R. Tolkien" },
  { title: "Charlotte's Web", author: "E. B. White" },
  { title: "The Girl Who Drank the Moon", author: "Kelly Barnhill" },
  { title: "Fablehaven", author: "Brandon Mull" },
  { title: "The Lion, the Witch and the Wardrobe", author: "C. S. Lewis" },
  { title: "Ameena's Ramadan Diary", author: "Sara Kabil" },
  { title: "Where the Wild Things Are", author: "Maurice Sendak" },
  { title: "The Berenstain Bears and the Messy Room", author: "Stan and Jan Berenstain" },
  { title: "Fortunately, the Milk", author: "Neil Gaiman" },
  { title: "Ramona and Her Father", author: "Beverly Cleary" },
  { title: "Spirit Animals", author: "Scholastic" },
  { title: "Chronicles of Prydain", author: "Lloyd Alexander" },
  { title: "Artemis Fowl", author: "Eoin Colfer" },
  { title: "Green Deen", author: "Ibrahim Abdul-Matin" },
  { title: "To Kill a Mockingbird", author: "Harper Lee" },
  { title: "Pax", author: "Sara Pennypacker" },
  { title: "The Lorax", author: "Dr. Seuss" },
  { title: "Guess How Much I Love You", author: "Sam McBratney" },
  { title: "Winnie-the-Pooh", author: "A. A. Milne" },
  { title: "Matilda", author: "Roald Dahl" },
  { title: "Echo Mountain", author: "Lauren Wolk" },
  { title: "Pay Attention, Carter Jones", author: "Gary D. Schmidt" },
];

const g = {};

function loadScript(rel) {
  let code = fs.readFileSync(path.join(root, rel), "utf8");
  code = code.replace(/typeof window !== ["']undefined["'] \? window : (?:this|globalThis)/g, "global");
  code = code.replace(/globalThis/g, "global");
  vm.runInNewContext(code, { global: g });
  return g;
}

function normKeyPart(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'");
}

function bookKey(title, author) {
  return normKeyPart(title) + "|" + normKeyPart(author);
}

function shelfAuthorFor(title, author, Data, VS, canon) {
  let a = canonicalAuthor(title, author, canon);
  if (!a && VS?.resolveImplicitAuthor) a = VS.resolveImplicitAuthor(title, "") || "";
  if (!a && Data?.uniqueAuthorForHandVettedTitle) {
    a = Data.uniqueAuthorForHandVettedTitle(title) || "";
  }
  if (!a && Data?.canonicalBook) {
    const c = Data.canonicalBook(title, "");
    if (c?.author) a = c.author;
  }
  return a;
}

function hasOwnerShelfNote(title, author, Cur, VS, canon) {
  const auth = shelfAuthorFor(title, author, null, VS, canon);
  if (VS?.resolveHandVetHint?.(title, auth)) return true;
  if (!Cur) return false;
  if (Cur.verifiedCleanMatch?.(title, auth)) return true;
  if (Cur.userDiscretionParkedMatch?.(title, auth)) return true;
  if (Cur.match?.(title, auth)) return true;
  if (Cur.deityComfortMatch?.(title, auth)) return true;
  if (Cur.parentNoteMatch?.(title, auth)) return true;
  return false;
}

function main() {
  loadScript("halalit/www/halalit-suggests-data.js");
  loadScript("halalit/www/halalit-bookquest-age-ratings.js");
  const Cur = loadScript("halalit/www/halalit-curated-shelf-warnings.js").HalalitCuratedShelfWarnings;
  loadScript("halalit/www/halalit-family-shelf-policy.js");
  const VS = loadScript("halalit/www/halalit-bookcheck-vet-source.js").HalalitBookcheckVetSource;
  const Data = g.HalalitSuggestsData;
  const Age = g.HalalitBookquestAgeRatings;
  const BAND = Data.BAND;
  const canon = loadCanonicalMap();
  const popularKeys = new Set(HOME_POPULAR.map((p) => bookKey(p.title, p.author)));

  const seen = new Set();
  const books = [];

  function push(title, author, ageBand, popular) {
    const auth = shelfAuthorFor(title, author, Data, VS, canon);
    if (!hasOwnerShelfNote(title, author, Cur, VS, canon)) return;
    const displayTitle = title;
    let displayAuthor = auth || author || "";
    if (Data?.canonicalBook) {
      const c = Data.canonicalBook(displayTitle, displayAuthor);
      if (c?.title) {
        displayAuthor = c.author || displayAuthor;
      }
    }
    const key = bookKey(displayTitle, displayAuthor);
    if (seen.has(key)) return;
    seen.add(key);
    let band = ageBand;
    if (!band && Age?.contentBand) band = Age.contentBand(null, displayTitle, displayAuthor);
    if (!band) band = BAND.older_child_young_teen;
    books.push({
      title: displayTitle,
      author: displayAuthor,
      ageBand: band,
      popular: !!popular,
      coverUrl: "",
    });
  }

  for (const p of HOME_POPULAR) {
    push(p.title, p.author, null, true);
  }

  const pool = Data.flattenPool();
  for (const row of pool) {
    const key = bookKey(row.title, row.author);
    if (popularKeys.has(key)) continue;
    push(row.title, row.author, row.ageBand, false);
  }

  books.sort((a, b) => {
    if (a.popular !== b.popular) return a.popular ? -1 : 1;
    return a.title.localeCompare(b.title);
  });

  const body = `/**
 * Halalit — home page shelf rows only (not Book Wander). Regenerate: node halalit/scripts/build-home-shelf-data.mjs
 * coverUrl filled by: node halalit/scripts/build-home-cover-art.mjs
 */
(function (global) {
  var BAND = {
    young_child: "young_child",
    older_child_young_teen: "older_child_young_teen",
    older_teen_adult: "older_teen_adult",
  };
  var BOOKS = ${JSON.stringify(books, null, 2)};
  global.HalalitHomeShelfData = { BAND: BAND, books: BOOKS };
})(typeof window !== "undefined" ? window : this);
`;
  fs.writeFileSync(outPath, body);
  process.stderr.write(`Wrote ${outPath} (${books.length} home shelf books)\\n`);
}

main();