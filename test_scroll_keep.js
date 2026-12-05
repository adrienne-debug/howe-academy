/*
 * test_scroll_keep.js — 📜 KEEPSCROLL guard (her report 2026-12-05: "on the ledger, when you click, it jumps back to the top", and her
 * ask for "something you could put as a reminder throughout everything to make sure that that is checked and fixed anytime these
 * lists and stuff are added"). The rule is in CLAUDE.md; the helper is index.html KEEPSCROLL (keepScroll(sel, drawFn)).
 *
 * The scan: the served app files (index.html's inline scripts + every app *.js; not test_*, vendor-*, *_measure.js). A REDRAW OF A
 * SCROLLING BOX is a place in a named function that writes HTML holding a box styled overflow:auto / overflow-y:auto / overflow:scroll
 * / overflow-y:scroll — the written HTML has the style itself, or calls a function whose own body has it (one level), or is a plain
 * variable in a function whose body has it or calls such a function — and that either
 *   · replaces it: `.innerHTML=` / `.outerHTML=` (not +=), or
 *   · re-inserts it: `insertAdjacentHTML(` / `appendChild(` in a function that also removes (`.remove()` / `removeChild(` in its
 *     own body, or in a function it calls).
 * Such a place KEEPS its scroll if its innermost named function mentions `keepScroll` or `scrollTop`.
 * Every place that does not keep it today is on ALLOWLIST (file + function, one line each): each is Mom's call to fix, one at a
 * time. The test FAILS when a new place appears (fix it with keepScroll — never by adding it here) and when an allowlisted place no
 * longer shows up (take its line out, so the list only shrinks).
 * A heuristic, not a parser: it skips strings, comments and regex literals by a small tokenizer, and follows calls one level.
 * Control: house.js with the ledger's fix taken back out IN MEMORY (lgDraw as it was before 2026-12-05) must be flagged.
 * No git, no origin/main. Writes nothing.
 * run: node test_scroll_keep.js
 */
"use strict";
const fs = require("fs"), path = require("path");
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 1500) + ")" : "")); } };

// ── every place that redraws a scrolling box without keeping its place today (2026-12-05). Fix one only with her yes; then take its line out.
const ALLOWLIST = [
  // a pop-up or sheet that tap-redraws itself (most likely to jump the way the 📒 Ledger did)
  "bookset.js bksRender",            // 📚 book sheet (⚙ About this book) redrawn
  "classes.js cpmShowPaint",         // class show slides (← → , Show the answer, ＋ review list)
  "eic.js panel",                    // ✏️ Editor in Chief panel
  "house.js holListRender",          // 🎄 Holiday list pop-up
  "house.js tripTravRender",         // 🧳 What travels? pop-up
  "index.html _popPaint",            // a kid's pop-up list (🙋 Waiting for your yes · ✓ Yes)
  "index.html _rlAlPaint",           // 🎧 Who listened? reading-log dialog
  "index.html _rlRotPaint",          // reading log "Log today's reading" dialog
  "index.html _unitEditOverlay",     // unit card editor dialog
  "index.html _unitPicsOverlay",     // 🖼 Pictures from Wikipedia dialog
  "index.html adRender",             // 🎉 after-drill "work out the ones we missed" pop-up
  "index.html frPanelPaint",         // 🎰 On-time spins panel (repainted by renderAll)
  "index.html gameRulesRender",      // a game's rules panel
  "index.html helperGivePopRender",  // helper "give a Mom card" pop-up
  "index.html helpersPopRender",     // 🙋 Helpers pop-up (Approve)
  "index.html mpHandRender",         // 🎉 "have fun with the ones we missed" hand-off
  "index.html mpRender",             // missed-practice game panel
  "index.html msStatsOpen",          // 📊 sprint stats pop-up
  "index.html nbChkRender",          // notebook check (✓ Right / ✗ Wrong per answer)
  "index.html nbtTodayRender",       // today's notebook pages view
  "index.html pdRender",             // deck go-over (✓ Went over it per card, All ✓)
  "index.html prRender",             // activities/PDF panel (Save activities, remove PDF)
  "index.html pwRender",             // 📸 page reader (‹ Back · Next ›)
  "index.html stRender",             // spelling test panel (🔊 Say it, 👁 Show the word)
  "index.html uadPaint",             // unit activity sheet (repainted by renderAll)
  "index.html wwRender",             // 🏋️ Word Workout panel
  // an opener that removes the old one and draws fresh: jumps only if it is called again while open
  "bookset.js bksOpen",              // 📚 book sheet opened
  "bookset.js bksPickOpen",          // 📚 page picker in a book
  "eic.js iowaStart",                // Iowa practice test
  "index.html _unitPlanOverlay",     // unit plan dialog (Delete · Cancel)
  "index.html hrAskOpen",            // 🙋 What do you need help with?
  "index.html hrPopMaybe",           // 🙋 Help now pop-up
  "index.html msgPanel",             // message-to-Mom panel
  "index.html nbtShow",              // notebook viewer (with ANSWER KEY)
  "index.html picMoveCheckOpen",     // 🖼 Check the copies
  "index.html unitBatchAdd",         // add cards to a unit in a batch
  "index.html wbOpen",               // workbook page viewer (📖 RULES · ANSWER KEY)
  "index.html wbPanelOpen",          // 📕 Workbooks panel
  "index.html wnOpen",               // What's new panel
  "index.html wsOpen",               // questions-for-Mom panel
  "play.js plOpenSheet",             // School Room 💡 Things to try sheet
  // a whole page redraw: the page's own place is kept by _preserveUI; a scrolling strip inside it restarts
  "index.html renderDadsDay",        // 👨 Dad's Day page
  "index.html renderKitchen",        // 🍽 Kitchen page
  "index.html renderMomsDay",        // Mom's Day page
];

