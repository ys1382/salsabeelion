#!/usr/bin/env node
/**
 * Build halalit-home-cover-art.js + bulk catalog pins (Open Library covers).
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
const outCoverPath = path.join(root, "halalit/www/halalit-home-cover-art.js");
const homeShelfPath = path.join(root, "halalit/www/halalit-home-shelf-data.js");
const aliasesPath = path.join(root, "halalit/scripts/cover-bake-aliases.json");

function loadAliases() {
  const raw = JSON.parse(fs.readFileSync(aliasesPath, "utf8"));
  const byKey = new Map();
  for (const row of raw) {
    byKey.set(normKeyTitleAuthor(row.matchTitle, row.matchAuthor || ""), row);
  }
  return byKey;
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

function normKey(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function normKeyTitleAuthor(title, author) {
  return `${normKey(title)}|${normKey(author)}`;
}

function loadPool() {
  const code = fs.readFileSync(suggestsPath, "utf8").replace(/globalThis/g, "global");
  const sandbox = { global: {} };
  vm.runInNewContext(code, sandbox);
  const Data = sandbox.global.HalalitSuggestsData;
  if (!Data || typeof Data.flattenPool !== "function") throw new Error("flattenPool missing");
  return Data.flattenPool();
}

function loadHomeShelfBooks() {
  if (!fs.existsSync(homeShelfPath)) return null;
  let code = fs.readFileSync(homeShelfPath, "utf8");
  code = code.replace(/typeof window !== "undefined" \? window : this/g, "global");
  const sandbox = { global: {} };
  vm.runInNewContext(code, sandbox);
  const rows = sandbox.global.HalalitHomeShelfData?.books;
  if (!rows || !rows.length) return null;
  return rows.map((b) => ({ title: b.title, author: b.author || "", shelfRow: b }));
}

function writeHomeShelfWithCoverUrls(shelfRows, urls) {
  const books = shelfRows.map((row) => {
    const k = normKeyTitleAuthor(row.title, row.author);
    const coverUrl = urls[k] || row.coverUrl || "";
    return {
      title: row.title,
      author: row.author || "",
      ageBand: row.ageBand,
      popular: !!row.popular,
      coverUrl,
    };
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
  fs.writeFileSync(homeShelfPath, body);
}

function loadManualPinQueries() {
  const manual = fs.readFileSync(pinsPath, "utf8").split("/* AUTO-PINS-START")[0];
  const set = new Set();
  const re = /queryExactNorm:\s*"([^"]+)"/g;
  let m;
  while ((m = re.exec(manual))) set.add(m[1]);
  return set;
}

function titleScore(q, c) {
  const qn = normKey(q);
  const cn = normKey(c);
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
  const q = normKey(qAuthor);
  if (!q) return 0;
  const names = doc.author_name || [];
  let best = 0;
  for (const n of names) {
    const a = normKey(n);
    if (!a) continue;
    if (a === q) best = Math.max(best, 100);
    else if (a.includes(q) || q.includes(a)) best = Math.max(best, 86);
  }
  return best;
}

function normalizeOlTitle(doc) {
  let t = doc?.title;
  if (Array.isArray(t)) t = t[0];
  return String(t || "").trim();
}

function authorNeedle(author) {
  const parts = normKey(author).split(" ").filter((w) => w.length >= 3);
  if (!parts.length) return normKey(author).split(" ")[0] || "x";
  return parts[parts.length - 1];
}

function pinIdFromQuery(qn) {
  const slug = qn.replace(/\s+/g, "-").slice(0, 48);
  return `auto-${slug}`;
}

async function coverUrlIsPlaceholder(url) {
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: { Range: "bytes=0-8191" },
    });
    if (!res.ok) return true;
    const chunk = await res.arrayBuffer();
    const n = chunk.byteLength;
    if (n < 500) return true;
    const ct = (res.headers.get("content-type") || "").toLowerCase();
    if (ct.includes("gif")) {
      const head = new Uint8Array(chunk.slice(0, 16));
      const tinyGif = n < 1200;
      if (tinyGif) return true;
      return head[0] === 0x47 && head[1] === 0x49 && n < 8000;
    }
    if (n < 6000) return true;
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

function rankDocs(docs, title, author) {
  const list = docs.slice();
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
    if (author && as < 50) continue;
    const score = ts + as * 0.35;
    scored.push({ d, score });
  }
  scored.sort((a, b) => b.score - a.score);
  const out = [];
  for (const row of scored) {
    if (row.score >= 65 || !out.length) out.push(row.d);
  }
  for (const row of scored) {
    if (!out.includes(row.d)) out.push(row.d);
  }
  return out;
}

async function resolvePickedDoc(docs, title, author) {
  const candidates = rankDocs(docs, title, author);
  for (const picked of candidates) {
    const url = coverUrlFromDoc(picked, "L");
    if (url && !(await coverUrlIsPlaceholder(url))) return { doc: picked, url };
  }
  return { doc: candidates[0] || null, url: "" };
}

async function fetchDocs(title, author) {
  const params = new URLSearchParams();
  params.set("limit", "20");
  params.set(
    "fields",
    "key,title,author_name,cover_i,isbn,first_publish_year,publish_year,edition_count",
  );
  params.set("title", title);
  if (author) params.set("author", author);
  const url = `https://openlibrary.org/search.json?${params}`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = await res.json();
  return data.docs || [];
}

async function fetchDocsQ(q) {
  const params = new URLSearchParams();
  params.set("limit", "12");
  params.set(
    "fields",
    "key,title,author_name,cover_i,isbn,first_publish_year,publish_year,edition_count",
  );
  params.set("q", q);
  const res = await fetch(`https://openlibrary.org/search.json?${params}`);
  if (!res.ok) return [];
  const data = await res.json();
  return data.docs || [];
}

async function fetchDocsForBook(b, aliases) {
  const alias = aliases.get(normKeyTitleAuthor(b.title, b.author || ""));
  if (alias?.preferCoverI != null) {
    const direct = `https://covers.openlibrary.org/b/id/${alias.preferCoverI}-L.jpg`;
    if (!(await coverUrlIsPlaceholder(direct))) {
      return {
        docs: [
          {
            title: alias.searchTitle || b.title,
            author_name: [alias.searchAuthor || b.author].filter(Boolean),
            cover_i: alias.preferCoverI,
          },
        ],
        picked: {
          title: alias.searchTitle || b.title,
          author_name: [alias.searchAuthor || b.author].filter(Boolean),
          cover_i: alias.preferCoverI,
        },
        url: direct,
      };
    }
  }
  const searchTitle = alias?.searchTitle || b.title;
  const searchAuthor = alias?.searchAuthor ?? b.author;
  let docs = await fetchDocs(searchTitle, searchAuthor);
  if (!docs.length && alias?.searchQ) docs = await fetchDocsQ(alias.searchQ);
  if (!docs.length) docs = await fetchDocsQ(`${b.title} ${b.author || ""}`.trim());
  let { doc: picked, url } = await resolvePickedDoc(docs, searchTitle, searchAuthor || b.author);
  if (!url && alias?.preferCoverI != null) {
    const direct = `https://covers.openlibrary.org/b/id/${alias.preferCoverI}-L.jpg`;
    if (!(await coverUrlIsPlaceholder(direct))) {
      url = direct;
      picked =
        picked ||
        ({
          title: alias.searchTitle || b.title,
          author_name: [alias.searchAuthor || b.author].filter(Boolean),
          cover_i: alias.preferCoverI,
        });
    }
  }
  return { docs, picked, url };
}

function formatPin(pin) {
  const lines = ["    {"];
  lines.push(`      id: ${JSON.stringify(pin.id)},`);
  lines.push(`      queryExactNorm: ${JSON.stringify(pin.queryExactNorm)},`);
  lines.push(`      docTitleExactNorm: ${JSON.stringify(pin.docTitleExactNorm)},`);
  lines.push(`      authorNeedle: ${JSON.stringify(pin.authorNeedle)},`);
  if (pin.preferIsbns?.length) {
    lines.push(`      preferIsbns: ${JSON.stringify(pin.preferIsbns)},`);
  }
  if (pin.preferCoverI != null) {
    lines.push(`      preferCoverI: ${pin.preferCoverI},`);
  }
  lines.push("    },");
  return lines.join("\n");
}

function spliceAutoPins(pinsSource, autoBlock) {
  const start = "/* AUTO-PINS-START";
  const end = "/* AUTO-PINS-END */";
  const i0 = pinsSource.indexOf(start);
  const i1 = pinsSource.indexOf(end);
  if (i0 === -1 || i1 === -1) throw new Error("AUTO-PINS markers missing in halalit-catalog-pins.js");
  const before = pinsSource.slice(0, i0);
  const after = pinsSource.slice(i1);
  return (
    before +
    start +
      " — regenerate: node halalit/scripts/build-home-cover-art.mjs */\n" +
      autoBlock +
    after
  );
}

