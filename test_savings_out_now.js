/*
 * Node tests — 🐷 SAVOUT_NOW: a kid's take-out from savings goes through at once.
 * Her words 2026-12-03: "i dont need to approve when a kid takes points out of savings".
 *
 * THE APP BEFORE = this same index.html with the SAVOUT_NOW block taken out and the two functions it replaced
 * put back (their text is kept below). No git, no other commit: the control is built from the file under test, so
 * it means the same thing on the branch and after the merge.
 *   run:  node test_savings_out_now.js
 */
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x) : "")); } };
const count = (s, t) => s.split(t).length - 1;

// ── the control: this tree, the change taken out ──
const A = "// SAVOUT_NOW_START", B = "// SAVOUT_NOW_END\n";
const BEFORE = [
  'function savMoveOut(kid,amtIn){',
  '  const amt=_savAmt(kid,amtIn), sb=savBalance(kid);',
  '  if(!amt){ _savToast("Type how many ⭐ to take out"); return; }',
  '  if(amt>sb){ _savToast("Savings has "+sb.toLocaleString()+" ⭐"); return; }',
  '  if(_savDupe(kid,"out",amt)){ _savToast("You just asked for that — wait for Mom"); return; }',
  '  _savConfirm(kid,"Take "+amt.toLocaleString()+" ⭐ out of savings",',
  "    'Mom says yes first. Stars waiting for Mom don’t earn interest.',",
  '    "Yes, I\'m "+cap(kid)+" — ask Mom",',
  '    function(){ savMoveOutCommit(kid,amt); });',
  '}',
  'function savMoveOutCommit(kid,amt){',
  '  if(amt>savBalance(kid)) return;',
  '  _savPut(kid,_savNewId(),{amount:amt,dir:"out",ts:nowTs(),iso:new Date().toISOString(),status:"pending"});',
  '  if(typeof renderAll==="function") renderAll();',
  '  _savToast("Asked Mom for "+amt.toLocaleString()+" ⭐ from savings \\u{1F64B}");',
  '}', ''].join("\n");
console.log("── the control is this tree with the change taken out ──");
ok("the block's start marker is in index.html once", count(src, A) === 1, count(src, A));
ok("…and its end marker once", count(src, B) === 1, count(src, B));
const i0 = src.indexOf(A), i1 = src.indexOf(B, i0) + B.length;
const BLOCK = src.slice(i0, i1);
const control = src.slice(0, i0) + BEFORE + src.slice(i1);
ok("the control differs from this tree only inside the block", control !== src && control.slice(0, i0) === src.slice(0, i0) && control.slice(i0 + BEFORE.length) === src.slice(i1));
ok("the control has no SAVOUT_NOW block and one of each function", control.indexOf(A) < 0 && count(control, "function savMoveOut(") === 1 && count(control, "function savMoveOutCommit(") === 1);
ok("this tree has one of each function too", count(src, "function savMoveOut(") === 1 && count(src, "function savMoveOutCommit(") === 1);
ok("the block sits inside the SAVINGS block", src.indexOf("// SAVINGS_START") < i0 && i1 < src.indexOf("// SAVINGS_END"));

function sliceFn(s, name) { const i = s.indexOf("function " + name + "("); if (i < 0) throw new Error("missing " + name);
  let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (!d) return s.slice(i, k + 1); } } }
function codeOf(s) { const i = s.indexOf("// SAVINGS_START"), j = s.indexOf("// SAVINGS_END", i);
  return s.slice(i, j) + "\n" + ["_bankTsDate", "bankLedger", "bankBalance"].map(n => sliceFn(s, n)).join("\n") + "\nfunction __cfg(c){ savingsCfg=c; }"; }
const NOW = codeOf(src), WAS = codeOf(control);

