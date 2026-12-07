/*
 * test_ledger_scroll.js — 📒 the Ledger keeps its scroll place on a tap (her report 2026-12-05: "on the ledger, when you click, it
 * jumps back to the top"). house.js LEDGERVIEW lgDraw removes #lg-pop and inserts a fresh one, so its inner box (max-height:88vh;
 * overflow:auto) began at scrollTop 0 after every tap (give back, ✖ take off, swaps, drops, hello ✕, ⚙ rules, …). Now a redraw of
 * the SAME view (same kid, day or week, same chore) goes through index.html KEEPSCROLL keepScroll("#lg-pop>div", …); another kid,
 * day, week or chore (lgGo / ltGo / ltAll with a change) and a fresh open (lgShow) start at the top.
 * The LEDGERVIEW block is cut out of THIS tree's house.js and KEEPSCROLL out of index.html, run with a made-up DOM (each insert makes
 * a NEW pop-up and box at scrollTop 0, as a browser does), LASTTURNS' own ltGo / ltAll lines, and a stub lgHTML (the pop-up's markup is the real one's shape: checked
 * against house.js below). Kids are made up (kid_a, kid_b).
 * Control: the same checks on house.js with the fix taken back out IN MEMORY (lgDraw as it was; lgShow and ltGo without lgAt="") — the
 * same-view checks must fail there. No git. Writes nothing.
 * run: node test_ledger_scroll.js
 */
