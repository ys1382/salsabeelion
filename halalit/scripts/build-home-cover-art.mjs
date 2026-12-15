#!/usr/bin/env node
/**
 * Build halalit-home-cover-art.js — baked Open Library cover URLs for home shelves.
 * Run from repo root: node halalit/scripts/build-home-cover-art.mjs
 */
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "../..");
const suggestsPath = path.join(root, "halalit/www/halalit-suggests-data.js");
const pinsPath = path.join(root, "halalit/www/halalit-catalog-pins.js");
const outPath = path.join(root, "halalit/www/halalit-home-cover-art.js");

function normKey(title, author) {
  return `${String(title || "")
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()}|${String(author || "")
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()}`;
}

function loadPool() {
  const code = fs.readFileSync(suggestsPath, "utf8").replace(/globalThis/g, "global");
  const sandbox = { global: {} };
  vm.runInNewContext(code, sandbox);
  const Data = sandbox.global.HalalitSuggestsData;
  if (!Data || typeof Data.flattenPool !== "function") throw new Error("flattenPool missing");
  return Data.flattenPool();
}

function loadPinFilter() {
  const code = fs.readFileSync(pinsPath, "utf8").replace(/globalThis/g, "global");
  const sandbox = { global: {} };
  vm.runInNewContext(code, sandbox);
  return sandbox.global.HalalitCatalogPins;
}

function titleScore(q, c) {
  const qn = normKey(q, "").split("|")[0];
  const cn = normKey(c, "").split("|")[0];
  if (!qn || !cn) return 0;
  if (cn === qn) return 100;
  if (cn.includes(qn) || qn.includes(cn)) return 84;
  const qw = qn.split(" ").filter(Boolean);
  const cw = new Set(cn.split(" ").filter(Boolean));
  let hit = 0;
  for (const w of qw) if (cw.has(w)) hit++;
  return qw.length ? (hit / qw.length) * 72 : 0;
}

function authorScore(qAuthor, doc) {
  const q = normKey("", qAuthor).split("|")[1];
  if (!q) return 0;
  const names = doc.author_name || [];
  let best = 0;
  for (const n of names) {
    const a = normKey("", n).split("|")[1];
    if (!a) continue;
    if (a === q) best = Math.max(best, 100);
    else if (a.includes(q) || q.includes(a)) best = Math.max(best, 86);
  }
  return best;
}

function newestCatalogYear(doc, Pins) {
  if (Pins?.newestCatalogYear) return Pins.newestCatalogYear(doc);
  const py = doc?.publish_year;
  if (Array.isArray(py) && py.length) {
    let max = 0;
    for (const y of py) {
      if (typeof y === "number" && y > 0 && y < 3000 && y > max) max = y;
    }
    if (max) return max;
  }
  const y = doc?.first_publish_year;
  return typeof y === "number" && y > 0 && y < 3000 ? y : 0;
}

async function coverUrlIsPlaceholder(url) {
  try {
    const res = await fetch(url, { method: "HEAD" });
    const len = parseInt(res.headers.get("content-length") || "0", 10);
    const ct = (res.headers.get("content-type") || "").toLowerCase();
    if (!res.ok) return true;
    if (ct.includes("gif") && len < 500) return true;
    if (len > 0 && len < 500) return true;
    return false;
  } catch {
    return true;
  }
}

function coverUrlFromDoc(doc, size) {
  if (!doc) return "";
  const suffix = size === "L" ? "-L.jpg" : "-M.jpg";
  if (doc.cover_i != null && doc.cover_i === doc.cover_i) {
    return `https://covers.openlibrary.org/b/id/${doc.cover_i}${suffix}`;
  }
  const isbns = doc.isbn || [];
  for (const raw of isbns) {
    const isbn = String(raw).replace(/[^0-9Xx]/g, "");
    if (isbn.length === 10 || isbn.length === 13) {
      return `https://covers.openlibrary.org/b/isbn/${isbn}${suffix}`;
    }
  }
  return "";
}

const JUNK_DOC_TITLE_RE =
  /\bmagazine\b|\bjournal\b|\bcompanion\b|\bmuggle\b|\bcritical\b|\banalysis\s+of\b|\bcollector\b|\bessay\b|\bstudy\s+guide\b/i;