const KIDS = ["kida", "kidb"];
function world(code, o) {
  o = o || {}; const writes = [], els = {}, toasts = [], dbw = [];
  const mkEl = id => ({ id, innerHTML: "", value: "", onclick: null, className: "", remove() { delete els[this.id]; delete els["kk-confirm-yes"]; delete els["kk-confirm-no"]; } });
  const ctx = { console, JSON, Object, Array, String, Number, Math, Date, parseInt, parseFloat, isFinite, isNaN,
    bank: o.bank || {}, pointClaims: o.claims || {},
    esc: s => String(s), cap: s => s[0].toUpperCase() + s.slice(1), nowTs: () => "Thu 10:00 AM Dec 3",
    momHere: () => !!o.mom, storeEditCan: () => !!o.pin, renderAll: () => {}, gwShowToast: t => toasts.push(t),
    SL_KIDS: KIDS,
    obSet: (p, v) => writes.push(["set", p, JSON.parse(JSON.stringify(v))]), obRemove: p => writes.push(["remove", p]),
    db: { ref: p => ({ set: v => dbw.push(["set", p, v]), update: v => dbw.push(["update", p, v]), remove: () => dbw.push(["remove", p]) }) },
    document: { getElementById: id => els[id] || null, createElement: () => mkEl("kk-confirm"),
      body: { appendChild(e) { els[e.id] = e; els["kk-confirm-yes"] = { onclick: null }; els["kk-confirm-no"] = { onclick: null }; } } } };
  vm.createContext(ctx); vm.runInContext(code, ctx);
  const tap = id => { const b = els[id]; if (b && b.onclick) b.onclick(); };
  return { c: ctx, writes, dbw, els, toasts, yes: () => tap("kk-confirm-yes"), no: () => tap("kk-confirm-no"), box: () => (els["kk-confirm"] || {}).innerHTML || "" };
}
const iso = s => new Date(s).toISOString();
const dep = (amt, when) => ({ amount: amt, dir: "in", iso: iso(when), ts: "t", status: "done" });
const out = (amt, when, status) => ({ amount: amt, dir: "out", iso: iso(when), ts: "t", status });
// kida once banked 5,000 and saved all of it a few weeks back: spending 0, savings 5,000 + interest.
const banked = () => ({ kida: { week30: { mon: { status: "cashed", earned: 5000, cashedTs: "x", claimedTs: "x" } } } });
const seed = () => ({ claims: banked(),
  bank: { kida: { savings: { a: dep(5000, "2026-11-10T10:00:00-05:00") } } } });

console.log("\n── the app before: a take-out waited for Mom ──");
{
  const W = world(WAS, seed()), c = W.c, sav0 = c.savBalance("kida"), sp0 = c.bankBalance("kida");
  c.savMoveOut("kida", 2000);
  ok("before: the check said 'Mom says yes first'", /Mom says yes first/.test(W.box()) && /ask Mom/.test(W.box()), W.box());
  W.yes();
  ok("before: ONE record, saved as pending", W.writes.length === 1 && W.writes[0][2].status === "pending" && W.writes[0][2].dir === "out", W.writes);
  ok("before: savings went down by 2,000…", c.savBalance("kida") === sav0 - 2000);
  ok("before: …and spending did NOT go up", c.bankBalance("kida") === sp0, [sp0, c.bankBalance("kida")]);
  ok("before: the card said 'waiting for Mom'", /waiting for Mom/.test(c._savSectionHTML("kida", false)));
  ok("before: Mom had one ask to answer", c.savPending("kida").length === 1);
  ok("before: the toast said 'Asked Mom'", /^Asked Mom for 2,000 ⭐ from savings/.test(W.toasts[W.toasts.length - 1]), W.toasts);
}

