// CHOREREMOVE taken out of index.html / house.js / health.js: "the app before", for test_chore_remove.js and for tests that rebuild an
// older main. noRm(html) takes the drawn Remove buttons out of a page, for tests that compare today's screens with a pinned commit.
"use strict";
const swap = (s, a, b, l) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("chore_remove_out: " + l + " found " + n + "×"); return s.replace(a, () => b); };
function cut(s) {
  s = s.replace(/^\/\/ CHOREREMOVE_START[^\n]*\n[\s\S]*?^\/\/ CHOREREMOVE_END\n/m, "");
  s = s.replace(/^[ \t]*\/\*CREMOVE\*\/(?:(?!\/\*CREMOVE_\*\/)[^\n])*\/\*CREMOVE_\*\/\n/gm, "");                       // a whole line
  s = s.replace(/'\+\/\*CREMOVE\*\/(?:(?!\/\*CREMOVE_\*\/)[\s\S])*?\+\/\*CREMOVE_\*\/'/g, "");                          // inside one string
  return s.replace(/\/\*CREMOVE\*\/(?:(?!\/\*CREMOVE_\*\/)[\s\S])*?\/\*CREMOVE_\*\//g, "");
}
function outIndex(s) {
  s = require("./grown_skip_out.js").out(s);   // GROWNSKIP is newer and sits beside the button: out first
  if (s.indexOf("// CHOREREMOVE_START") < 0) return s;
  s = swap(s, 'retire:["🚫","Removed","#64748b"]', 'retire:["🚫","Retire","#64748b"]', "HH_VERDICTS");
  s = swap(s, "rotates between kids. Tap ✕ Remove first, then delete it.'", "rotates between kids — 🚫 Retire it first (that hands its turn on), then delete it.'", "hhDeleteForGood");
  s = swap(s, "' ✕ Remove = off the list.", "' Retire = off the list.", "the takeover card");
  s = cut(s); if (/CREMOVE|CHOREREMOVE|chorePutBack|choreRemove|\b(chx[A-Z][A-Za-z]*)\(/.test(s)) throw new Error("chore_remove_out: something of CHOREREMOVE is left in index.html"); return s;
}
function outHouse(s) {
  if (s.indexOf("/*CREMOVE*/") < 0) return s;
  s = swap(s, "_hhChip(/*CREMOVE*/'Removed'/*CREMOVE_*/,", "_hhChip('Retired',", "the card's chip");
  s = swap(s, "To stop offering it, tap ✕ Remove on its card.", "To stop offering it, 🚫 Retire it.", "hgCan");
  s = swap(s, "'🙌 Removed, so it is not in Up for Grabs.", "'🙌 Retired, so it is not in Up for Grabs.", "hgWho");
  s = cut(s); if (/CREMOVE|chxActBtn/.test(s)) throw new Error("chore_remove_out: something of CHOREREMOVE is left in house.js"); return s;
}
function outHealth(s) { if (s.indexOf("/*CREMOVE*/") < 0) return s; return cut(swap(s, "_hhChip('Removed',", "_hhChip('Retired',", "the health card's chip")); }
// the buttons, the row's wrap and the "Removed today" line, as raw HTML or inside JSON
const noRm = h => String(h).replace(/<button data-rm=\\?"1\\?"[\s\S]*?>Remove<\\?\/button>/g, "").replace(/(<div style=\\?"display:flex;)flex-wrap:wrap;(align-items:center;gap:(?:9px;padding:7px 9px|8px;padding:6px 2px))/g, "$1$2").replace(/flex:1 1 1[23]0px;min-width:0/g, "flex:1;min-width:0");
// first(): from here on this process reads index.html, house.js and health.js without CHOREREMOVE. For a test that compares today's app with a
// pinned commit, or rebuilds one: it keeps checking its own change as it was built, and test_chore_remove.js checks the Remove button.
function first() {
  const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, ".."), read = fs.readFileSync, kept = {};
  const OUT = { "index.html": outIndex, "house.js": outHouse, "health.js": outHealth };
  fs.readFileSync = function (f, o) { const b = typeof f === "string" && path.dirname(path.resolve(f)) === ROOT ? path.basename(f) : ""; if (!OUT[b]) return read.apply(fs, arguments);
    const s = kept[b] = kept[b] || OUT[b](read.call(fs, f, "utf8")), enc = typeof o === "string" ? o : o && o.encoding; return enc ? s : Buffer.from(s, "utf8"); };
}
module.exports = { out: outIndex, outIndex, outHouse, outHealth, noRm, first, controlChain: "2026-12-29v" };   // newest: its hooks sit on lines older changes made
