#!/usr/bin/env node
/**
 * Build halalit-home-cover-art.js + bulk catalog pins (Open Library covers).
 * Run from repo root: node halalit/scripts/build-home-cover-art.mjs
 */
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";
import { coverBakeHintsFromBook } from "./canonical-book-identity.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "../..");
const suggestsPath = path.join(root, "halalit/www/halalit-suggests-data.js");
const pinsPath = path.join(root, "halalit/www/halalit-catalog-pins.js");
const outCoverPath = path.join(root, "halalit/www/halalit-home-cover-art.js");
const homeShelfPath = path.join(root, "halalit/www/halalit-home-shelf-data.js");
const aliasesPath = path.join(root, "halalit/scripts/cover-bake-aliases.json");
const canonicalPath = path.join(root, "halalit/halalit-canonical-books.json");

function loadAliases() {
  const raw = JSON.parse(fs.readFileSync(aliasesPath, "utf8"));
  const byKey = new Map();
  for (const row of raw) {
    byKey.set(normKeyTitleAuthor(row.matchTitle, row.matchAuthor || ""), row);
  }
  augmentAliasesFromCanonical(byKey);
  return byKey;
}

function mergeAliasRow(prev, hints) {
  if (!hints) return prev;
  return {
    matchTitle: hints.matchTitle,
    matchAuthor: hints.matchAuthor || "",
    searchTitle: hints.searchTitle || prev.searchTitle || hints.matchTitle,
    searchAuthor: hints.searchAuthor ?? prev.searchAuthor ?? hints.matchAuthor,
    preferCoverI: hints.preferCoverI ?? prev.preferCoverI,
    preferIsbns: hints.preferIsbns || prev.preferIsbns,
    coverUrl: hints.coverUrl || prev.coverUrl,
    searchQ: prev.searchQ,
  };
}

