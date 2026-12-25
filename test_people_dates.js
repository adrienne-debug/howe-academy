/*
 * Node tests for 🎂 People & dates, step 1 (her ask 2026-12-02: "Master birthday list … make the category and then add the people,
 * and then options that should be clicked, like will get present for them, would just need a card, or would need a text, or would
 * need a phone call … anniversaries and any other important date"; her "Yes, two doors" 2026-12-02) — gifts.js PEOPLEDATES_START …
 * PEOPLEDATES_END + the index.html chip (mpDatesPill, GIFTS block).
 *   · ticks: 🎁 present · ✉️ card · 💬 text · 📞 call on the birthday (gifts/people/<pid>/bdayGets/<tick>) and on each extra date
 *     (…/dates/<did>/gets/<tick>) — only the leaves that changed, inside the person's ONE update; nothing in dry-run
 *   · extra dates: add (one dates/<did> record) · edit (only the changed leaves) · remove (dates/<did> = null) · bad dates stop
 *   · the birthday still drives the 30-day 🎂 nudge exactly as before (control: origin/main's gifts.js on the same data)
 *   · the list: 12 months from this month (December → January wrap, Feb 29), category filter, "No date yet"
 *   · secrecy: the list never shows a present, an idea, a budget, a total or a dollar sign
 *   · the doors: Schedule's chip is Mom-only (not Dad's link, not with Budget off) and index.html never reads gifts/
 *   run:  node test_people_dates.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm"), cp = require("child_process");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }

const SRC = fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let MAIN = null; try { MAIN = cp.execSync("git show origin/main:gifts.js", { cwd: __dirname, encoding: "utf8", maxBuffer: 64 << 20 }); } catch (e) {}

function el(id, here) { return { id, innerHTML: "", value: "", classList: { contains() { return false; }, add() {}, remove() {} }, querySelector(q) { return here && q === "#gf-page" ? {} : null; }, style: {}, focus() {}, appendChild() {} }; }
function makeCtx(src) {
  const S = { writes: [], toasts: [], dry: false, mom: true, today: "2026-12-10", LS: {} };
  const nodes = {};
  const document = { getElementById(id) { return nodes[id] || (nodes[id] = el(id)); }, createElement(t) { return el(t); }, head: { appendChild() {} }, activeElement: null, querySelector() { return null; } };
  const db = { ref(p) { return { set(v) { S.writes.push({ op: "set", path: p, val: JSON.parse(JSON.stringify(v)) }); }, update(v) { S.writes.push({ op: "update", path: p, val: JSON.parse(JSON.stringify(v)) }); }, remove() { S.writes.push({ op: "remove", path: p }); }, push(v) { S.writes.push({ op: "push", path: p, val: v }); }, on() {}, once() { return Promise.resolve({ val: () => null }); } }; } };
  const ctx = { console, Date, Math, JSON, document, db, _todayStr: () => S.today, _dryRun: () => S.dry, momHere: () => S.mom, gwShowToast: m => S.toasts.push(m), confirm: () => true,
    HA_LS: { getItem: k => (k in S.LS ? S.LS[k] : null), setItem: (k, v) => { S.LS[k] = String(v); } }, tab: "moms-plan", mpSubView: "gifts", scrollTo() {} };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext("const ROSTER_DEF=[{id:'kidA',name:'Rowan',color:'#2563eb'},{id:'kidB',name:'Tess',color:'#16a34a'}];", ctx);
  vm.runInContext(src, ctx);
  return { ctx, S, T: ctx._gfTest };
}
const N = makeCtx(SRC), W = N.ctx, T = N.T, PD = T.pd, S = N.S;
const root = el("content");
const clone = o => JSON.parse(JSON.stringify(o));
function reset(d, today) { S.writes.length = 0; S.toasts.length = 0; S.dry = false; S.mom = true; S.today = today || "2026-12-10"; T.setData(clone(d || {})); T.reset(); T.setRoot(root, "<nav/>"); }
const nonLog = () => S.writes.filter(w => w.path !== "gifts/log");
// GIFTAUTOALL (2026-12-24): each tap saves by itself, so a visit's updates are read together, as the database would end up
const visit = () => { const o = {}; nonLog().forEach(w => Object.keys(w.val || {}).forEach(k => { const m = /^(dates\/[^/]+)\/(?:(gets)\/)?([^/]+)$/.exec(k), r = m && o[m[1]];
  if (!r) { o[k] = w.val[k]; return; } const at = m[2] ? (r.gets = r.gets || {}) : r; if (w.val[k] == null) delete at[m[3]]; else at[m[3]] = w.val[k]; if (r.gets && !Object.keys(r.gets).length) delete r.gets; })); return o; };
const onlyOn = p => nonLog().length > 0 && nonLog().every(w => w.op === "update" && w.path === p);
const person = pid => (T.data().people || {})[pid] || {};

const PEOPLE = () => ({
  "k_kidA": { birthday: "2015-12-03", bdayGets: { present: true } },                // Rowan: Dec 3 (already passed this month), turns 11
  "p-nan": { name: "Nana Fig", group: "mom", birthday: "1951-12-25", bdayGets: { card: true, call: true } },   // Dec 25, turns 75
  "p-pip": { name: "Pip Wren", group: "friends", birthday: "--01-05" },             // Jan 5, no year
  "p-leap": { name: "Lark Moss", group: "dad", birthday: "2016-02-29" },            // Feb 29 → Feb 28 2027, turns 11
  "p-ann": { name: "Ivo Pell", group: "dad", dates: { d1: { kind: "anniversary", date: "1999-11-30", gets: { card: true }, ts: 1 }, d2: { kind: "other", label: "Gotcha day", date: "--06-14", ts: 2 } } },
  "p-none": { name: "Zed Quill", group: "friends" },                                // no date
  "p-coach": { name: "Coach Ana", group: "teachers" } });                           // no date
const ITEMS = () => ({
  i1: { occ: "x", pids: ["k_kidA"], sec: "parents", name: "Secret Robot Kit", status: "here", paid: 49.99, ts: 1 },
  i2: { occ: "x", pids: ["p-nan"], sec: "parents", name: "Velvet Scarf Idea", status: "idea", plan: 30, ts: 2 },
  i3: { occ: "x", pids: ["p-pip"], sec: "parents", name: "Kite From Others", status: "idea", from: "p-ann", ts: 3 } });
const OCCS = () => ({ x: { name: "Christmas 2026", kind: "christmas", date: "2026-12-25", budget: 777, secs: { parents: { name: "From Mom & Dad", emoji: "🎁", order: 0 } } } });
const D = () => ({ occasions: OCCS(), people: PEOPLE(), items: ITEMS(), plan: { x: { "k_kidA": { budget: 150 } } } });

console.log("\n# the block");
{
  const a = SRC.indexOf("// PEOPLEDATES_START"), b = SRC.indexOf("// PEOPLEDATES_END"), blk = SRC.slice(a, b);
  ok("marked block PEOPLEDATES_START … PEOPLEDATES_END, once", a > 0 && b > a && SRC.indexOf("// PEOPLEDATES_START", a + 1) < 0);
  ok("…cites her words and the date", /Master birthday list/.test(blk) && /2026-12-02/.test(blk));
  ok("the block writes nothing itself (ticks + dates ride the person's ONE update) and never calls db", !/\bwrite\(/.test(blk) && !/db\.ref/.test(blk));
  ok("no starter categories added (GF_GROUPS unchanged vs origin/main)", !MAIN || (MAIN.match(/const GF_GROUPS=[^\n]*/) || [])[0] === (SRC.match(/const GF_GROUPS=[^\n]*/) || [])[0]);
  const blockOf = (s, n) => { const i = s.indexOf("// " + n + "_START"), j = s.indexOf("// " + n + "_END"); return i >= 0 && j > i ? s.slice(i, j) : null; };
  ok("nothing of PEOPLEDATES in the reminders (GIFTS_REMIND)", !!blockOf(SRC, "GIFTS_REMIND") && !/PEOPLEDATES|\bpd(Sheet|Changes|Apply|View|Ticks)\(/.test(blockOf(SRC, "GIFTS_REMIND")));   // it changes for its own reasons (GIFTWHEN)
  // (2026-12-25: later features may change these two blocks — GIFTEACH does — so the check is that PEOPLEDATES stays out of them)
  ok("nothing of PEOPLEDATES in the 🎂 nudge + birthdays (GIFTS_OCC)", !!blockOf(SRC, "GIFTS_OCC") && !/PEOPLEDATES|\bpd(Sheet|Changes|Apply|View|Ticks)\(/.test(blockOf(SRC, "GIFTS_OCC")));
  ok("nothing of PEOPLEDATES in Dad's sharing (GIFTS_DAD)", !!blockOf(SRC, "GIFTS_DAD") && !/PEOPLEDATES|\bpd(Sheet|Changes|Apply|View|Ticks)\(/.test(blockOf(SRC, "GIFTS_DAD")));
  if (!MAIN) console.log("  (origin/main not readable — control checks skipped)");
}

console.log("\n# a date row → the stored form");
{
  const ds = x => PD.dateStr(x);
  ok("with a year → YYYY-MM-DD", ds({ m: "6", d: "4", y: "2001" }).date === "2001-06-04");
  ok("no year → --MM-DD (what nextBday already reads)", ds({ m: "12", d: "31", y: "" }).date === "--12-31");
  ok("Feb 29 with no year is fine", ds({ m: "2", d: "29", y: "" }).date === "--02-29");
  ok("Feb 29 in a leap year is fine", ds({ m: "2", d: "29", y: "2016" }).date === "2016-02-29");
  ok("Feb 30 → February only has 29 days", ds({ m: "2", d: "30", y: "" }).err === "February only has 29 days");
  ok("Feb 29 2023 → says why", /no 29th/.test(ds({ m: "2", d: "29", y: "2023" }).err || ""));
  ok("April 31 → says why", /April only has 30 days/.test(ds({ m: "4", d: "31", y: "" }).err || ""));
  ok("no month / no day → says why", /month and a day/.test(ds({ m: "", d: "3" }).err || "") && /month and a day/.test(ds({ m: "3", d: "" }).err || ""));
  ok("a 2-number year → says why", /4 numbers/.test(ds({ m: "3", d: "3", y: "12" }).err || ""));
}

console.log("\n# ticks save to the right leaf, inside the person's ONE update");
{
  reset(D());
  W.gfEditPerson("p-nan");
  ok("the form starts from what's saved", JSON.stringify(T.edit().form.bdayGets) === JSON.stringify({ card: true, call: true }));
  W.gfPdTick("b", "text"); W.gfPdTick("b", "call"); W.gfSave();
  ok("one update of gifts/people/p-nan per tap, nothing else", nonLog().length === 2 && onlyOn("gifts/people/p-nan"), nonLog());
  const v = visit();
  ok("…bdayGets/text = true, bdayGets/call = null, card untouched", v["bdayGets/text"] === true && v["bdayGets/call"] === null && !("bdayGets/card" in v), v);
  ok("…never a whole bdayGets object", !("bdayGets" in v));
  ok("…only the ticks: no other field is sent again", Object.keys(v).length === 2, v);
  ok("this device's copy matches", JSON.stringify(person("p-nan").bdayGets) === JSON.stringify({ card: true, text: true }) && person("p-nan").birthday === "1951-12-25");
  ok("…and its log line, as before", S.writes.some(x => x.path === "gifts/log" && /Edited person: Nana Fig/.test(x.val.text)));
  S.writes.length = 0; W.gfEditPerson("p-nan"); W.gfSave();
  ok("nothing changed → nothing written", S.writes.length === 0, S.writes);
  S.writes.length = 0; W.gfEditPerson("p-nan"); W.gfPdTick("b", "card"); W.gfPdTick("b", "text"); W.gfSave();
  ok("unticking everything removes them all (nothing ticked is allowed)", visit()["bdayGets/card"] === null && visit()["bdayGets/text"] === null && !("bdayGets" in person("p-nan")));
  // a kid (roster person never saved under gifts/people)
  reset(D()); delete T.data().people.k_kidB; W.gfEditPerson("k_kidB"); W.gfPdTick("b", "present"); W.gfSave();
  const kw = nonLog()[0] || {};
  ok("a kid's first save: gifts/people/k_kidB with group kids + bdayGets/present", kw.path === "gifts/people/k_kidB" && kw.val.group === "kids" && kw.val.kid === "kidB" && kw.val["bdayGets/present"] === true, kw);
  // dry-run
  reset(D()); S.dry = true; W.gfEditPerson("p-nan"); W.gfPdTick("b", "text"); W.gfPdAdd(); W.gfPdSet(0, "m", "3"); W.gfPdSet(0, "d", "3"); W.gfSave();
  ok("dry-run: nothing written at all", S.writes.length === 0, S.writes);
  // a tick that isn't one of the four does nothing
  reset(D()); W.gfEditPerson("p-nan"); W.gfPdTick("b", "money"); ok("an unknown tick is ignored", !("money" in T.edit().form.bdayGets));
  W.gfCancel(); ok("Cancel writes nothing", S.writes.length === 0);
}

console.log("\n# extra dates: add · edit · remove");
{
  reset(D());
  W.gfEditPerson("p-pip"); W.gfPdAdd(); W.gfPdSet(0, "m", "6"); W.gfPdSet(0, "d", "14"); W.gfPdSet(0, "y", "2001"); W.gfPdTick(0, "present"); W.gfPdTick(0, "call");
  W.gfPdAdd(); W.gfPdSet(1, "kind", "other"); W.gfPdSet(1, "label", "  Gotcha day "); W.gfPdSet(1, "m", "9"); W.gfPdSet(1, "d", "3");
  W.gfSave();
  let v = visit();
  const keys = Object.keys(v).filter(k => /^dates\//.test(k));
  ok("two new dates/<did> records, only on this person", onlyOn("gifts/people/p-pip") && keys.length === 2 && keys.every(k => /^dates\/[A-Za-z0-9-]+$/.test(k)) && keys[0] !== keys[1], keys);
  const recs = keys.map(k => v[k]);
  const ann = recs.find(r => r.kind === "anniversary"), oth = recs.find(r => r.kind === "other");
  ok("anniversary: date 2001-06-14, gets present + call, no label", ann && ann.date === "2001-06-14" && JSON.stringify(ann.gets) === JSON.stringify({ present: true, call: true }) && !("label" in ann) && ann.ts > 0, ann);
  ok("other: her label (trimmed), --09-03, no gets when nothing ticked", oth && oth.label === "Gotcha day" && oth.date === "--09-03" && !("gets" in oth), oth);
  const L = Object.keys(person("p-pip").dates || {});
  ok("this device's copy has both", L.length === 2);
  const annId = keys.find(k => v[k].kind === "anniversary").slice(6), othId = keys.find(k => v[k].kind === "other").slice(6);
  // edit: day + a tick
  S.writes.length = 0; W.gfEditPerson("p-pip");
  const fi = T.edit().form.dates.findIndex(x => x.id === annId);
  ok("the form reads month/day/year back", T.edit().form.dates[fi].m === "6" && T.edit().form.dates[fi].d === "14" && T.edit().form.dates[fi].y === "2001");
  W.gfPdSet(fi, "d", "15"); W.gfPdTick(fi, "call"); W.gfPdTick(fi, "text"); W.gfSave();
  v = visit();
  ok("edit: only the changed leaves — date, gets/call, gets/text", v["dates/" + annId + "/date"] === "2001-06-15" && v["dates/" + annId + "/gets/call"] === null && v["dates/" + annId + "/gets/text"] === true &&
    Object.keys(v).filter(k => /^dates\//.test(k)).length === 3, v);
  ok("…the other date untouched", !Object.keys(v).some(k => k.indexOf(othId) >= 0));
  ok("…this device's copy", person("p-pip").dates[annId].date === "2001-06-15" && JSON.stringify(person("p-pip").dates[annId].gets) === JSON.stringify({ present: true, text: true }) && person("p-pip").dates[annId].ts > 0);
  // edit: kind → other with a label; then back to anniversary drops the label
  S.writes.length = 0; W.gfEditPerson("p-pip"); let i2 = T.edit().form.dates.findIndex(x => x.id === annId);
  W.gfPdSet(i2, "kind", "other", 1); W.gfPdSet(i2, "label", "Wedding vow day"); W.gfSave(); v = visit();
  ok("kind → other: kind + label leaves", v["dates/" + annId + "/kind"] === "other" && v["dates/" + annId + "/label"] === "Wedding vow day");
  S.writes.length = 0; W.gfEditPerson("p-pip"); i2 = T.edit().form.dates.findIndex(x => x.id === annId);
  W.gfPdSet(i2, "kind", "anniversary", 1); W.gfSave(); v = visit();
  ok("back to anniversary: label = null", v["dates/" + annId + "/kind"] === "anniversary" && v["dates/" + annId + "/label"] === null && !("label" in person("p-pip").dates[annId]));
  // remove
  S.writes.length = 0; W.gfEditPerson("p-pip"); i2 = T.edit().form.dates.findIndex(x => x.id === othId); W.gfPdDel(i2); W.gfSave(); v = visit();
  ok("remove: dates/<did> = null, only that one", v["dates/" + othId] === null && Object.keys(v).filter(k => /^dates\//.test(k)).length === 1 && !(othId in person("p-pip").dates));
  // remove the last → the whole dates node goes from this device's copy
  S.writes.length = 0; W.gfEditPerson("p-pip"); W.gfPdDel(0); W.gfSave();
  ok("the last date removed → no dates left on the person", visit()["dates/" + annId] === null && !("dates" in person("p-pip")));
  // a date added on another device while the form was open stays
  reset(D()); W.gfEditPerson("p-ann"); T.data().people["p-ann"].dates.d9 = { kind: "other", label: "From the iPad", date: "--04-01", ts: 9 }; W.gfPdDel(0); W.gfSave(); v = visit();
  ok("a date this form never showed is never removed", v["dates/d1"] === null && !("dates/d9" in v) && person("p-ann").dates.d9 && person("p-ann").dates.d2);
  // bad date: nothing written, form stays open
  reset(D()); W.gfEditPerson("p-pip"); W.gfPdAdd(); W.gfPdSet(0, "m", "4"); W.gfPdSet(0, "d", "31"); W.gfSave();
  ok("a bad date: nothing written, the form stays open, she's told why", S.writes.length === 0 && T.edit() && T.edit().kind === "person" && /April only has 30 days/.test(S.toasts.join("|")));
  W.gfPdSet(0, "d", ""); W.gfSave(); ok("…a missing day too", S.writes.length === 0 && /month and a day/.test(S.toasts.join("|")));
  // ＋ Add a person from the list (new person: name, category, birthday, ticks, a date)
  reset(D()); W.gfGo("dates"); W.gfPdCat("friends"); W.gfDatesAdd();
  ok("＋ Add a person opens the person form in the category she's looking at", T.edit().kind === "person" && !T.edit().id && T.edit().form.group === "friends");
  W.gfSet("name", "Juno Vale"); W.gfSet("birthday", "1990-07-04"); W.gfPdTick("b", "text"); W.gfPdAdd(); W.gfPdSet(0, "m", "10"); W.gfPdSet(0, "d", "1"); W.gfSave();
  const nw = nonLog()[0] || {};
  ok("…ONE update of the new person: name, group, birthday, bdayGets/text, a dates record, ts", nw.op === "update" && /^gifts\/people\/p-juno-vale$/.test(nw.path) && nw.val.group === "friends" && nw.val.birthday === "1990-07-04" && nw.val["bdayGets/text"] === true && Object.keys(nw.val).some(k => /^dates\//.test(k)) && nw.val.ts > 0, nw);
  ok("…back on the list, which now shows them", T.view() === "dates" && /Juno Vale/.test(root.innerHTML));
  // a form built without these fields (anything that skips pdForm) changes nothing here
  ok("a form without ticks/dates → no extra paths", JSON.stringify(PD.changes({ name: "x" }, {})) === "{}");
  ok("slash paths onto this device's copy, empty parents dropped (as the database drops them)", JSON.stringify(PD.apply({ a: 1, dates: { q: { gets: { card: true } } } }, { "dates/q/gets/card": null, "bdayGets/call": true })) === JSON.stringify({ a: 1, bdayGets: { call: true } }));
}

console.log("\n# the birthday still drives the 🎂 nudge exactly as before (control: origin/main's gifts.js)");
if (MAIN) {
  const O = makeCtx(MAIN);
  const days = ["2026-11-20", "2026-12-10", "2027-01-01", "2027-02-01", "2028-02-10"];
  for (const t of days) {
    reset(D(), t); O.S.today = t; O.T.setData(clone(D())); O.T.reset(); const oroot = el("content"); O.T.setRoot(oroot, "<nav/>");
    const pick = T2 => JSON.stringify(T2.oc.nudges().map(x => [x.p.id, x.nb.iso, x.nb.age, x.nb.days]));
    ok("nudges on " + t + " match origin/main", pick(T) === pick(O.T), [pick(T), pick(O.T)]);
    T.setOcc("x"); T.draw(); O.T.setOcc("x"); O.T.draw();
    const cards = h => (h.match(/<div class="gf-card gf-nudge">[\s\S]*?<\/button><\/div>/g) || []).join("");
    ok("…and the 🎂 cards draw the same", cards(root.innerHTML) === cards(oroot.innerHTML) && (t !== "2026-12-10" || /Nana Fig turns 75/.test(cards(root.innerHTML))));
  }
  reset(D(), "2026-12-10"); W.gfEditPerson("p-nan"); W.gfPdTick("b", "present"); W.gfPdAdd(); W.gfPdSet(0, "m", "12"); W.gfPdSet(0, "d", "12"); W.gfSave();
  ok("ticks + an extra date in 2 days: the birthday field is untouched and an extra date makes NO nudge", person("p-nan").birthday === "1951-12-25" && !T.oc.nudges().some(x => x.nb.iso === "2026-12-12"));
} else ok("origin/main readable for the control", false);

console.log("\n# the list: 12 months from this month");
{
  reset(D(), "2026-12-10");
  const E = PD.entries("2026-12-10"), rows = E.map(e => [e.p.id, e.kind, e.iso]);
  ok("every date once, starting Dec 1 2026, ending before Dec 1 2027", E.length === 6 && E.every(e => e.iso >= "2026-12-01" && e.iso < "2027-12-01"), rows);
  ok("in date order, December → January wrap", JSON.stringify(rows.map(r => r[2])) === JSON.stringify(["2026-12-03", "2026-12-25", "2027-01-05", "2027-02-28", "2027-06-14", "2027-11-30"]), rows);
  ok("Feb 29 shows on Feb 28 in a common year, turns 11", E[3].p.id === "p-leap" && E[3].age === 11);
  ok("a birth year → 'turns N'; none → just Birthday", E[0].age === 11 && E[2].age === null);
  T.setRoot(root, "<nav/>"); W.gfGo("dates"); const h = root.innerHTML;
  const months = (h.match(/<span>(January|February|March|April|May|June|July|August|September|October|November|December) (\d{4})<\/span>/g) || []).map(s => s.replace(/<\/?span>/g, ""));
  ok("month headings: December 2026, January 2027, February 2027, June 2027, November 2027 (empty months left out)", JSON.stringify(months) === JSON.stringify(["December 2026", "January 2027", "February 2027", "June 2027", "November 2027"]), months);
  ok("page title is 🎂 People & dates", /<div class="gf-title">🎂 People &amp; dates<\/div>/.test(h));
  ok("a row: day, name, what, category, ticks", /<span class="pd-day">25<\/span><span class="gf-pn">Nana Fig<span class="gf-pc">🎂 Birthday · turns 75 · 👩 Mom&#39;s side<\/span><\/span><span class="pd-gets"><span title="Card">✉️<\/span><span title="Call">📞<\/span><\/span>/.test(h));
  ok("Feb 29 row shows the 28th", /<span class="pd-day">28<\/span><span class="gf-pn">Lark Moss<span class="gf-pc">🎂 Birthday · turns 11 · 👨 Dad&#39;s side/.test(h));
  ok("anniversary + her own label", /Ivo Pell<span class="gf-pc">💍 Anniversary · 👨 Dad&#39;s side/.test(h) && /Ivo Pell<span class="gf-pc">⭐ Gotcha day · 👨 Dad&#39;s side/.test(h));
  ok("a kid, in Kids", /Rowan<span class="gf-pc">🎂 Birthday · turns 11 · 👧 Kids/.test(h));
  ok("a date already past this month is faded, a later one isn't", /pd-row pd-past" onclick="gfEditPerson\('k_kidA'\)"/.test(h) && /class="gf-prow pd-row" onclick="gfEditPerson\('p-nan'\)"/.test(h));
  ok("nothing ticked → no icons on that row", /Pip Wren<span class="gf-pc">🎂 Birthday · 🤝 Friends<\/span><\/span><\/button>/.test(h));
  ok("tapping a row opens that person's editor", (W.gfEditPerson("p-leap"), T.edit().kind === "person" && T.edit().id === "p-leap" && /On their birthday they get/.test(root.innerHTML)));
  W.gfCancel();
  // the leap year itself
  reset(D(), "2028-01-15"); const L = PD.entries("2028-01-15").find(e => e.p.id === "p-leap");
  ok("in a leap year Feb 29 is Feb 29, turns 12", L.iso === "2028-02-29" && L.age === 12);
  reset(D(), "2027-02-10"); ok("from Feb 2027 the 28th is still in this month's list", PD.entries("2027-02-10").find(e => e.p.id === "p-leap").iso === "2027-02-28");
  reset(D(), "2026-01-31"); const J = PD.entries("2026-01-31").map(e => e.iso);
  ok("from January: January first, December last", J[0].slice(0, 7) === "2026-01" && J[J.length - 1].slice(0, 7) === "2026-12" && J.every(x => x < "2027-01-01"), J);
}

console.log("\n# category filter + No date yet");
{
  reset(D(), "2026-12-10"); W.gfGo("dates"); let h = root.innerHTML;
  const chips = (h.match(/class="gf-grp[^"]*" onclick="gfPdCat\('([^']*)'\)"/g) || []).map(s => s.match(/gfPdCat\('([^']*)'\)/)[1]);
  ok("chips: Everyone + only categories that have people", JSON.stringify(chips) === JSON.stringify(["", "kids", "mom", "dad", "friends", "teachers"]), chips);
  const noneCard = h.slice(h.indexOf("📭 No date yet"));
  ok("No date yet: Zed Quill, Coach Ana and the kid with no birthday, at the bottom", h.indexOf("📭 No date yet") > h.indexOf("November 2027") && /Coach Ana/.test(noneCard) && /Zed Quill/.test(noneCard) && /Tess/.test(noneCard) && !/Nana Fig|Pip Wren/.test(noneCard));
  ok("…tapping one opens their editor", /gfEditPerson\('p-none'\)/.test(noneCard));
  W.gfPdCat("friends"); h = root.innerHTML;
  ok("Friends: only Pip Wren's date, Zed Quill under No date yet", /Pip Wren/.test(h) && /Zed Quill/.test(h) && !/Nana Fig|Ivo Pell|Rowan|Coach Ana|Tess/.test(h));
  ok("…the Friends chip is lit", /class="gf-grp on" onclick="gfPdCat\('friends'\)"/.test(h));
  W.gfPdCat("teachers"); h = root.innerHTML;
  ok("Teachers: no dates → says so; Coach Ana under No date yet", /No dates yet in this category/.test(h) && /Coach Ana/.test(h) && !/Zed Quill/.test(h));
  PD.setCat("gone-group"); W.gfGo("dates"); ok("a category with nobody → back to Everyone", PD.cat() === "" && /Nana Fig/.test(root.innerHTML));
  // her own category (made in Gifts) shows up
  reset(Object.assign(D(), { groups: { work: { name: "Work", emoji: "💼", order: 60 } } }), "2026-12-10"); T.data().people["p-boss"] = { name: "Kit Dorn", group: "work", birthday: "--03-08" };
  W.gfGo("dates"); ok("her own category gets a chip and shows on the row", /gfPdCat\('work'\)">💼 Work/.test(root.innerHTML) && /Kit Dorn<span class="gf-pc">🎂 Birthday · 💼 Work/.test(root.innerHTML));
}

console.log("\n# secrecy: never a present, an idea, a budget, a total or a dollar");
{
  reset(D(), "2026-12-10");
  W.gfGoDates = 1; W.renderGifts(root, "<nav/>"); const h = root.innerHTML;
  ok("Schedule's door opened the list", T.view() === "dates" && /People &amp; dates/.test(h) && !W.gfGoDates);
  ok("no present or idea names (ours, an idea, someone else's)", !/Secret Robot Kit|Velvet Scarf Idea|Kite From Others/.test(h));
  ok("no dollar sign, no amounts", h.indexOf("$") < 0 && !/49\.99|777|150/.test(h));
  ok("no budget, total, paid, occasion bar, views, gift reminders or nudges", !/budget|paid|Christmas 2026|gf-occs|gf-views|gf-bar|gf-nudge|gf-rem\b|gf-remrow/i.test(h));   // ⏰ is allowed since step 2 (PEOPLEREMIND: ⏰ Reminder times); GIFTS_REMIND's card is gf-rem
  for (const c of ["", "kids", "mom", "dad", "friends"]) { W.gfPdCat(c); const x = root.innerHTML; ok("…still none with the filter on '" + (c || "Everyone") + "'", x.indexOf("$") < 0 && !/Secret Robot Kit|Velvet Scarf Idea|Kite From Others|budget/i.test(x)); }
  W.gfEditPerson("k_kidA"); const ed = root.innerHTML;
  ok("the list behind an open person form shows none either", ed.slice(0, ed.indexOf('id="gf-sheet"')).indexOf("$") < 0 && !/Secret Robot Kit/.test(ed));
  W.gfCancel();
  ok("the person form itself has no money fields", !/💲|budget/i.test(ed.slice(ed.indexOf('id="gf-sheet"'))));
}

console.log("\n# the doors");
{
  // Door 2: Gifts ▸ People has the link; a person's page shows their dates
  reset(D(), "2026-12-10"); T.setOcc("x"); T.draw(); let h = root.innerHTML;
  ok("Gifts ▸ People: a 🎂 People & dates link", /onclick="gfGo\('dates'\)">🎂 People &amp; dates<\/button>/.test(h));
  W.gfOpenPerson("p-nan"); h = root.innerHTML;
  ok("a person's page shows their dates + ticks", /🎂 Birthday · turns 75 · Dec 25 <span class="pd-gets"><span title="Card">✉️<\/span><span title="Call">📞<\/span><\/span>/.test(h));
  W.gfOpenPerson("p-none"); ok("…or says there are none yet", /🎂 No dates yet — ✏️ to add them/.test(root.innerHTML));
  W.gfEditPerson("p-ann"); h = root.innerHTML;
  ok("✏️ opens the same form, with the ticks and the dates", /On their birthday they get/.test(h) && /Other dates/.test(h) && /＋ Add a date/.test(h) && (h.match(/onclick="gfPdTick\('b','(present|card|text|call)'\)"/g) || []).length === 4);
  ok("…each date: kind, her label (other only), month, day, year, its 4 ticks, ✕", (h.match(/onclick="gfPdTick\('0','/g) || []).length === 4 && (h.match(/onclick="gfPdTick\('1','/g) || []).length === 4 && /value="Gotcha day"/.test(h) && /<option value="11" selected>November<\/option>/.test(h) && /<option value="30" selected>30<\/option>/.test(h) && /value="1999"/.test(h) && /gfPdDel\(1\)/.test(h));
  ok("…the tick words: 🎁 Present ✉️ Card 💬 Text 📞 Call", /🎁 Present<\/button>.*✉️ Card<\/button>.*💬 Text<\/button>.*📞 Call<\/button>/.test(h));
  W.gfCancel();
  // a fresh visit to Gifts opens on presents; a redraw on the list stays on the list
  reset(D()); W.gfGoDates = 1; W.renderGifts(el("content"), ""); ok("flag → list", T.view() === "dates");
  W.renderGifts(el("content", true), ""); ok("a redraw while on the list stays on it", T.view() === "dates");
  W.renderGifts(el("content"), ""); ok("a fresh visit to 🎁 Gifts opens on the presents", T.view() === "people");
  S.mom = false; const kidEl = el("content"); W.gfGoDates = 1; W.renderGifts(kidEl, "");
  ok("not Mom: 🔒 Mom only, nothing drawn", /Mom only/.test(kidEl.innerHTML) && !/People &amp; dates|Nana Fig/.test(kidEl.innerHTML));
  W.gfGoDates = 0;
  // Dad's shared view never draws the list
  const dad = SRC.slice(SRC.indexOf("// GIFTS_DAD_START"), SRC.indexOf("// GIFTS_DAD_END"));
  ok("Dad's shared view never calls the list", !/datesView|pdOf|pdEntries|gfDates/.test(dad));

  // Door 1: index.html
  const g0 = HTML.indexOf("// GIFTS_START"), g1 = HTML.indexOf("// GIFTS_END"), gblk = HTML.slice(g0, g1);
  ok("mpDatesPill lives in the GIFTS block, once", /function mpDatesPill\(pad\)\{/.test(gblk) && (HTML.match(/function mpDatesPill\(/g) || []).length === 1);
  const fn = (gblk.match(/function mpDatesPill\(pad\)\{[\s\S]*?\n\}/) || [""])[0];
  const run = env => { const c = Object.assign({}, env); vm.createContext(c); vm.runInContext(fn, c); return c.mpDatesPill(); };
  const base = { momHere: () => true, _kioskD: () => false, areaOn: k => true };
  const on = run(base);
  ok("Mom: the chip '🎂 People & dates'", /id="mp-dates-pill"/.test(on) && on.indexOf("\u{1F382} People &amp; dates") > 0);
  ok("…it asks for the list and opens Gifts (gifts.js loads there)", /onclick="window\.gfGoDates=1;mpGoto\('gifts'\)"/.test(on));
  ok("not Mom → no chip", run(Object.assign({}, base, { momHere: () => false })) === "");
  ok("Dad's link → no chip", run(Object.assign({}, base, { _kioskD: () => true })) === "");
  ok("Budget area off (where Gifts isn't) → no chip", run(Object.assign({}, base, { areaOn: k => k !== "budget" })) === "");
  ok("on both Schedule rows, guarded, after Trips", /mpTripsPill\(false,'0 12px 8px'\):''\)[^\n]*\n    \+\(\(typeof mpDatesPill==="function"\)\?mpDatesPill\('0 12px 8px'\):''\)/.test(HTML) && /h\+=mpTripsPill\(false\);[^\n]*\n  if\(typeof mpDatesPill==="function"\) h\+=mpDatesPill\(\);/.test(HTML));
  ok("index.html never reads gifts/ itself", !/db\.ref\(\s*["'`]gifts/.test(HTML) && !/db\.ref\(\s*["'`]gifts/.test(fn));
  ok("index.html never loads gifts.js at start-up (only through giftsLoad)", (HTML.match(/["']gifts\.js/g) || []).length === 2 && /function giftsLoad\(/.test(gblk));
}

console.log("\n# phone width (~400px): nothing typed wider than the screen");
{
  const css = PD.css, px = (css.match(/(?:^|[;{\s])(?:min-)?width:\s*(\d+)px/g) || []).map(w => +w.match(/(\d+)px/)[1]);
  ok("no fixed width over 120px in the list or the editor", px.every(n => n <= 120), px);
  ok("rows shrink (min-width:0 / wrap) and long names break", /\.pd-row \.gf-pn\{overflow-wrap:anywhere\}/.test(css) && /\.pd-edr\{display:flex;flex-wrap:wrap/.test(css) && /\.pd-edr select,\.pd-edr input\{flex:1 1 96px;width:auto;min-width:0\}/.test(css));
  ok("ticks + filter chips wrap (gf-picks / gf-grps are flex-wrap)", /\.gf-picks\{display:flex;flex-wrap:wrap/.test(SRC) && /\.gf-grps\{display:flex;flex-wrap:wrap/.test(SRC));
  ok("the chip is width:100% inside a max-width:520px row, like Seasons'", /max-width:520px;margin:0 auto"><button id="mp-dates-pill"[^>]*width:100%/.test(HTML));
  ok("PD_CSS is loaded with Gifts' styles", /GF_CSS\+RC_CSS\+OCC_CSS\+GRP_CSS\+PD_CSS/.test(SRC));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
