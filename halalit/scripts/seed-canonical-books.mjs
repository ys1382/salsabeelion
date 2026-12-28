#!/usr/bin/env node
/**
 * Seed halalit/halalit-canonical-books.json from Book Links starter + home popular list.
 * Run: node halalit/scripts/seed-canonical-books.mjs
 * Merge (not wipe): keeps existing rows and amazonUrl / ol hints; adds missing titles.
 */
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const jsonPath = path.join(root, "halalit-canonical-books.json");
const linksPath = path.join(root, "www/halalit-book-links-list.js");
const affiliatePath = path.join(root, "www/halalit-amazon-affiliate.js");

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

function bookKey(title, author) {
  return `${normKey(title)}|${normKey(author)}`;
}

function slugId(title, author) {
  const slug = `${title}-${author}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 72);
  return slug || "book";
}

function loadBookLinkPairs() {
  const code = fs.readFileSync(linksPath, "utf8");
  const pairs = [];
  for (const block of ["KIDS", "MORE"]) {
    const re = new RegExp(`var ${block} = \\[([\\s\\S]*?)\\];`);
    const m = code.match(re);
    if (!m) continue;
    const inner = m[1];
    const rowRe = /\[\s*"([^"]*)"\s*,\s*"([^"]*)"\s*\]/g;
    let row;
    while ((row = rowRe.exec(inner))) {
      pairs.push({ title: row[1], author: row[2] });
    }
  }
  return pairs;
}

function loadAffiliateUrls() {
  const code = fs.readFileSync(affiliatePath, "utf8");
  const entries = [];
  const chunkRe = /\{\s*titleRe:\s*(\/[^;]+?\/[a-z]*)\s*,([\s\S]*?)\}/g;
  let m;
  while ((m = chunkRe.exec(code))) {
    const titleReSrc = m[1];
    const rest = m[2];
    const urlM = rest.match(/url:\s*"([^"]+)"/);
    const authorM = rest.match(/authorRe:\s*(\/[^,]+?\/[a-z]*)/);
    if (!urlM) continue;
    let titlePat = titleReSrc;
    try {
      const inner = titleReSrc.replace(/^\/|\/[a-z]*$/g, "").replace(/\\b/g, "");
      titlePat = inner;
    } catch {
      /* keep raw */
    }
    entries.push({
      titleNeedle: titlePat.replace(/\\./g, ".").replace(/\(\?\!/g, "").slice(0, 80),
      authorRe: authorM ? authorM[1] : null,
      url: urlM[1],
    });
  }
  return entries;
}

function affiliateFor(title, author) {
  const t = normKey(title);
  const a = normKey(author);
  for (const e of loadAffiliateUrls()) {
    let hit = t.includes(normKey(e.titleNeedle.replace(/\\[a-z]/gi, "")));
    if (!hit && e.titleNeedle.includes("are you my mother") && t.includes("are you my mother")) hit = true;
    if (!hit) continue;
    if (e.authorRe && a) {
      const needle = e.authorRe.replace(/^\/|\/[a-z]*$/g, "");
      const parts = needle.split("|").map((p) => p.replace(/\\/g, ""));
      if (!parts.some((p) => a.includes(normKey(p)))) continue;
    }
    return e.url;
  }
  if (t.includes("are you my mother") && a.includes("eastman")) {
    return "https://link.amazon/B0fn3GMDN";
  }
  return "";
}

function main() {
  let existing = { version: 1, books: [] };
  if (fs.existsSync(jsonPath)) {
    existing = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  }
  const byKey = new Map();
  for (const b of existing.books || []) {
    if (!b || !b.title) continue;
    byKey.set(bookKey(b.title, b.author || ""), b);
  }

  const incoming = [...loadBookLinkPairs(), ...HOME_POPULAR];
  for (const row of incoming) {
    if (!row.title) continue;
    const author = String(row.author || "").trim();
    const key = bookKey(row.title, author);
    if (byKey.has(key)) continue;
    const amazonUrl = affiliateFor(row.title, author);
    byKey.set(key, {
      id: slugId(row.title, author),
      title: row.title,
      author,
      ...(amazonUrl ? { amazonUrl } : {}),
    });
  }

  const books = [...byKey.values()].sort((a, b) =>
    a.title.localeCompare(b.title),
  );
  const out = { version: 1, updated: new Date().toISOString().slice(0, 10), books };
  fs.writeFileSync(jsonPath, JSON.stringify(out, null, 2) + "\n");
  process.stderr.write(`Wrote ${jsonPath} (${books.length} books)\n`);
}

main();