async function main() {
  const aliases = loadAliases();
  const manualQueries = loadManualPinQueries();
  const pool = loadPool();
  const homeShelf = loadHomeShelfBooks();
  const seen = new Set();
  const books = [];
  const shelfRowsForWrite = [];
  const bakeSource = homeShelf
    ? homeShelf.map((h) => {
        shelfRowsForWrite.push(h.shelfRow);
        return { title: h.title, author: h.author };
      })
    : [...HOME_POPULAR, ...pool];
  for (const row of bakeSource) {
    const k = normKeyTitleAuthor(row.title, row.author);
    if (seen.has(k)) continue;
    seen.add(k);
    books.push(row);
  }

  const pinSource = [];
  const pinSeen = new Set();
  for (const row of [...HOME_POPULAR, ...pool]) {
    const k = normKeyTitleAuthor(row.title, row.author);
    if (pinSeen.has(k)) continue;
    pinSeen.add(k);
    pinSource.push(row);
  }

  const urls = {};
  const autoPins = [];

  for (let i = 0; i < books.length; i++) {
    const b = books[i];
    const k = normKeyTitleAuthor(b.title, b.author);
    const qn = normKey(b.title);
    process.stderr.write(`[${i + 1}/${books.length}] ${b.title}\n`);
    try {
      const pack = await fetchDocsForBook(b, aliases);
      const picked = pack.picked;
      let url = pack.url;
      if (!url && !String(b.author || "").trim()) {
        const fallback = `https://covers.openlibrary.org/b/title/${encodeURIComponent(b.title)}-L.jpg`;
        if (!(await coverUrlIsPlaceholder(fallback))) url = fallback;
      }
      if (url) urls[k] = url;

      if (!manualQueries.has(qn)) {
        const docTitle = picked ? normKey(normalizeOlTitle(picked)) : qn;
        const pin = {
          id: pinIdFromQuery(qn),
          queryExactNorm: qn,
          docTitleExactNorm: docTitle || qn,
          authorNeedle: authorNeedle(b.author),
        };
        if (picked && picked.cover_i != null && picked.cover_i === picked.cover_i) {
          pin.preferCoverI = picked.cover_i;
        } else {
          const idMatch = String(url).match(/\/b\/id\/(\d+)/);
          if (idMatch) pin.preferCoverI = parseInt(idMatch[1], 10);
        }
        if (picked) {
          const isbns = (picked.isbn || [])
            .map((x) => String(x).replace(/[^0-9Xx]/g, ""))
            .filter((x) => x.length === 10 || x.length === 13)
            .slice(0, 3);
          if (isbns.length) pin.preferIsbns = isbns;
        }
        autoPins.push(pin);
      }
    } catch {
      /* Do not guess by title only when author is set — short titles (e.g. Pax) hit wrong books. */
    }
    await new Promise((r) => setTimeout(r, 120));
  }

  const coverBody = `/**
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
`;
  fs.writeFileSync(outCoverPath, coverBody);

  if (homeShelf && shelfRowsForWrite.length) {
    writeHomeShelfWithCoverUrls(shelfRowsForWrite, urls);
    process.stderr.write(`Updated ${homeShelfPath} with coverUrl on each row\\n`);
  }

  const autoBlock = autoPins.map((p) => formatPin(p)).join("\n");
  const pinsSource = fs.readFileSync(pinsPath, "utf8");
  fs.writeFileSync(pinsPath, spliceAutoPins(pinsSource, autoBlock));

  process.stderr.write(
    `Wrote ${outCoverPath} (${Object.keys(urls).length} covers), ${autoPins.length} auto pins\\n`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});