"use strict";
const fs = require("fs"), path = require("path");
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } };
const HJS = fs.readFileSync(path.join(__dirname, "house.js"), "utf8"), IDX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b); if (i < 0 || j < 0 || s.split(a).length !== 2) throw new Error("test_ledger_scroll: cannot cut " + a); return s.slice(i, j); };
const LV = cut(HJS, "// LEDGERVIEW_START", "// LEDGERVIEW_END"), KS = cut(IDX, "// KEEPSCROLL_START", "// KEEPSCROLL_END");
// LASTTURNS' two ways in and out of the one-chore view, this tree's own lines (the card's tap ltGo, "Show everything ›" ltAll)
const line = (re, label) => { const m = HJS.match(re); if (!m || HJS.split(m[0]).length !== 2) throw new Error("test_ledger_scroll: cannot find " + label); return m[0]; };
const LT_GO = line(/^function ltGo\(id\)\{[^\n]*$/m, "ltGo"), LT_ALL = line(/^function ltAll\(\)\{[^\n]*$/m, "ltAll");

// the real pop-up's first child is the scrolling box keepScroll reads ("#lg-pop>div"), in the ordinary view and the one-chore view
// (ltTop cuts the top from lgHTML, so the same markup)
ok("lgHTML: #lg-pop's first child <div> is the overflow:auto box", /<div id="lg-pop"[^>]*>'\s*\n\s*\+'<div onclick="event\.stopPropagation\(\)" style="[^"]*max-height:88vh;overflow:auto/.test(LV));
ok("the one-chore view (ltHTML) is drawn by the same lgDraw from lgHTML's own top (ltTop)", /function ltTop\(\)\{[^\n]*o=lgHTML\(\)/.test(HJS) && /const _lt=\(typeof ltHTML==="function"\)\?ltHTML\(\):""; if\(_lt\) return _lt;/.test(LV));

function world(lvSrc, withHelper, ltGoSrc) {
  const W = { pops: [], cur: null, inserts: 0, scrolledTo: [] };
  const mkPop = () => { const p = { id: "lg-pop", box: { scrollTop: 0 }, gone: false, remove() { this.gone = true; if (W.cur === this) W.cur = null; } }; return p; };
  const document = {
    getElementById(id) { return id === "lg-pop" ? W.cur : null; },
    querySelector(sel) { return sel === "#lg-pop>div" && W.cur ? W.cur.box : null; },
    body: { insertAdjacentHTML(where, html) { if (where !== "beforeend" || html.indexOf('id="lg-pop"') < 0) throw new Error("bad insert"); const p = mkPop(); W.pops.push(p); W.cur = p; W.inserts++; } }
  };
  const window = { pageXOffset: 0, pageYOffset: 120, scrollTo(x, y) { W.scrolledTo.push([x, y]); } };
  const env = { document: document, window: window, SL_KIDS: ["kid_a", "kid_b"], momHere: () => true, _kioskD: () => false,
    DAYS_ALL: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"], _todayDay: "wednesday", _rtPos: i => i };
  const names = Object.keys(env);
  const body = (withHelper ? KS : "") + "\n" + lvSrc + "\n"
    + "lgHTML=function(){ return '<div id=\"lg-pop\"><div style=\"max-height:88vh;overflow:auto\">'+lgKid+'|'+lgOff+'|'+lgWeek+'</div></div>'; };\n"
    + "var ltSel=''; function ltOk(){ return true; } function ltTurns(){ return [1]; } function hhJobs(){ return {c1:{who:'kid_a'},c2:{who:'kid_a'}}; }\n"
    + ltGoSrc + "\n" + LT_ALL + "\n"
    + "return { draw:function(){ lgDraw(); }, show:function(){ lgShow(); }, go:function(k,o,w){ lgGo(k,o,w); }, close:function(){ lgClose(); },"
    + " chore:function(id){ ltGo(id); }, all:function(){ ltAll(); },"
    + " st:function(){ return {kid:lgKid,off:lgOff,week:lgWeek}; } };";
  const api = new Function(...names, body)(...names.map(n => env[n]));
  api.W = W; api.box = () => W.cur ? W.cur.box.scrollTop : null; api.scroll = n => { W.cur.box.scrollTop = n; };
  return api;
}

function checks(lvSrc, ltGoSrc) {
  const R = {}, A = world(lvSrc, true, ltGoSrc);
  A.show(); R.showTop = A.box() === 0 && A.st().kid === "kid_a";
  A.scroll(400); const p1 = A.W.cur; A.draw();
  R.newBox = A.W.cur !== p1 && p1.gone && A.W.inserts === 2;          // really removed and re-inserted (as the app does)
  R.sameKeeps = A.box() === 400;                                       // a tap that redraws the same view (give back, ✖, rules, hello ✕ …)
  A.draw(); A.draw(); R.sameKeeps3 = A.box() === 400;                  // and again, tap after tap
  R.windowKept = A.W.scrolledTo.length === 0;                          // the page did not move, so keepScroll leaves it alone
  A.go("kid_a"); R.sameKidKeeps = A.box() === 400;                     // lgGo to the kid already shown = same view
  A.go("kid_b"); R.kidTop = A.box() === 0 && A.st().kid === "kid_b";   // another kid → top
  A.scroll(250); A.draw(); R.kidThenKeeps = A.box() === 250;
  A.go("", -1, 0); R.dayTop = A.box() === 0 && A.st().off === -1;     // Yesterday → top
  A.scroll(90); A.go("", -1, 0); R.sameDayKeeps = A.box() === 90;      // the chip of the day already shown = same view
  A.go("", 0, 1); R.weekTop = A.box() === 0 && A.st().week === true;   // This week → top
  A.scroll(300); A.draw(); R.weekKeeps = A.box() === 300;
  A.show(); R.reshowTop = A.box() === 0;                               // lgShow while open: a fresh open → top
  A.scroll(500); A.chore("c1"); R.choreTop = A.box() === 0;            // ltGo: the one-chore view → top
  A.scroll(60); A.draw(); R.choreKeeps = A.box() === 60;               // a tap inside the one-chore view keeps
  A.chore("c2"); R.otherChoreTop = A.box() === 0;                      // another chore → top
  A.scroll(40); A.chore("c2"); R.sameChoreAgainTop = A.box() === 0;    // the card's tap again (a fresh open of the chore) → top
  A.scroll(70); A.all(); R.allTop = A.box() === 0;                     // "Show everything ›" → top
  A.scroll(80); A.close(); A.show(); R.closedReopenTop = A.box() === 0; // ✕ then 📒 again → top
  // index.html missing keepScroll (a stale cached page): the ledger still draws, plainly
  const B = world(lvSrc, false, ltGoSrc); B.show(); B.scroll(400); B.draw(); R.noHelperDraws = B.W.inserts === 2 && B.box() === 0;
  return R;
}

const NOW = checks(LV, LT_GO);
Object.keys(NOW).forEach(k => ok("this tree: " + k, NOW[k] === true));

// ── control: the fix taken back out in memory ──
const FIXED = LV.slice(LV.indexOf("// 📜 KEEPSCROLL (her report 2026-12-05"), LV.indexOf("function lgClose(){"));
const nF = LV.split(FIXED).length - 1, nS = LV.split('lgWeek=false; lgAt=""; lgDraw(); }').length - 1;
ok("control: the fix is found exactly once (lgDraw block, lgShow's lgAt)", nF === 1 && nS === 1 && FIXED.length > 0, [nF, nS]);
const BEFORE = LV.replace(FIXED, () => 'function lgDraw(){ lgClose(); document.body.insertAdjacentHTML("beforeend",lgHTML()); }\n')
  .replace('lgWeek=false; lgAt=""; lgDraw(); }', () => "lgWeek=false; lgDraw(); }");
const nG = LT_GO.split('ltSel=id; lgAt=""; lgDraw(); }').length - 1;
ok("control: ltGo's lgAt is found exactly once", nG === 1, nG);
const OLD = checks(BEFORE, LT_GO.replace('ltSel=id; lgAt=""; lgDraw(); }', () => "ltSel=id; lgDraw(); }"));
ok("control: before the fix, a same-view redraw jumps to the top (sameKeeps fails)", OLD.sameKeeps === false);
ok("control: before the fix, tap after tap jumps (sameKeeps3 fails)", OLD.sameKeeps3 === false);
ok("control: before the fix, a tap in the one-chore view jumps (choreKeeps fails)", OLD.choreKeeps === false);
ok("control: the moves to another view start at the top either way", OLD.kidTop && OLD.dayTop && OLD.weekTop && OLD.choreTop && OLD.allTop && OLD.reshowTop);

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