const OVF = /overflow(-y)?\s*:\s*(auto|scroll)/;

// Blank out strings, comments and regex literals (same length, newlines kept) so braces and names can be found; keep a copy of the
// string contents separately (the overflow style lives inside strings).
function codeOnly(src) {
  const out = src.split(""); let i = 0, n = src.length, prev = "";
  const blank = (a, b) => { for (let k = a; k < b; k++) if (out[k] !== "\n") out[k] = " "; };
  const regexOk = () => { if (!prev) return true; if (/[(,=:[!&|?{};+\-*%<>~^]/.test(prev)) return true;
    const m = src.slice(Math.max(0, i - 24), i).match(/([A-Za-z_$][\w$]*)\s*$/); return !!(m && /^(return|typeof|case|in|of|delete|void|throw|new|else|do)$/.test(m[1])); };
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === "/" && d === "/") { const e = src.indexOf("\n", i); const j = e < 0 ? n : e; blank(i, j); i = j; continue; }
    if (c === "/" && d === "*") { const e = src.indexOf("*/", i + 2); const j = e < 0 ? n : e + 2; blank(i, j); i = j; continue; }
    if (c === "'" || c === '"' || c === "`") { let j = i + 1;
      while (j < n && src[j] !== c) { if (src[j] === "\\") j++; else if (c !== "`" && src[j] === "\n") break; j++; }
      blank(i + 1, Math.min(j, n)); i = j + 1; prev = c; continue; }
    if (c === "/" && regexOk()) { let j = i + 1, cls = false;
      while (j < n && src[j] !== "\n") { if (src[j] === "\\") { j += 2; continue; } if (src[j] === "[") cls = true; else if (src[j] === "]") cls = false; else if (src[j] === "/" && !cls) break; j++; }
      if (j < n && src[j] === "/") { blank(i + 1, j); i = j + 1; prev = "/"; continue; } }
    if (!/\s/.test(c)) prev = c; i++;
  }
  return out.join("");
}
function matchClose(code, open) { const o = code[open], cl = o === "{" ? "}" : o === "(" ? ")" : "]"; let dep = 0;
  for (let k = open; k < code.length; k++) { if (code[k] === o) dep++; else if (code[k] === cl) { dep--; if (!dep) return k; } } return -1; }

