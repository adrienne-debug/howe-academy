/*
 * Node tests for 🎄 HOLIDAYSAVE — "Set aside $___ for Christmas this month?" (Andrew 2026-12-26): holidaysave.js, its door in index.html
 * (HOLIDAYSAVE block) and its pop-up in gifts.js (GIFTHSAVE). Made-up numbers, a stub database, nothing live.
 *   run:  node test_holiday_save.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const rd = f => fs.readFileSync(path.join(__dirname, f), "utf8"), J = JSON.stringify;
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + J(x) + ")" : "")); } };
const HTML = rd("index.html"), SRC = rd("holidaysave.js"), GIFTS = rd("gifts.js");
const cut = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b)), BLOCK = cut(HTML, "// HOLIDAYSAVE_START", "// HOLIDAYSAVE_END");

function world(rec, day, o = {}) {
  const w = { today: day, writes: [], toasts: [], reads: [], scripts: [], cb: null, mom: true, dad: false, dry: false, budget: true, kids: false };
  const db = { ref: p => ({ on(e, cb) { w.reads.push(p); w.cb = cb; cb({ val: () => rec == null ? null : JSON.parse(J(rec)) }); },
    update(v, done) { w.writes.push({ op: "update", p, v: JSON.parse(J(v)) }); if (o.err) done(new Error("no")); }, set(v) { w.writes.push({ op: "set", p, v: JSON.parse(J(v)) }); } }) };
  const c = { console, Date, Math, JSON, Object, String, db, tab: "moms-plan", mpSubView: "plan", location: { hostname: "localhost" }, _todayStr: () => w.today, _dryRun: () => w.dry,
    momHereReal: () => w.mom, momHere: () => w.mom, _kioskD: () => w.dad, areaOn: () => w.budget, kidsDevice: () => w.kids, giftHomeBase: () => true, renderAll() {}, renderAllSoon() {}, hbAlertsSoon() {}, mwToast: m => w.toasts.push(m), setTimeout() {},
    esc: s => String(s), document: { getElementById: () => null, createElement: () => ({}), head: { appendChild: s => w.scripts.push(s.src) } } };
  c.window = c; vm.createContext(c); vm.runInContext(BLOCK, c); w.c = c;
  w.load = () => { vm.runInContext(SRC, c); c.hsvNowHTML(); return w; };   // drawn once, as the page does
  w.html = () => c.hsvNowHTML().html; w.rows = () => (w.html().match(/id="hsave-row"/g) || []).length;
  w.amt = () => +((w.html().match(/Set aside \$([\d,.]+) for Christmas this month\?/) || [])[1] || "").replace(/,/g, "") || null;
  return o.raw ? w : w.load();
}
const P = more => Object.assign({ goal: 1200, had: 0, by: "2027-12-01" }, more || {});

console.log("\n# when it asks");
ok("no goal: no question, no red number", world(null, "2027-01-05").rows() === 0 && world(null, "2027-01-05").c.hsvQ() === null && world(P({ goal: null }), "2027-01-05").rows() === 0);
ok("never before January 2027", world(P(), "2026-12-31").rows() === 0 && world(P(), "2027-01-01").rows() === 1);
{ const w = world(P(), "2027-01-01"); ok("1200 over 12 months = 100, one row, three answers", w.amt() === 100 && w.rows() === 1 && ["Yes, saved", "Different amount", "Not yet"].every(t => w.html().includes(">" + t + "<")));
  ok("the red number's line says the same", w.c.hsvQ().label === "🎄 Set aside $100 for Christmas this month?"); }
ok("what's saved so far comes off first", world(P({ had: 600 }), "2027-01-01").amt() === 50);
ok("her own monthly amount stands", world(P({ monthly: 75 }), "2027-01-01").amt() === 75);
ok("…and is never more than what's left", world(P({ monthly: 75, had: 1150 }), "2027-01-01").amt() === 50);
ok("months nobody answered aren't asked again: one row, the rest spread out", world(P(), "2027-04-10").rows() === 1 && world(P(), "2027-04-10").amt() === 134);
ok("all saved, or the date passed: no question", world(P({ had: 1200 }), "2027-02-01").rows() === 0 && world(P(), "2027-12-01").rows() === 1 && world(P(), "2027-12-02").rows() === 0);

console.log("\n# the answers");
{ const w = world(P(), "2027-01-05"); w.c.hsvAns("2027-01", "yes");
  ok("Yes: ONE update, under its month", w.writes.length === 1 && w.writes[0].op === "update" && w.writes[0].p === "holidaySave" && w.writes[0].v["ans/2027-01"].amt === 100 && Object.keys(w.writes[0].v).sort().join() === "ans/2027-01,later", w.writes);
  ok("gone from Now and the red number", w.rows() === 0 && w.c.hsvQ() === null);
  w.c.hsvAns("2027-01", "yes"); ok("a second tap writes nothing", w.writes.length === 1);
  w.today = "2027-02-01"; ok("February asks again, same amount", w.amt() === 100); }
{ const w = world(P(), "2027-01-30"), k = w.c.hsvQ().key; w.c.hsvAns("2027-01", "later"); ok("Not yet: only the day it comes back", J(w.writes[0].v) === J({ later: "2027-02-02" }), w.writes);
  w.today = "2027-02-01"; ok("quiet until then, even into the next month", w.rows() === 0); w.today = "2027-02-02"; ok("back after three days, one row, counted as new", w.rows() === 1 && w.c.hsvQ().key !== k); }
{ const w = world(P({ monthly: 100 }), "2027-01-05"); w.c.hsvAns("2027-01", "diff"); ok("Different amount opens an empty box", /id="hsv-amt"[^>]*value=""/.test(w.html()) && !w.writes.length);
  ["", "abc", "-5"].forEach(v => { w.c.hsvType(v); w.c.hsvAns("2027-01", "amt"); }); ok("nothing, words or a minus aren't saved", !w.writes.length);
  w.c.hsvType("$45"); w.c.hsvAns("2027-01", "amt"); ok("45: her own monthly amount is dropped and the rest is spread", w.writes[0].v["ans/2027-01"].amt === 45 && w.writes[0].v.monthly === null && w.c.hsvQ() === null);
  ok("kind words with the new amount", /\$45 set aside, and every bit helps\. The rest is now \$105 a month/.test(w.toasts.slice(-1)[0]), w.toasts); w.today = "2027-02-01"; ok("February asks for it", w.amt() === 105); }
{ const w = world(P(), "2027-01-05"); w.c.hsvAns("2027-01", "diff"); w.c.hsvType("0"); w.c.hsvAns("2027-01", "amt"); ok("0 counts as this month's answer, kindly", w.rows() === 0 && w.writes[0].v["ans/2027-01"].amt === 0 && /That's okay/.test(w.toasts.slice(-1)[0])); }
{ const w = world(P({ had: 1100, by: "2027-02-28" }), "2027-01-05"); w.c.hsvAns("2027-01", "diff"); w.c.hsvType("150"); w.c.hsvAns("2027-01", "amt"); w.today = "2027-02-01"; ok("more than was left: done, no February question", /You did it/.test(w.toasts[0]) && w.rows() === 0); }
{ const w = world(P(), "2027-01-31"); w.html(); w.today = "2027-02-01"; w.c.hsvAns("2027-01", "yes"); ok("a January button tapped in February writes nothing", !w.writes.length); }
{ const w = world(P(), "2027-01-05"); w.html(); w.cb({ val: () => P({ ans: { "2027-01": { amt: 100, at: 1 } } }) }); ok("answered on another device: gone here", w.rows() === 0); w.c.hsvAns("2027-01", "yes"); ok("…and not counted twice", !w.writes.length); }
{ const w = world(P(), "2027-01-05"); w.dry = true; w.c.hsvAns("2027-01", "yes"); ok("?dryrun=1 writes nothing", !w.writes.length); }
{ const w = world(P(), "2027-01-05", { err: true }); w.c.hsvAns("2027-01", "yes"); ok("a save that fails says so", w.toasts.some(t => /didn't save/.test(t)), w.toasts); }

console.log("\n# the goal");
{ const w = world(null, "2026-12-26"); w.html(); const f = w.c.hsvForm(); ok("nothing filled in", J([f.goal, f.saved, f.by, f.monthly]) === J(["", "", "", ""]));
  ok("needs a goal, a real number and a date from January 2027 on", /goal/.test(w.c.hsvSave(f)) && (f.goal = "1,200", /date/.test(w.c.hsvSave(f))) && (f.by = "2026-12-30", /January 2027/.test(w.c.hsvSave(f))) && (f.by = "2027-12-01", f.saved = "lots", /number/.test(w.c.hsvSave(f))) && !w.writes.length);
  f.saved = "150"; ok("the amount is worked out as she types", w.c.hsvAuto(f) === "$88" && /12 months to go, January to December: <b>\$88 a month/.test(w.c.hsvMath(f)));
  w.c.hsvSave(f); ok("saved once, no monthly amount kept", J(w.writes) === J([{ op: "update", p: "holidaySave", v: { goal: 1200, by: "2027-12-01", had: 150 } }]), w.writes);
  f.monthly = "50"; ok("her own amount: says where it ends, kindly", /At \$50 a month you'd have \$750 by then\. That's fine/.test(w.c.hsvMath(f))); w.c.hsvSave(f); ok("…only that is written", J(w.writes[1].v) === J({ monthly: 50 })); }
{ const w = world(P({ ans: { "2027-01": { amt: 100, at: 1 } } }), "2027-02-05"); w.html(); const f = w.c.hsvForm(); ok("later the box shows what's saved now", f.saved === "100"); f.saved = "130"; w.c.hsvSave(f); ok("a correction leaves January's answer alone", J(w.writes[0].v) === J({ had: 30 }));
  f.goal = ""; w.c.hsvSave(f); ok("goal emptied: the questions stop", J(w.writes[1].v) === J({ goal: null }) && w.rows() === 0); }
{ const w = world(P({ ans: { "2027-01": { amt: 100, at: 1 } } }), "2027-12-26"); w.html(); ok("after the date: a new goal can be started", /That date has passed[\s\S]*gfHs\(true\)/.test(w.c.hsvCard())); const f = w.c.hsvForm(true); f.goal = "900"; f.by = "2028-12-01"; w.c.hsvSave(f); ok("…a fresh record in one set", w.writes.length === 1 && J(w.writes[0]) === J({ op: "set", p: "holidaySave", v: { goal: 900, had: 0, by: "2028-12-01" } }), w.writes); }

console.log("\n# who sees it, and what it never touches");
[["Mom mode off", w => { w.mom = false; }], ["Dad's link", w => { w.dad = true; }], ["Budget switched off", w => { w.budget = false; }], ["a device the kids use", w => { w.kids = true; }]].forEach(([n, f]) => { const w = world(P(), "2027-01-05", { raw: true }); f(w); w.c.hsvReady(); ok(n + ": the file isn't even loaded", !w.scripts.length && w.c.hsvNowHTML().n === 0); w.load(); ok("…and nothing shows once it is", w.c.hsvNowHTML().n === 0 && !w.c.hsvReady() && !w.reads.length); });
{ const w = world(P(), "2027-01-05", { raw: true }); w.c.hsvReady(); w.c.hsvReady(); ok("Mom: loaded once", w.scripts.join() === "holidaysave.js"); w.load(); w.html(); w.html(); w.c.hsvQ(); ok("one read, of its own node only", w.reads.join() === "holidaySave"); }
const CODE = SRC.replace(/^\s*\/\/.*$/gm, "");
ok("only holidaySave is ever read or written; nothing about the kids' savings, stars or presents", (CODE.match(/db\.ref\("[^"]*"/g) || []).every(x => x === 'db.ref("holidaySave"') && !/savingsCfg|bankDirect|gifts\//.test(CODE));
ok("🔴 NOW and the red number's list both ask", /_hv=hsvNowHTML\(\)/.test(HTML) && /add\("remind",q\.key,q\.label,"hsave-row"\)/.test(cut(HTML, "// HBALERT_START", "// HBALERT_END")));
{ const B = cut(GIFTS, "// GIFTHSAVE_START", "// GIFTHSAVE_END"), O = [{ id: "a", kind: "christmas", date: "2026-12-25" }, { id: "b", kind: "christmas", date: "2027-12-25" }, { id: "c", kind: "birthday", date: "2028-01-01" }]; let mom = true;
  const c = { occs: () => O, giveMom: () => mom, hsvReady: () => true, hsvCard: () => "CARD" }; c.window = c; vm.createContext(c); vm.runInContext(B, c);
  ok("on the newest Christmas's Budget only", O.map(c.hsCard).join() === ",CARD,"); mom = false; ok("never without Mom", c.hsCard(O[1]) === ""); }

console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