function augmentAliasesFromCanonical(byKey) {
  if (!fs.existsSync(canonicalPath)) return;
  const raw = JSON.parse(fs.readFileSync(canonicalPath, "utf8"));
  for (const b of raw.books || []) {
    if (!b?.title) continue;
    const hints = coverBakeHintsFromBook(b);
    const keys = [[b.title, b.author || ""]];
    for (const alt of b.alsoTitles || []) keys.push([alt, b.author || ""]);
    for (const [title, author] of keys) {
      const k = normKeyTitleAuthor(title, author);
      const prev = byKey.get(k) || {};
      byKey.set(k, mergeAliasRow(prev, { ...hints, matchTitle: title, matchAuthor: author }));
    }
  }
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

function writeHomeShelfWithCoverUrls(shelfRows, urls, fallbackByKey) {
  const books = shelfRows.map((row) => {
    const k = normKeyTitleAuthor(row.title, row.author);
    const list = fallbackByKey[k] || (urls[k] ? [urls[k]] : row.coverUrlFallbacks || []);
    const coverUrl = urls[k] || row.coverUrl || list[0] || "";
    const coverUrlFallbacks = list.length ? list : coverUrl ? [coverUrl] : [];
    return {
      title: row.title,
      author: row.author || "",
      ageBand: row.ageBand,
      popular: !!row.popular,
      coverUrl,
      coverUrlFallbacks,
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

function titleSearchVariants(title) {
  const t = String(title || "").trim();
  const out = [];
  const seen = new Set();
  function add(s) {
    const x = String(s || "").trim();
    if (!x || seen.has(x.toLowerCase())) return;
    seen.add(x.toLowerCase());
    out.push(x);
  }
  add(t);
  add(t.replace(/^the\s+/i, ""));
  const beforeColon = t.split(/[:\u2014-]/)[0].trim();
  add(beforeColon);
  add(beforeColon.replace(/^the\s+/i, ""));
  return out;
}

function titleScore(q, c) {
  const qn = normKey(q);
  const cn = normKey(c);
  if (!qn || !cn) return 0;
  if (cn === qn) return 100;
  const qStem = normKey(String(q).split(/[:\u2014-]/)[0].trim());
  const cStem = normKey(String(c).split(/[:\u2014-]/)[0].trim());
  if (qStem && cStem && (cStem === qStem || cStem.includes(qStem) || qStem.includes(cStem))) return 92;
  if (cn.includes(qn) || qn.includes(cn)) return 84;
  const qw = qn.split(" ").filter(Boolean);
  const cw = new Set(cn.split(" ").filter(Boolean));
  let hit = 0;
  for (const w of qw) if (cw.has(w)) hit++;
  return qw.length ? (hit / qw.length) * 72 : 0;
}

function authorTokens(author) {
  return normKey(author)
    .split(" ")
    .filter((w) => w.length >= 2);
}

function authorScore(qAuthor, doc) {
  const q = normKey(qAuthor);
  if (!q) return 0;
  const qTok = authorTokens(qAuthor);
  const qLast = qTok[qTok.length - 1] || "";
  const names = doc.author_name || [];
  let best = 0;
  for (const n of names) {
    const a = normKey(n);
    if (!a) continue;
    if (a === q) best = Math.max(best, 100);
    else if (a.includes(q) || q.includes(a)) best = Math.max(best, 86);
    else if (qLast.length >= 3) {
      const nTok = authorTokens(n);
      const nLast = nTok[nTok.length - 1] || "";
      if (nLast === qLast) best = Math.max(best, 88);
    }
  }
  return best;
}

function olAuthorForSearch(author) {
  const a = String(author || "").trim();
  if (!a) return "";
  if (/\b[A-Za-z]\.(?:\s*[A-Za-z]\.)*\s*\S/.test(a)) {
    const last = authorNeedle(a);
    if (last && last.length >= 3) return last;
  }
  return a;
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
    let res = await fetch(url, {
      method: "GET",
      headers: { Range: "bytes=0-16383" },
    });
    let chunk = await res.arrayBuffer();
    if ((!res.ok || chunk.byteLength < 80) && res.status !== 206) {
      res = await fetch(url, { method: "GET" });
      chunk = await res.arrayBuffer();
    }
    if (!res.ok) return true;
    const n = chunk.byteLength;
    if (n < 80) return true;
    const ct = (res.headers.get("content-type") || "").toLowerCase();
    const head = new Uint8Array(chunk.slice(0, 12));
    const isGif = head[0] === 0x47 && head[1] === 0x49 && head[2] === 0x46;
    if (ct.includes("gif") || isGif) return n < 1200;
    if (n < 2500) return true;
    return false;
  } catch {
    return true;
  }
}

function cleanIsbn(raw) {
  return String(raw || "").replace(/[^0-9Xx]/g, "");
}

function isbnEnglishMarketScore(isbn) {
  const s = cleanIsbn(isbn);
  if (s.length !== 10 && s.length !== 13) return -999;
  if (s.length === 13) {
    if (s.startsWith("9784")) return -90;
    if (s.startsWith("978754") || s.startsWith("978750") || s.startsWith("978755")) return -85;
    if (s.startsWith("978605") || s.startsWith("978602")) return -70;
    if (s.startsWith("978838") || s.startsWith("978837") || s.startsWith("978836")) return -55;
    if (s.startsWith("978849") || s.startsWith("978842")) return -45;
  }
  if (/^(9780|9781)/.test(s) || /^0\d{9}/.test(s)) return 35;
  if (/^(054|043|006|133|978054|978043|978006|978133)/.test(s)) return 42;
  return 0;
}

function isbnsForCover(doc) {
  const raw = doc?.isbn || [];
  if (!raw.length) return [];
  const stable = [];
  const stableSet = new Set();
  for (const r of raw) {
    const c = cleanIsbn(r);
    if (c.length !== 10 && c.length !== 13) continue;
    if (stableSet.has(c)) continue;
    stableSet.add(c);
    stable.push(c);
  }
  if (stable.length <= 1) return stable;
  if (stable.length <= 4) return stable;
  const head = stable.slice(0, 4);
  const tail = stable.slice(4).sort((a, b) => isbnEnglishMarketScore(b) - isbnEnglishMarketScore(a));
  return head.concat(tail);
}

function coverUrlCandidatesFromDoc(doc, size) {
  const suffix = size === "L" ? "-L.jpg" : "-M.jpg";
  const out = [];
  const seen = new Set();
  function add(u) {
    if (!u || seen.has(u)) return;
    seen.add(u);
    out.push(u);
  }
  for (const isbn of isbnsForCover(doc)) {
    add(`https://covers.openlibrary.org/b/isbn/${isbn}${suffix}`);
    if (size === "L") {
      add(`https://images-na.ssl-images-amazon.com/images/P/${isbn}.01.LZZZZZZZ.jpg`);
    }
  }
  if (doc?.halalitPinCoverI != null && doc.halalitPinCoverI === doc.halalitPinCoverI) {
    add(`https://covers.openlibrary.org/b/id/${doc.halalitPinCoverI}${suffix}`);
  }
  if (doc?.cover_i != null && doc.cover_i === doc.cover_i) {
    add(`https://covers.openlibrary.org/b/id/${doc.cover_i}${suffix}`);
  }
  return out;
}

function coverUrlFromDoc(doc, size) {
  const cands = coverUrlCandidatesFromDoc(doc, size);
  return cands[0] || "";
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
    const hasCover = coverUrlFromDoc(d, "M") || (d.isbn && d.isbn.length);
    if (!hasCover) continue;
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

async function firstValidCoverUrl(urls) {
  for (const url of urls) {
    if (url && !(await coverUrlIsPlaceholder(url))) return url;
  }
  return "";
}

async function resolvePickedDoc(docs, title, author) {
  const candidates = rankDocs(docs, title, author);
  for (const picked of candidates) {
    const url = await firstValidCoverUrl(coverUrlCandidatesFromDoc(picked, "L"));
    if (url) return { doc: picked, url };
  }
  return { doc: candidates[0] || null, url: "" };
}

async function resolveCoverUrlList(docs, title, author, max = 4) {
  const candidates = rankDocs(docs, title, author);
  const out = [];
  const seen = new Set();
  for (const picked of candidates) {
    for (const url of coverUrlCandidatesFromDoc(picked, "L")) {
      if (!url || seen.has(url)) continue;
      if (await coverUrlIsPlaceholder(url)) continue;
      seen.add(url);
      out.push(url);
      if (out.length >= max) return { urls: out, doc: picked };
    }
  }
  return { urls: out, doc: candidates[0] || null };
}

async function fetchDocs(title, author) {
  const params = new URLSearchParams();
  params.set("limit", "25");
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
  if (alias?.coverUrl) {
    if (!(await coverUrlIsPlaceholder(alias.coverUrl))) {
      const stub = {
        title: alias.searchTitle || b.title,
        author_name: [alias.searchAuthor || b.author].filter(Boolean),
      };
      return { docs: [stub], picked: stub, url: alias.coverUrl, urlList: [alias.coverUrl] };
    }
  }
  if (alias) {
    const directUrls = [];
    if (alias.preferCoverI != null) {
      directUrls.push(`https://covers.openlibrary.org/b/id/${alias.preferCoverI}-L.jpg`);
    }
    for (const raw of alias.preferIsbns || []) {
      const isbn = String(raw).replace(/[^0-9Xx]/g, "");
      if (isbn.length === 10 || isbn.length === 13) {
        directUrls.push(`https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg`);
      }
    }
    const directValidated = [];
    for (const u of directUrls) {
      if (u && !(await coverUrlIsPlaceholder(u))) directValidated.push(u);
    }
    const directHit = directValidated[0] || "";
    if (directHit) {
      const idMatch = directHit.match(/\/b\/id\/(\d+)/);
      const cover_i = idMatch ? parseInt(idMatch[1], 10) : alias.preferCoverI;
      const stub = {
        title: alias.searchTitle || b.title,
        author_name: [alias.searchAuthor || b.author].filter(Boolean),
        cover_i,
        isbn: alias.preferIsbns || [],
      };
      return { docs: [stub], picked: stub, url: directHit, urlList: directValidated };
    }
  }
  const searchTitle = alias?.searchTitle || b.title;
  const searchAuthor = alias?.searchAuthor ?? b.author;
  let docs = await fetchDocs(searchTitle, olAuthorForSearch(searchAuthor));
  if (!docs.length) {
    for (const variant of titleSearchVariants(searchTitle || b.title)) {
      if (variant === searchTitle) continue;
      docs = await fetchDocs(variant, olAuthorForSearch(searchAuthor));
      if (docs.length) break;
    }
  }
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
  if (!url) {
    const lastOnly = authorNeedle(b.author || searchAuthor || "");
    for (const variant of titleSearchVariants(searchTitle || b.title)) {
      const broadQ = `${variant} ${searchAuthor || b.author || ""}`.trim();
      const broadDocs = await fetchDocsQ(broadQ);
      const retry = await resolvePickedDoc(broadDocs, searchTitle, searchAuthor || b.author);
      if (retry.url) {
        picked = retry.doc;
        url = retry.url;
        docs = broadDocs.length ? broadDocs : docs;
        break;
      }
      if (!url && lastOnly) {
        const surnameDocs = await fetchDocsQ(`${variant} ${lastOnly}`.trim());
        const retry2 = await resolvePickedDoc(surnameDocs, searchTitle, searchAuthor || b.author);
        if (retry2.url) {
          picked = retry2.doc;
          url = retry2.url;
          break;
        }
      }
    }
  }
  const listPack = await resolveCoverUrlList(docs, searchTitle, searchAuthor || b.author);
  const urlList = listPack.urls.length ? listPack.urls : url ? [url] : [];
  return { docs, picked: picked || listPack.doc, url: urlList[0] || "", urlList };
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
  const fallbackByKey = {};
  const autoPins = [];

  for (let i = 0; i < books.length; i++) {
    const b = books[i];
    const k = normKeyTitleAuthor(b.title, b.author);
    const qn = normKey(b.title);
    process.stderr.write(`[${i + 1}/${books.length}] ${b.title}\n`);
    try {
      const pack = await fetchDocsForBook(b, aliases);
      const picked = pack.picked;
      let urlList = pack.urlList || (pack.url ? [pack.url] : []);
      if (!urlList.length && !String(b.author || "").trim()) {
        const fallback = `https://covers.openlibrary.org/b/title/${encodeURIComponent(b.title)}-L.jpg`;
        if (!(await coverUrlIsPlaceholder(fallback))) urlList = [fallback];
      }
      if (urlList.length) {
        urls[k] = urlList[0];
        fallbackByKey[k] = urlList;
      }
      const url = urlList[0] || "";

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
  var FALLBACKS = ${JSON.stringify(fallbackByKey, null, 2)};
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
  function urlListFor(title, author) {
    var k = bookKey(title, author);
    if (FALLBACKS[k] && FALLBACKS[k].length) return FALLBACKS[k].slice();
    var one = urlFor(title, author);
    return one ? [one] : [];
  }
  global.HalalitHomeCoverArt = {
    bookKey: bookKey,
    urlFor: urlFor,
    urlListFor: urlListFor,
    URLS: URLS,
    FALLBACKS: FALLBACKS,
  };
})(typeof window !== "undefined" ? window : this);
`;
  fs.writeFileSync(outCoverPath, coverBody);

  if (homeShelf && shelfRowsForWrite.length) {
    writeHomeShelfWithCoverUrls(shelfRowsForWrite, urls, fallbackByKey);
    process.stderr.write(`Updated ${homeShelfPath} with coverUrl on each row\\n`);
  }

  const autoBlock = autoPins.map((p) => formatPin(p)).join("\n");
  const pinsSource = fs.readFileSync(pinsPath, "utf8");
  fs.writeFileSync(pinsPath, spliceAutoPins(pinsSource, autoBlock));

  const missing = books.filter((b) => !urls[normKeyTitleAuthor(b.title, b.author)]);
  if (missing.length) {
    process.stderr.write(
      `Missing covers (${missing.length}): ${missing.map((b) => b.title).join("; ")}\\n`,
    );
  }
  process.stderr.write(
    `Wrote ${outCoverPath} (${Object.keys(urls).length} covers), ${autoPins.length} auto pins\\n`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});