console.log("\n── now: it goes through in the same tap ──");
{
  const W = world(NOW, seed()), c = W.c, sav0 = c.savBalance("kida"), sp0 = c.bankBalance("kida");
  c.savMoveOut("kida", 2000);
  ok("the 'Is this Kida?' check still comes first — nothing written yet", W.writes.length === 0 && /Is this Kida\?/.test(W.box()), W.box());
  ok("the check's words: Take 2,000 ⭐ out of savings", W.box().indexOf("Take 2,000 ⭐ out of savings") >= 0);
  ok("…'They go to your spending stars now.' / 'Stars you take out stop earning interest.'",
    W.box().indexOf("They go to your spending stars now.<br>Stars you take out stop earning interest.") >= 0, W.box());
  ok("…the button: Yes, I'm Kida — take it out", W.box().indexOf(">Yes, I'm Kida — take it out</button>") >= 0, W.box());
  ok("…and nothing on it says Mom", !/Mom/.test(W.box()), W.box());
  W.yes();
  ok("ONE write, at bank/kida/savings/<new id>", W.writes.length === 1 && /^bank\/kida\/savings\/sv[a-z0-9]+$/.test(W.writes[0][1]), W.writes);
  const r = W.writes[0][2];
  ok("…a move OUT of 2,000, saved as done", r.dir === "out" && r.amount === 2000 && r.status === "done", r);
  ok("…with the same time for asked and done (the shape Mom's yes used to write)", r.iso && r.doneIso === r.iso && r.doneTs === r.ts && r.ts === "Thu 10:00 AM Dec 3", r);
  ok("…and only these fields", Object.keys(r).sort().join() === "amount,dir,doneIso,doneTs,iso,status,ts", Object.keys(r));
  ok("no write goes straight to the database from here", W.dbw.length === 0, W.dbw);
  ok("savings went down by 2,000", c.savBalance("kida") === sav0 - 2000, [sav0, c.savBalance("kida")]);
  ok("spending went UP by 2,000 at once", c.bankBalance("kida") === sp0 + 2000, [sp0, c.bankBalance("kida")]);
  const line = c.bankLedger("kida")[0];
  ok("the spending statement shows 'From savings' +2,000", line.kind === "sav" && line.note === "From savings" && line.signed === 2000, line);
  const pb = c.savLedger("kida")[0];
  ok("the savings passbook shows the move out, not waiting", pb.kind === "out" && pb.amount === 2000 && pb.status === "done", pb);
  const card = c._savSectionHTML("kida", false), momCard = c._savSectionHTML("kida", true);
  ok("the kid's card has no 'waiting for Mom' line", !/waiting for Mom/.test(card));
  ok("Mom's view of the card has no ✓ Yes / ✗ No for it", !/savApprove|savDecline/.test(momCard));
  ok("the passbook line reads '↩ To spending' with no ⏳", /↩ To spending</.test(card) && !/⏳/.test(card), card);
  ok("nothing is waiting for Mom", c.savPending("kida").length === 0);
  ok("the toast: ↩ Took 2,000 ⭐ out of savings", W.toasts[W.toasts.length - 1] === "↩ Took 2,000 ⭐ out of savings", W.toasts);
  ok("the other kid is untouched", c.bankBalance("kidb") === 0 && c.savBalance("kidb") === 0 && !c.bank.kidb);
}

console.log("\n── what stays: the check, the limits, the double tap ──");
{
  const W = world(NOW, seed()), c = W.c, sav0 = c.savBalance("kida");
  c.savMoveOut("kida", 500); W.no();
  ok("'Not me' writes nothing", W.writes.length === 0 && c.savBalance("kida") === sav0);
  c.savMoveOut("kida", sav0 + 1);
  ok("more than savings holds is refused, with the same words", W.writes.length === 0 && W.toasts[W.toasts.length - 1] === "Savings has " + sav0.toLocaleString() + " ⭐", W.toasts);
  c.savMoveOut("kida", 0);
  ok("no amount typed is refused, with the same words", W.writes.length === 0 && W.toasts[W.toasts.length - 1] === "Type how many ⭐ to take out");
  c.savMoveOut("kida", 300); W.yes();
  c.savMoveOut("kida", 300); W.yes();
  ok("the same take-out twice inside 30 seconds is written once", W.writes.length === 1, W.writes.length);
  ok("…and the second tap says so without 'Mom'", W.toasts[W.toasts.length - 1] === "You just took out 300 ⭐ — wait a minute before another one", W.toasts);
  c.savMoveOut("kida", sav0 - 300); W.yes();
  ok("a kid can take out everything that is left", W.writes.length === 2 && c.savBalance("kida") === 0, c.savBalance("kida"));
  c.savMoveOutCommit("kida", 1);
  ok("the commit itself refuses more than savings holds", W.writes.length === 2);
}

