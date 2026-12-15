/*
 * Node tests — 🐷 SAVCOVER: stars taken away come out of savings when spending doesn't have enough.
 * Her words 2026-12-15: "As a mom, if I take points or if dad takes points, it should pull from his savings account
 * if there's not enough", and to "Mom and Dad only, or the automatic ones too?": "Automatic ones too".
 *
 * THE APP BEFORE = this same index.html with the SAVCOVER block taken out and every tagged call undone (the exact
 * text of each is below). No git, no other commit: the control is built from the file under test, so it means the
 * same thing on the branch and after the merge.
 *   run:  node test_savings_cover.js
 */
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x) : "")); } };
const count = (s, t) => s.split(t).length - 1;

// ── the control: this tree, the change taken out ──
const G = 'typeof savCover==="function"';
const UNDO = [   // [text now, text before, how many times]
  ['  if(pts<0&&' + G + ') savCover(kid,-pts);   // 🐷 SAVCOVER\n', '', 1],
  ['  if(_bw&&!_bw.held&&_bw.amount>0&&' + G + ') savCover(kid,_bw.amount);   // 🐷 SAVCOVER: pay taken back\n', '', 1],
  ['bank[kid].adjustments[bid]=ln; if(' + G + ') savCover(kid,-ln.amount); };', 'bank[kid].adjustments[bid]=ln; };', 3],
  ['.set(ln); if(' + G + ') savCover(m.who,-ln.amount); },false)', '.set(ln); },false)', 1],
  ['.set(A[id]); if(' + G + ') savCover(kid,n); }', '.set(A[id]); }', 1],
  ['  const _cv=(sign<0&&' + G + ')?savCover(kid,amt):0;   // 🐷 SAVCOVER\n', '', 1],
  ['+cap(kid)+(_cv?" · "+_cv.toLocaleString()+" ⭐ came from savings":""));', '+cap(kid));', 1],
  ['  const _was=(bank[kid]&&bank[kid].adjustments&&bank[kid].adjustments[id])||null;   // 🐷 SAVCOVER\n', '', 1],
  ['  if(_was&&!_was.held&&_was.amount>0&&' + G + ') savCover(kid,_was.amount);\n', '', 1],
  ['note:r.cover?SAV_COVER_NOTE:"From savings",', 'note:"From savings",', 1],
  ["(savIsCover(kid,e.id)?'➖ Covered stars taken away':'↩ To spending'+(e.status===\"pending\"?' ⏳':'')));", "'↩ To spending'+(e.status===\"pending\"?' ⏳':''));", 1],
];
const A = "// SAVCOVER_START", B = "// SAVCOVER_END\n";
console.log("── the control is this tree with the change taken out ──");
ok("the block's start marker is in index.html once", count(src, A) === 1, count(src, A));
ok("…and its end marker once", count(src, B) === 1, count(src, B));
const i0 = src.indexOf(A), i1 = src.indexOf(B, i0) + B.length;
ok("the block sits inside the SAVINGS block", src.indexOf("// SAVINGS_START") < i0 && i1 < src.indexOf("// SAVINGS_END"));
let control = src.slice(0, i0) + src.slice(i1);
UNDO.forEach((u, k) => { ok("tagged line " + (k + 1) + " is there " + u[2] + "×", count(control, u[0]) === u[2], count(control, u[0])); control = control.split(u[0]).join(u[1]); });
// the header comment of the SAVINGS block is words only; take its new sentence out of the count below
ok("the control never names savCover / savIsCover / SAV_COVER_NOTE", !/savCover|savIsCover|SAV_COVER_NOTE/.test(control));
ok("this tree calls savCover in 9 places (3 of them the app's own 'not done' lines + 1 household job)", count(src, "savCover(") - count(src.slice(i0, i1), "savCover(") === 9, count(src, "savCover(") - count(src.slice(i0, i1), "savCover("));
ok("no 🔀 added", src.slice(i0, i1).indexOf("\u{1F500}") < 0);
{ // the shared fixture (test_fixtures/savings_cover_out.js) takes the same change out, for the byte-for-byte control tests
  const fx = require("./test_fixtures/savings_cover_out.js"), base = fx.out(src);
  ok("the fixture leaves no trace of the change, and a tree without it comes back as it is", !/savCover|SAVCOVER/.test(base) && fx.out(base) === base);
  ok("the fixture is in the control chain", require("./test_fixtures/control_chain.js").files().indexOf("savings_cover_out.js") >= 0);
  ok("the fixture's tree runs the same as this test's control", codeOfLater(base) === codeOfLater(control).replace(/The store can't spend it\. Stars taken away come out of\n\/\/ spending first and savings covers only what spending can't \(SAVCOVER below, 2026-12-15; before that a dock\n\/\/ never touched savings and spending went below zero\)\./, "Docks never touch savings; the store can't spend it."));
}
function codeOfLater(s) { const i = s.indexOf("// SAVINGS_START"), j = s.indexOf("// SAVINGS_END", i); return s.slice(i, j); }

