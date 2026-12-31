/**
 * Shared title + author resolution from halalit-canonical-books.json.
 * Used by publish, home shelf build, and cover bake.
 */
import fs from "fs";

export function normPart(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function bookKey(title, author) {
  return `${normPart(title)}|${normPart(author)}`;
}

export function authorTokens(author) {
  return normPart(author)
    .split(" ")
    .filter((w) => w.length >= 2);
}

export function authorsMatch(want, have) {
  const q = normPart(want);
  const h = normPart(have);
  if (!q || !h) return !q && !h;
  if (q === h) return true;
  if (h.includes(q) || q.includes(h)) return true;
  const qLast = authorTokens(want).pop() || "";
  const hLast = authorTokens(have).pop() || "";
  return qLast.length >= 3 && qLast === hLast;
}

export function createIndex(books) {
  const byExact = new Map();
  const byTitle = new Map();
  const byAlsoTitle = new Map();
  for (const b of books || []) {
    if (!b?.title) continue;
    const auth = String(b.author || "").trim();
    byExact.set(bookKey(b.title, auth), b);
    const tk = normPart(b.title);
    if (!byTitle.has(tk)) byTitle.set(tk, []);
    byTitle.get(tk).push(b);
    for (const alt of b.alsoTitles || []) {
      const ak = normPart(alt);
      if (!ak) continue;
      if (!byAlsoTitle.has(ak)) byAlsoTitle.set(ak, []);
      byAlsoTitle.get(ak).push(b);
    }
  }
  return { books, byExact, byTitle, byAlsoTitle };
}

export function loadCanonicalIndex(jsonPath) {
  const raw = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  return createIndex(raw.books || []);
}

function uniqueBooks(list) {
  const out = [];
  const seen = new Set();
  for (const b of list) {
    const id = b.id || bookKey(b.title, b.author);
    if (seen.has(id)) continue;
    seen.add(id);
    out.push(b);
  }
  return out;
}

function candidatesForTitle(index, title) {
  const tk = normPart(title);
  return uniqueBooks([...(index.byTitle.get(tk) || []), ...(index.byAlsoTitle.get(tk) || [])]);
}

/**
 * Resolve to canonical record when possible. Preserves displayTitle (input title).
 */
export function resolveIdentity(index, title, author) {
  const displayTitle = String(title || "").trim();
  const inputAuthor = String(author || "").trim();
  if (!displayTitle) {
    return { displayTitle: "", author: inputAuthor, ambiguous: false, book: null };
  }

  const exact = index.byExact.get(bookKey(displayTitle, inputAuthor));
  if (exact) {
    return {
      displayTitle,
      title: exact.title,
      author: exact.author || inputAuthor,
      ambiguous: false,
      book: exact,
    };
  }

  const candidates = candidatesForTitle(index, displayTitle);
  if (!candidates.length) {
    return { displayTitle, title: displayTitle, author: inputAuthor, ambiguous: false, book: null };
  }

  if (inputAuthor) {
    const matched = candidates.filter((b) => authorsMatch(inputAuthor, b.author));
    if (matched.length === 1) {
      const b = matched[0];
      return { displayTitle, title: b.title, author: b.author || inputAuthor, ambiguous: false, book: b };
    }
    if (matched.length > 1) {
      return { displayTitle, title: displayTitle, author: inputAuthor, ambiguous: true, book: null };
    }
  }

  if (candidates.length === 1) {
    const b = candidates[0];
    return { displayTitle, title: b.title, author: b.author || inputAuthor, ambiguous: false, book: b };
  }

  return { displayTitle, title: displayTitle, author: inputAuthor, ambiguous: true, book: null };
}

export function coverBakeHintsFromBook(book) {
  if (!book) return null;
  return {
    matchTitle: book.title,
    matchAuthor: book.author || "",
    searchTitle: book.searchTitle || book.title,
    searchAuthor: book.searchAuthor ?? book.author,
    preferCoverI: book.preferCoverI,
    preferIsbns: book.preferIsbns,
    coverUrl: book.coverUrl,
  };
}