console.log("\n── interest: the same as before ──");
{
  // 5,000 saved Sat Nov 28; 2,000 taken out Thu Dec 3. Sunday Dec 6 pays on what is left, in both worlds.
  const mk = st => ({ claims: banked(), bank: { kida: { savings: { a: dep(5000, "2026-11-28T10:00:00-05:00"), o: Object.assign(out(2000, "2026-12-03T10:00:00-05:00", st), st === "done" ? { doneIso: iso("2026-12-03T10:00:00-05:00") } : {}) } } } });
  const now = world(NOW, mk("done")).c, was = world(WAS, mk("pending")).c, sun = new Date(2026, 11, 6, 12);
  ok("Sun Nov 29 paid 1% of 5,000; Sun Dec 6 pays 1% of 3,050 → 3,080", now.savBalance("kida", sun) === 3080, now.savBalance("kida", sun));
  ok("…the same number the app before gave while the ask waited", was.savBalance("kida", sun) === now.savBalance("kida", sun), [was.savBalance("kida", sun), now.savBalance("kida", sun)]);
  ok("stars taken out do not earn in spending", now.bankBalance("kida") === 2000);
  ok("putting stars in is the same code as before", sliceFn(src, "savMoveIn") === sliceFn(control, "savMoveIn") && sliceFn(src, "savMoveInCommit") === sliceFn(control, "savMoveInCommit"));
}

console.log("\n── an old ask that was already waiting still gets Mom's yes or no ──");
{
  const old = () => ({ claims: banked(), bank: { kida: { savings: { a: dep(5000, "2026-11-10T10:00:00-05:00"), p: out(2000, "2026-12-01T10:00:00-05:00", "pending") } } } });
  const K = world(NOW, old());
  ok("the kid's card still shows it waiting, with no buttons", /2,000 ⭐ out — waiting for Mom/.test(K.c._savSectionHTML("kida", false)) && !/savApprove/.test(K.c._savSectionHTML("kida", false)));
  K.c.savApprove("kida", "p"); K.c.savDecline("kida", "p");
  ok("a kid still can't answer it", K.writes.length === 0);
  const M = world(NOW, Object.assign(old(), { mom: true }));
  ok("Mom's card still has ✓ Yes / ✗ No", /savApprove\('kida','p'\)/.test(M.c._savSectionHTML("kida", true)) && /savDecline\('kida','p'\)/.test(M.c._savSectionHTML("kida", true)));
  M.c.savApprove("kida", "p");
  ok("Mom's yes still writes done at the same path and the stars land", M.writes.length === 1 && M.writes[0][1] === "bank/kida/savings/p" && M.writes[0][2].status === "done" && M.c.bankBalance("kida") === 2000, M.writes);
  const D = world(NOW, Object.assign(old(), { mom: true }));
  D.c.savDecline("kida", "p");
  ok("Mom's no still puts them back in savings", D.writes.length === 1 && D.writes[0][2].status === "declined" && D.c.savPending("kida").length === 0 && D.c.bankBalance("kida") === 0);
  ok("Mom's list of asks still has the savings rows for those", /savApprove\('"\+k\+"','"\+esc\(r\.id\)\+"'\)","✓ Yes"/.test(src) && /add\("close","sav_"\+k\+"_"\+r\.id/.test(src));
  ["savApprove", "savDecline", "savDelete", "savPending", "savSpendLines", "savLedger", "savSetRate", "savSetUnlock", "savToggleKid", "_savSectionHTML", "_savEditorHTML", "_savConfirm", "_savDupe", "_savPut"].forEach(n =>
    ok(n + " is the same code as before", sliceFn(src, n) === sliceFn(control, n)));
}

console.log("\n── the block itself ──");
{
  ok("it cites her words and the date", BLOCK.indexOf('her words 2026-12-03: "i dont need to approve when a kid takes points out of savings"') >= 0);
  ok("one write, through _savPut", count(BLOCK, "_savPut(") === 1);
  ok("no direct database call, no Mom check, nothing new stored on the device", !/\bdb\b|\.ref\(|localStorage|HA_LS|momHere|adminPin/.test(BLOCK));
  ok("no code line in it writes \"pending\"", BLOCK.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n").indexOf('"pending"') < 0);
  ok("no kid or family names in it", !/lincoln|ellis|lucy|julian|howe|dewalt|burris|adrienne/i.test(BLOCK));
  ok("_savPut still goes through the one outbox write (dry run stays inert the way it always was)", /obSet\("bank\/"\+kid\+"\/savings\/"\+id,rec,was\)/.test(sliceFn(src, "_savPut")));
  ok("no 🔀 in index.html", src.indexOf("\u{1F500}") < 0);
  ok("this test never reads another commit", !/origin\/|child_process|execSync|git show/.test(fs.readFileSync(__filename, "utf8").replace(/ok\("this test never[^\n]*\n/, "")));
}
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
