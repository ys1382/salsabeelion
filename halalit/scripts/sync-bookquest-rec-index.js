#!/usr/bin/env node
/**
 * Regenerate halalit-bookquest-rec-index.js from play.html REC_VARIANTS.
 * Run from repo root: node halalit/scripts/sync-bookquest-rec-index.js
 */
const fs = require("fs");
const path = require("path");

const playPath = path.join(__dirname, "../www/play.html");
const outPath = path.join(__dirname, "../www/halalit-bookquest-rec-index.js");

const html = fs.readFileSync(playPath, "utf8");
const m = html.match(/const REC_VARIANTS = (\{[\s\S]*?\n      \});\n\n      function effectiveScores/);
if (!m) {
  console.error("Could not find REC_VARIANTS in play.html");
  process.exit(1);
}
// eslint-disable-next-line no-eval
const obj = eval("(" + m[1] + ")");

const seen = new Set();
const out = [];

function parsePlain(tp) {
  if (!tp) return null;
  const s = String(tp).trim();
  const idx = s.lastIndexOf(" by ");
  if (idx < 1) return { title: s, author: "" };
  return { title: s.slice(0, idx).trim(), author: s.slice(idx + 4).trim() };
}

function jsStr(s) {
  return JSON.stringify(String(s || ""));
}

Object.keys(obj).forEach(function (bucket) {
  (obj[bucket] || []).forEach(function (entry) {
    var t;
    var a;
    if (entry.title) {
      t = entry.title;
      a = entry.author || "";
    } else {
      var p = parsePlain(entry.titlePlain);
      if (!p) return;
      t = p.title;
      a = p.author;
    }
    var key = (t + "\n" + a).toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ title: t, author: a });
  });
});

out.sort(function (a, b) {
  return a.title.localeCompare(b.title);
});

var lines = [
  "/** Book Quest REC_VARIANTS titles — generated from play.html; re-run scripts/sync-bookquest-rec-index.js after REC edits. */",
  "(function (global) {",
  "  var TITLES = [",
];
for (var i = 0; i < out.length; i++) {
  lines.push(
    "    { title: " + jsStr(out[i].title) + ", author: " + jsStr(out[i].author) + " },"
  );
}
lines.push("  ];");
lines.push("  global.HalalitBookQuestRecIndex = { TITLES: TITLES };");
lines.push('})(typeof window !== "undefined" ? window : global);');
lines.push("");

fs.writeFileSync(outPath, lines.join("\n"));
console.log("Wrote " + out.length + " titles to " + outPath);