// Named functions of one source: {name, a, b} (a = "function", b = the closing brace)
function functionsOf(src, code) { const F = [], re = /\bfunction\s+([A-Za-z_$][\w$]*)\s*\(/g; let m;
  while ((m = re.exec(code))) { const p = matchClose(code, m.index + m[0].length - 1); if (p < 0) continue; const ob = code.indexOf("{", p); if (ob < 0) continue;
    const cb = matchClose(code, ob); if (cb < 0) continue; F.push({ name: m[1], a: m.index, b: cb }); }
  return F; }

// scan(files): files = [{file, src}] → [{file, fn, how}] of places that redraw a scrolling box without keeping its place
function scan(files) {
  const units = files.map(f => { const code = codeOnly(f.src); return { file: f.file, src: f.src, code: code, F: functionsOf(f.src, code) }; });
  const byName = Object.create(null); units.forEach(u => u.F.forEach(fn => { const body = u.src.slice(fn.a, fn.b + 1); (byName[fn.name] = byName[fn.name] || []).push({ ovf: OVF.test(body), rm: /\.remove\(\)|removeChild\(/.test(u.code.slice(fn.a, fn.b + 1)) }); }));
  const callsWith = (codeTxt, key) => { const re = /([A-Za-z_$][\w$]*)\s*\(/g; let m; while ((m = re.exec(codeTxt))) { const L = byName[m[1]]; if (L && L.some(x => x[key])) return true; } return false; };
  const hits = [];
  units.forEach(u => {
    const re = /\.(innerHTML|outerHTML)\s*=(?!=)|\binsertAdjacentHTML\s*\(|\bappendChild\s*\(/g; let m;
    while ((m = re.exec(u.code))) {
      if (/HTML\s*=$/.test(m[0]) && u.code[m.index - 1] === "+") continue;
      const at = m.index; let inner = null; u.F.forEach(fn => { if (fn.a <= at && at <= fn.b && (!inner || fn.a >= inner.a)) inner = fn; }); if (!inner) continue;
      const bodySrc = u.src.slice(inner.a, inner.b + 1), bodyCode = u.code.slice(inner.a, inner.b + 1);
      let aS, aC; if (m[0].slice(-1) === "(") { const cl = matchClose(u.code, at + m[0].length - 1); aS = u.src.slice(at + m[0].length, cl); aC = u.code.slice(at + m[0].length, cl); }
      else { let j = at + m[0].length, dep = 0; while (j < u.code.length) { const c = u.code[j]; if ("([{".indexOf(c) >= 0) dep++; else if (")]}".indexOf(c) >= 0) { if (!dep) break; dep--; } else if ((c === ";" || c === "\n" || c === ",") && !dep) break; j++; }
        aS = u.src.slice(at + m[0].length, j); aC = u.code.slice(at + m[0].length, j); }
      const bare = /^\s*[A-Za-z_$][\w$]*\s*$/.test(aC);
      const scroller = OVF.test(aS) || callsWith(aC, "ovf") || (bare && (OVF.test(bodySrc) || callsWith(bodyCode, "ovf")));
      if (!scroller) continue;
      const replace = /HTML\s*=$/.test(m[0]);
      const removes = /\.remove\(\)|removeChild\(/.test(bodyCode) || callsWith(bodyCode, "rm");
      if (!replace && !removes) continue;   // a first open, not a redraw
      if (/keepScroll|scrollTop/.test(bodyCode)) continue;
      hits.push({ file: u.file, fn: inner.name, how: replace ? m[1] + "=" : m[0].replace(/\s*\($/, "") + " after a remove" });
    }
  });
  return hits;
}
const keyOf = h => h.file + " " + h.fn;

// ── the served app files ──
const D = __dirname;
const idx = fs.readFileSync(path.join(D, "index.html"), "utf8");
const inlineScripts = []; idx.replace(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi, (all, body) => { inlineScripts.push(body); return all; });
const appJs = fs.readdirSync(D).filter(f => /\.js$/.test(f) && !/^test_/.test(f) && !/^vendor-/.test(f) && !/_measure\.js$/.test(f)).sort();
const files = [{ file: "index.html", src: inlineScripts.join("\n;\n") }].concat(appJs.map(f => ({ file: f, src: fs.readFileSync(path.join(D, f), "utf8") })));
console.log("(scanning index.html's " + inlineScripts.length + " inline scripts + " + appJs.length + " app .js files)");

const hits = scan(files), keys = Array.from(new Set(hits.map(keyOf))).sort();
if (process.env.SK_LIST) { keys.forEach(k => console.log("LIST " + k + "  [" + hits.filter(h => keyOf(h) === k).map(h => h.how).join(", ") + "]")); }
const allow = new Set(ALLOWLIST);
const fresh = keys.filter(k => !allow.has(k));
ok("no NEW redraw of a scrolling box without keepScroll/scrollTop (fix it with keepScroll — CLAUDE.md; never add it to ALLOWLIST)", fresh.length === 0, fresh);
const stale = ALLOWLIST.filter(k => keys.indexOf(k) < 0);
ok("every ALLOWLIST line still redraws without keeping its place (fixed? take its line out)", stale.length === 0, stale);
ok("ALLOWLIST has no repeats", new Set(ALLOWLIST).size === ALLOWLIST.length);
ok("the 📒 Ledger (house.js lgDraw) keeps its place and is NOT on the allowlist", !allow.has("house.js lgDraw") && keys.indexOf("house.js lgDraw") < 0, keys.filter(k => /lgDraw/.test(k)));

// ── the helper is there, old-iPad safe, no listener, no timer ──
const ks = idx.slice(idx.indexOf("// KEEPSCROLL_START"), idx.indexOf("// KEEPSCROLL_END"));
ok("index.html KEEPSCROLL block defines keepScroll(sel,drawFn) once", idx.split("// KEEPSCROLL_START").length === 2 && /function keepScroll\(sel,drawFn\)\{/.test(ks));
ok("keepScroll adds no listener, timer or async", !/addEventListener|setTimeout|setInterval|requestAnimationFrame|async|await|Promise/.test(ks.replace(/^\/\/.*$/mg, "")));
ok("keepScroll is old-iPad syntax (no ?. ?? .at( replaceAll)", !/\?\.|\?\?|\.at\(|replaceAll/.test(ks.replace(/^\/\/.*$/mg, "")));
ok("keepScroll is defined before house.js could load (the main script, not a lazy file)", ks.length > 0 && inlineScripts.some(s => s.indexOf("function keepScroll(") >= 0));

// ── control: the ledger as it was (the fix taken out in memory) is caught ──
const HJS = fs.readFileSync(path.join(D, "house.js"), "utf8");
const FIXED = HJS.slice(HJS.indexOf("// 📜 KEEPSCROLL (her report 2026-12-05"), HJS.indexOf("function lgClose(){"));
const n1 = HJS.split(FIXED).length - 1;
ok("control: the fixed lgDraw block is found exactly once in house.js", n1 === 1 && FIXED.length > 0, n1);
const OLD = HJS.replace(FIXED, () => 'function lgDraw(){ lgClose(); document.body.insertAdjacentHTML("beforeend",lgHTML()); }\n');
const cHits = scan(files.map(f => f.file === "house.js" ? { file: f.file, src: OLD } : f)).map(keyOf);
ok("control: house.js lgDraw as it was before the fix IS flagged", cHits.indexOf("house.js lgDraw") >= 0, cHits.filter(k => /house\.js/.test(k)));
ok("control: nothing else changes with it (only lgDraw is added)", JSON.stringify(Array.from(new Set(cHits)).filter(k => k !== "house.js lgDraw").sort()) === JSON.stringify(keys), Array.from(new Set(cHits)).filter(k => keys.indexOf(k) < 0));
// and a made-up new pop-up that redraws plainly is caught; the same one through keepScroll is not
const NEWPOP = 'function zzHTML(){ return \'<div id="zz-pop"><div style="max-height:80vh;overflow-y:auto">\'+zzRows()+\'</div></div>\'; }\n'
  + 'function zzClose(){ const o=document.getElementById("zz-pop"); if(o) o.remove(); }\n';
const plain = NEWPOP + 'function zzDraw(){ zzClose(); document.body.insertAdjacentHTML("beforeend",zzHTML()); }\n';
const kept = NEWPOP + 'function zzDraw(){ keepScroll("#zz-pop>div",function(){ zzClose(); document.body.insertAdjacentHTML("beforeend",zzHTML()); }); }\n';
const sheet = 'function zzSheet(){ document.getElementById("zz-sheet").innerHTML=\'<div style="overflow:auto;max-height:70vh">\'+zzRows()+\'</div>\'; }\n';
ok("control: a new pop-up redrawn plainly is flagged", scan([{ file: "zz.js", src: plain }]).map(keyOf).indexOf("zz.js zzDraw") >= 0);
ok("control: the same pop-up through keepScroll is not", scan([{ file: "zz.js", src: kept }]).length === 0, scan([{ file: "zz.js", src: kept }]));
ok("control: a sheet whose innerHTML is replaced with a scrolling box is flagged", scan([{ file: "zz.js", src: sheet }]).map(keyOf).indexOf("zz.js zzSheet") >= 0);
ok("control: a first open (insert, nothing removed) is not a redraw", scan([{ file: "zz.js", src: NEWPOP + 'function zzOpen(){ document.body.insertAdjacentHTML("beforeend",zzHTML()); }\n' }]).length === 0);

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