function rankDocs(docs, title, author, Pins) {
  let list = docs.slice();
  let pinnedFirst = null;
  if (Pins?.filterCatalogDocs) {
    const pack = Pins.filterCatalogDocs(list, title, author);
    list = pack.docs || list;
    if (pack.pinned && list[0]) pinnedFirst = list[0];
  }
  const scored = [];
  const seen = new Set();
  for (const d of list) {
    const rawT = String(d.title || "");
    if (JUNK_DOC_TITLE_RE.test(rawT)) continue;
    if (!coverUrlFromDoc(d, "M")) continue;
    const k = String(d.key || "");
    if (k && seen.has(k)) continue;
    if (k) seen.add(k);
    const ts = titleScore(title, d.title);
    const as = authorScore(author, d);
    const score = ts + as * 0.35;
    const y = newestCatalogYear(d, Pins);
    scored.push({ d, score, y });
  }
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.y - a.y;
  });
  const out = [];
  if (pinnedFirst) out.push(pinnedFirst);
  for (const row of scored) {
    if (pinnedFirst && row.d === pinnedFirst) continue;
    if (row.score >= 65 || !out.length) out.push(row.d);
  }
  for (const row of scored) {
    if (!out.includes(row.d)) out.push(row.d);
  }
  return out;
}

async function resolveCoverUrl(docs, title, author, Pins) {
  const candidates = rankDocs(docs, title, author, Pins);
  for (const picked of candidates) {
    const url = coverUrlFromDoc(picked, "L");
    if (url && !(await coverUrlIsPlaceholder(url))) return url;
  }
  return "";
}

async function fetchDocs(title, author) {
  const params = new URLSearchParams();
  params.set("limit", "20");
  params.set("fields", "key,title,author_name,cover_i,isbn,first_publish_year,publish_year,edition_count");
  params.set("title", title);
  if (author) params.set("author", author);
  const url = `https://openlibrary.org/search.json?${params}`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = await res.json();
  return data.docs || [];
}

const POPULAR = [
  { title: "Harry Potter and the Sorcerer's Stone", author: "J. K. Rowling" },
  { title: "The Hobbit", author: "J. R. R. Tolkien" },
  { title: "The Lion, the Witch and the Wardrobe", author: "C. S. Lewis" },
  { title: "Ameena's Ramadan Diary", author: "Sara Kabil" },
  { title: "Artemis Fowl", author: "Eoin Colfer" },
];

async function main() {
  const Pins = loadPinFilter();
  const pool = loadPool();
  const seen = new Set();
  const books = [];
  for (const row of [...POPULAR, ...pool]) {
    const k = normKey(row.title, row.author);
    if (seen.has(k)) continue;
    seen.add(k);
    books.push(row);
  }

  const urls = {};
  for (let i = 0; i < books.length; i++) {
    const b = books[i];
    const k = normKey(b.title, b.author);
    process.stderr.write(`[${i + 1}/${books.length}] ${b.title}\n`);
    try {
      const docs = await fetchDocs(b.title, b.author);
      let url = await resolveCoverUrl(docs, b.title, b.author, Pins);
      if (!url) {
        const fallback = `https://covers.openlibrary.org/b/title/${encodeURIComponent(b.title)}-L.jpg`;
        if (!(await coverUrlIsPlaceholder(fallback))) url = fallback;
        else url = fallback;
      }
      urls[k] = url;
    } catch {
      urls[k] =
        `https://covers.openlibrary.org/b/title/${encodeURIComponent(b.title)}-L.jpg`;
    }
    await new Promise((r) => setTimeout(r, 120));
  }

  const body = `/**
 * Halalit — baked home shelf cover URLs (regenerate: node halalit/scripts/build-home-cover-art.mjs).
 */
(function (global) {
  function normPart(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }
  function bookKey(title, author) {
    return normPart(title) + "|" + normPart(author);
  }
  var URLS = ${JSON.stringify(urls, null, 2)};
  function urlFor(title, author) {
    var k = bookKey(title, author);
    return URLS[k] || "";
  }
  global.HalalitHomeCoverArt = { bookKey: bookKey, urlFor: urlFor, URLS: URLS };
})(typeof window !== "undefined" ? window : this);
`;
  fs.writeFileSync(outPath, body);
  process.stderr.write(`Wrote ${outPath} (${Object.keys(urls).length} covers)\\n`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});