function sliceFn(s, name) { const i = s.indexOf("function " + name + "("); if (i < 0) throw new Error("missing " + name);
  let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (!d) return s.slice(i, k + 1); } } }
function codeOf(s) { const i = s.indexOf("// SAVINGS_START"), j = s.indexOf("// SAVINGS_END", i);
  return s.slice(i, j) + "\n" + ["_bankTsDate", "bankLedger", "bankBalance", "bankDirect", "bankDirectRemove", "flagLine", "bankGiveDock", "bankDeleteAdjustment"].map(n => sliceFn(s, n)).join("\n") +
    "\nfunction __cfg(c){ savingsCfg=c; }"; }
const NOW = codeOf(src), WAS = codeOf(control);

function world(code, o) {
  o = o || {}; const writes = [], els = {}, toasts = [], dbw = [];
  const ctx = { console, JSON, Object, Array, String, Number, Math, Date, parseInt, parseFloat, isFinite, isNaN,
    bank: o.bank || {}, pointClaims: o.claims || {},
    esc: s => String(s), cap: s => s[0].toUpperCase() + s.slice(1), nowTs: () => "Tue 10:00 AM Dec 15",
    activeWk: () => "week33", day: "tue", _dryRun: () => false,
    momHere: () => !!o.mom, dadAwardOk: () => !!o.dad, storeEditCan: () => false, renderAll: () => {}, gwShowToast: t => toasts.push(t),
    SL_KIDS: ["kida", "kidb"],
    obSet: (p, v) => writes.push(["set", p, JSON.parse(JSON.stringify(v))]), obRemove: p => writes.push(["remove", p]),
    db: { ref: p => ({ set: v => dbw.push(["set", p, v]), update: v => dbw.push(["update", p, v]), remove: () => dbw.push(["remove", p]),
      push: () => ({ key: "k" + dbw.length, set: v => dbw.push(["push", p, v]) }) }) },
    document: { getElementById: id => els[id] || null } };
  vm.createContext(ctx); vm.runInContext(code, ctx);
  const sav = () => writes.filter(w => /\/savings\//.test(w[1]));
  return { c: ctx, writes, dbw, toasts, sav };
}
const iso = s => new Date(s).toISOString();
const dep = (amt, when) => ({ amount: amt, dir: "in", iso: iso(when), ts: "t", status: "done" });
// kida banked `earned`, then saved `saved` of it on Nov 10: spending = earned − saved, savings = saved + interest.
const seed = (earned, saved, extra) => ({ mom: true,
  claims: { kida: { week30: { mon: { status: "cashed", earned: earned, cashedTs: "x", claimedTs: "x" } } } },
  bank: { kida: Object.assign({ savings: saved ? { a: dep(saved, "2026-11-10T10:00:00-05:00") } : {} }, extra || {}) } });

console.log("\n── the app before: a dock never touched savings ──");
{
  const W = world(WAS, seed(5100, 5000)), c = W.c, sav0 = c.savBalance("kida");
  ok("start: 100 to spend, savings over 5,000", c.bankBalance("kida") === 100 && sav0 > 5000, [c.bankBalance("kida"), sav0]);
  c.bankGiveDock("kida", -1, 300, "left bike out");
  ok("before: spending went below zero (−200)", c.bankBalance("kida") === -200, c.bankBalance("kida"));
  ok("before: savings stayed whole and nothing was written to it", c.savBalance("kida") === sav0 && W.sav().length === 0);
}

console.log("\n── now: Mom takes 300, spending has 100 → savings pays the other 200 ──");
{
  const W = world(NOW, seed(5100, 5000)), c = W.c, sav0 = c.savBalance("kida"), nx0 = c.savNext("kida").amount;
  c.bankGiveDock("kida", -1, 300, "left bike out");
  ok("spending ends at 0, not below", c.bankBalance("kida") === 0, c.bankBalance("kida"));
  ok("savings is down by exactly 200", c.savBalance("kida") === sav0 - 200, [sav0, c.savBalance("kida")]);
  const s = W.sav();
  ok("ONE savings write, to bank/kida/savings/<id>", s.length === 1 && /^bank\/kida\/savings\/sv/.test(s[0][1]), W.writes);
  ok("…shaped like a finished take-out, marked cover", s[0] && s[0][2].dir === "out" && s[0][2].status === "done" && s[0][2].amount === 200 && s[0][2].cover === true && !!s[0][2].iso && !!s[0][2].doneIso, s[0]);
  ok("the dock itself is still one −300 line", W.dbw.filter(w => w[0] === "push" && w[2].amount === -300).length === 1, W.dbw);
  ok("the toast tells Mom: 200 ⭐ came from savings", /−300 ⭐ docked from Kida · 200 ⭐ came from savings$/.test(W.toasts[W.toasts.length - 1]), W.toasts);
  const line = c.bankLedger("kida").find(e => e.kind === "sav" && e.signed > 0);
  ok("spending statement: '+200 From savings · covered stars taken away'", !!line && line.signed === 200 && line.note === "From savings · covered stars taken away", line);
  ok("passbook: a '➖ Covered stars taken away' line, −200", /➖ Covered stars taken away/.test(c._savSectionHTML("kida", true)) && /−200 ⭐/.test(c._savSectionHTML("kida", true)));
  ok("the stars that left stop earning: next Sunday pays on less", c.savNext("kida").amount === Math.floor((sav0 - 200) / 100) && c.savNext("kida").amount <= nx0, [nx0, c.savNext("kida").amount]);
  ok("no ask is left waiting for Mom", c.savPending("kida").length === 0);
}

console.log("\n── spending has enough → savings is not touched ──");
{
  const W = world(NOW, seed(5100, 5000)), c = W.c, sav0 = c.savBalance("kida");
  c.bankGiveDock("kida", -1, 60, "");
  ok("60 from 100 leaves 40; no savings write, no savings words in the toast", c.bankBalance("kida") === 40 && c.savBalance("kida") === sav0 && W.sav().length === 0 && !/savings/.test(W.toasts.join()), W.toasts);
  c.bankGiveDock("kida", -1, 40, "");
  ok("taking spending to exactly 0 doesn't touch savings either", c.bankBalance("kida") === 0 && W.sav().length === 0);
  c.bankGiveDock("kida", 1, 500, "");
  ok("a give (+) never writes to savings", c.bankBalance("kida") === 500 && W.sav().length === 0);
}

console.log("\n── savings too small → it goes to zero and the rest stays below zero in spending ──");
{
  const W = world(NOW, { mom: true, claims: { kida: { week33: { mon: { status: "cashed", earned: 150, cashedTs: "x", claimedTs: "x" } } } },
    bank: { kida: { savings: { a: dep(150, new Date(Date.now() - 3600e3).toISOString()) } } } }), c = W.c;
  ok("start: 0 to spend, 150 saved", c.bankBalance("kida") === 0 && c.savBalance("kida") === 150);
  c.bankGiveDock("kida", -1, 400, "");
  ok("savings pays all 150 and is empty", c.savBalance("kida") === 0 && W.sav().length === 1 && W.sav()[0][2].amount === 150, W.sav());
  ok("spending is left at −250", c.bankBalance("kida") === -250, c.bankBalance("kida"));
  c.bankGiveDock("kida", -1, 10, "");
  ok("with savings empty a further dock writes nothing to savings", W.sav().length === 1 && c.bankBalance("kida") === -260);
}

console.log("\n── an older shortfall is left alone: only this deduction is covered ──");
{
  const W = world(NOW, seed(5000, 5000, { adjustments: { old: { amount: -500, note: "dock from before", iso: iso("2026-12-14T09:00:00-05:00"), ts: "t" } } })), c = W.c, sav0 = c.savBalance("kida");
  ok("start: spending already at −500", c.bankBalance("kida") === -500);
  c.bankGiveDock("kida", -1, 100, "");
  ok("savings pays 100, not 600", c.savBalance("kida") === sav0 - 100 && W.sav()[0][2].amount === 100, W.sav());
  ok("spending is back where it was (−500), not lower", c.bankBalance("kida") === -500, c.bankBalance("kida"));
}

console.log("\n── Dad, and nobody ──");
{
  const D = world(NOW, Object.assign(seed(5100, 5000), { mom: false, dad: true })), c = D.c, sav0 = c.savBalance("kida");
  c.bankGiveDock("kida", -1, 300, "");
  ok("Dad with his code: same result (spending 0, savings −200)", c.bankBalance("kida") === 0 && c.savBalance("kida") === sav0 - 200 && D.sav().length === 1);
  const N = world(NOW, Object.assign(seed(5100, 5000), { mom: false, dad: false }));
  N.c.bankGiveDock("kida", -1, 300, "");
  ok("neither Mom nor Dad's code: nothing happens at all", N.c.bankBalance("kida") === 100 && N.writes.length === 0 && N.dbw.length === 0);
}

console.log("\n── the automatic ones (bankDirect minus, pay taken back, false check-off) ──");
{
  const W = world(NOW, seed(5020, 5000)), c = W.c, sav0 = c.savBalance("kida");
  const paid = c.bankDirect("kida", 30, "🧹 Sweep");
  ok("a wage (+30) writes nothing to savings", c.bankBalance("kida") === 50 && W.sav().length === 0);
  c.bankDirect("kida", -80, "🔎 Spot check: not done — Sweep");
  ok("bankDirect −80 with 50 to spend → savings pays 30", c.bankBalance("kida") === 0 && c.savBalance("kida") === sav0 - 30 && W.sav().length === 1 && W.sav()[0][2].amount === 30, W.sav());
  c.bankDirectRemove("kida", paid);
  ok("un-ticking the chore takes its 30 back → savings pays that 30 too", c.bankBalance("kida") === 0 && c.savBalance("kida") === sav0 - 60 && W.sav().length === 2 && W.sav()[1][2].amount === 30, W.sav());
  c.flagLine("kida", "flg_x", 100, "🚩 false check-off dock — Math");
  ok("a false check-off −100 → savings pays 100", c.bankBalance("kida") === 0 && c.savBalance("kida") === sav0 - 160 && W.sav().length === 3 && W.sav()[2][2].amount === 100);
  c.flagLine("kida", "flg_x", 100, "🚩 false check-off dock — Math");
  ok("the same flag twice is one line and one cover", W.sav().length === 3 && c.bankBalance("kida") === 0);
  const held = c.bankDirect("kida", 25, "🧹 waiting for Mom's check", true);
  c.bankDirectRemove("kida", held);
  ok("removing a held (not yet counted) wage covers nothing", W.sav().length === 3 && c.bankBalance("kida") === 0);
  const pen = c.bankDirect("kida", -10, "penalty"), n = W.sav().length;
  c.bankDirectRemove("kida", pen);
  ok("giving a penalty back writes nothing more to savings; the 10 lands in spending", W.sav().length === n && c.bankBalance("kida") === 10, c.bankBalance("kida"));
}

console.log("\n── Mom's 🗑 on a give ──");
{
  const W = world(NOW, seed(5000, 5000, { adjustments: { g: { amount: 200, note: "Mom gave stars", iso: iso("2026-11-01T09:00:00-04:00"), ts: "t" } } })), c = W.c;
  // the 200 gift was part of what went into savings: spending 200 now
  c.bankGiveDock("kida", -1, 200, ""); const sav0 = c.savBalance("kida");
  ok("start: 0 to spend", c.bankBalance("kida") === 0 && W.sav().length === 0);
  c.bankDeleteAdjustment("kida", "g");
  ok("removing the 200 give → savings pays 200, spending stays 0", c.bankBalance("kida") === 0 && c.savBalance("kida") === sav0 - 200 && W.sav().length === 1, [c.bankBalance("kida"), W.sav()]);
  const K = world(NOW, Object.assign(seed(5000, 5000, { adjustments: { g: { amount: 200, note: "x", iso: iso("2026-11-01T09:00:00-04:00"), ts: "t" } } }), { mom: false }));
  K.c.bankDeleteAdjustment("kida", "g");
  ok("not Mom: the 🗑 does nothing", K.writes.length === 0 && K.dbw.length === 0 && K.c.bankBalance("kida") === 200);
}

console.log("\n── the app's own 'not done' lines (source: each one calls the same rule) ──");
{
  const put = 'const put=function(){ if(!ln) return; bank[kid]=bank[kid]||{}; bank[kid].adjustments=bank[kid].adjustments||{}; bank[kid].adjustments[bid]=ln; if(' + G + ') savCover(kid,-ln.amount); };';
  ok("the three chore 'not done' lines (zero · drop · morning) cover right where the line lands", count(src, put) === 3, count(src, put));
  ok("the household job 'not done' line covers after its bank write", count(src, 'db.ref("bank/"+m.who+"/adjustments/"+t.bid).set(ln); if(' + G + ') savCover(m.who,-ln.amount); },false)') === 1);
  const W = world(NOW, seed(5000, 5000)), c = W.c, sav0 = c.savBalance("kida");
  vm.runInContext('(function(kid,bid,ln){ ' + put + ' put(); })("kida","cdrop_week33_mon_kida_astep2",{amount:-5,note:"🧹 Sweep · not done",iso:new Date().toISOString(),ts:"t",src:"drop",wk:"week33",day:"mon"});', c);
  ok("run as written: a −5 'not done' line with 0 to spend → savings pays 5", c.bankBalance("kida") === 0 && c.savBalance("kida") === sav0 - 5 && W.sav().length === 1 && W.sav()[0][2].amount === 5, W.sav());
}

console.log("\n── kids with no savings, and savings switched off ──");
{
  const W = world(NOW, seed(100, 0)), c = W.c;
  c.bankGiveDock("kida", -1, 300, "");
  ok("never saved: spending goes to −200 as before, no savings write", c.bankBalance("kida") === -200 && W.sav().length === 0);
  const F = world(NOW, seed(5100, 5000)), f = F.c; f.__cfg({ off: { kida: true } }); const sav0 = f.savBalance("kida");
  f.bankGiveDock("kida", -1, 300, "");
  ok("savings switched off but still holding stars: it still covers", f.bankBalance("kida") === 0 && f.savBalance("kida") === sav0 - 200 && F.sav().length === 1);
}

console.log("\n── a kid's own take-out is unchanged ──");
{
  const mk = code => world(code, seed(5000, 5000, { savings: { a: dep(5000, "2026-11-10T10:00:00-05:00"), o: { amount: 700, dir: "out", iso: iso("2026-12-01T10:00:00-05:00"), doneIso: iso("2026-12-01T10:00:00-05:00"), ts: "t", status: "done" } } }));
  const n = mk(NOW).c, w = mk(WAS).c;
  ok("its spending line still says 'From savings'", n.bankLedger("kida").some(e => e.kind === "sav" && e.note === "From savings" && e.signed === 700));
  ok("its passbook line still says '↩ To spending', never 'Covered'", /↩ To spending/.test(n._savSectionHTML("kida", true)) && !/Covered/.test(n._savSectionHTML("kida", true)));
  ok("card, statement and balances are the same as the app before", n._savSectionHTML("kida", true) === w._savSectionHTML("kida", true) && JSON.stringify(n.bankLedger("kida")) === JSON.stringify(w.bankLedger("kida")) && n.savBalance("kida") === w.savBalance("kida"));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
