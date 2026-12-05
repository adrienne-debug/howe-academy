/*
 * Node tests for 🎉 Seasons & Events — SEASONTIME (approved by Mom, the app's owner, 2026-12-04 "Yes, build it"). Another family's
 * mom put an idea on a day and could not find where to put a time.
 *   1. ⏰ Time beside ↪ Move on every scheduled day (the idea's When rows; the card, for the next day ahead) opens a small pop-up:
 *      Time + the existing Ends / "⏰ Hold this time". Save writes ONLY that day's time (+ mins / hold set or removed, never
 *      false/0): calendar/events/<id>/time, or for a 🤐 date …/on/<id>/time. Never its date or who. Empty = no time.
 *   2. the 📅 pop-up's time label says to type it first (one day / pick days; not ↪ Move, not every week); a day saved with no
 *      time says "· add a time any time with ⏰ Time".
 *   3. the row shows the time ("📅 Tue Dec 15 · 11:30 AM") on the card and in the When rows.
 * Mom only; ?dryrun=1 writes nothing.
 *
 * HOUSE RULE: the control is THIS tree's seasons.js with the feature taken out — the SEASONTIME_START…SEASONTIME_END block removed
 * and each tagged line put back from a literal before/after pair, each found exactly once. The test never reads another branch.
 * The calendar's REAL evMin / evHoldMins / evHeld / fromMin / evHoldRelay are cut out of index.html.
 *
 *   run:  node test_season_time.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }
const SRC = fs.readFileSync(path.join(__dirname, "seasons.js"), "utf8");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
function fnSrc(name) {
  const i = HTML.indexOf("\nfunction " + name + "(");
  if (i < 0) throw new Error("not found in index.html: " + name);
  let j = HTML.indexOf("{", i), d = 0, k = j;
  for (; k < HTML.length; k++) { const c = HTML[k]; if (c === "{") d++; else if (c === "}") { d--; if (!d) break; } }
  return HTML.slice(i + 1, k + 1);
}
const EVSRC = ["evMin", "evHoldMins", "evHeld", "fromMin", "evHoldRelay"].map(fnSrc).join("\n");

// ── the control: this tree, feature out ─────────────────────────────────────
const PAIRS = [   // [as it is in the feature, as it was before]
  ["↪ Move</button>'+tmBtn(it.id,W.filter(w=>w.d>=today())[0].id);   // SEASONTIME: ⏰ Time for the next day ahead\n", "↪ Move</button>';\n"],
  ["↪ Move</button>'+tmBtn(it.id,w.id)/* SEASONTIME */+'<button class=\"sn-tool\" onclick=\"snUnsched(", "↪ Move</button><button class=\"sn-tool\" onclick=\"snUnsched("],
  ['field("time",(mv||e.mode==="week")?"Time (optional)":TM_FIRST/* SEASONTIME */,"2:00 PM")', 'field("time","Time (optional)","2:00 PM")'],
  ['+" → "+fmtDay(d)+(time?"":TM_LATER/* SEASONTIME */));', '+" → "+fmtDay(d));'],
  ['if(!e||(e.type!=="sched"&&e.type!=="sntime"/* SEASONTIME */)||!el)return;', 'if(!e||e.type!=="sched"||!el)return;'],
  ['menuSheet():snEdit.type==="sntime"?tmSheet()/* SEASONTIME */:(snEdit.type==="sched"', 'menuSheet():(snEdit.type==="sched"'],
];
const count = (s, x) => s.split(x).length - 1;
const A0 = SRC.indexOf("// SEASONTIME_START"), A1 = SRC.indexOf("// SEASONTIME_END");
const BLOCK = A0 >= 0 && A1 > A0 ? SRC.slice(A0, A1 + "// SEASONTIME_END\n".length) : "";
let CONTROL = BLOCK ? SRC.replace(BLOCK, "") : SRC;
PAIRS.forEach(([now, was]) => { CONTROL = CONTROL.split(now).join(was); });

console.log("\n# the control really lacks the feature");
{
  ok("the block is there exactly once", count(SRC, "// SEASONTIME_START") === 1 && count(SRC, "// SEASONTIME_END") === 1 && BLOCK.length > 1000);
  PAIRS.forEach(([now], i) => ok("tagged line " + (i + 1) + " is in the feature exactly once", count(SRC, now) === 1));
  ok("every tagged line is marked SEASONTIME", PAIRS.every(([now]) => /SEASONTIME/.test(now)));
  ok("outside the block, SEASONTIME appears only on the tagged lines", count(SRC.replace(BLOCK, ""), "SEASONTIME") === PAIRS.length);
  ok("the control has no SEASONTIME, no snTime, no ⏰ Time button, no new words", !/SEASONTIME|snTime|tmBtn|tmSheet|TM_FIRST|TM_LATER|sntime|⏰ Time<|type it first|add a time any time/.test(CONTROL));
  let okSyntax = true; try { new vm.Script(CONTROL); new vm.Script(SRC); } catch (e) { okSyntax = false; }
  ok("both the feature and the control parse", okSyntax);
  const code = s => s.replace(/^\s*\/\/.*$/gm, "");
  ok("no new database call (db.ref count the same as the control)", (code(SRC).match(/db\.ref\(/g) || []).length === (code(CONTROL).match(/db\.ref\(/g) || []).length);
  ok("the write guard SN_OK is unchanged", /const SN_OK=\/\^\(seasons\\\/\(list\|ideas\|extra\)/.test(SRC) && SRC.match(/const SN_OK=[^\n]*/)[0] === CONTROL.match(/const SN_OK=[^\n]*/)[0]);
  ok("the block has no lookbehind / named groups / ?. / ?? / .at( / replaceAll / async / await", !/\(\?<|\?\.[A-Za-z_(\[]|\?\?|\.at\(|replaceAll|\basync\b|\bawait\b/.test(code(BLOCK)));
  ok("the block never writes hold:false or mins:0", !/(hold|mins)["']\]\s*=\s*(false|0)\b|\b(hold|mins):\s*(false|0)\b/.test(code(BLOCK)));
  ok("the block starts nothing at load (no listener, no timer) — only the window handlers", !/\.on\(|addEventListener|setTimeout|setInterval/.test(code(BLOCK)) && /Object\.assign\(window,\{snTime,snTimeSave\}\);/.test(BLOCK));
  const NAMES = ["Lin" + "coln", "El" + "lis", "Lu" + "cy", "Jul" + "ian", "Ho" + "we", "Bur" + "ris", "De" + "Walt", "De" + "walt", "Sa" + "ra", "Mel" + "anie"];
  ok("no kid or family names in the block", NAMES.every(n => BLOCK.indexOf(n) < 0));
}

// ── a Mom's device ───────────────────────────────────────────────────────────
function world(src) {
  const el = id => ({ id, innerHTML: "", value: "", style: {}, focus() {}, appendChild() {} });
  const nodes = {}, root = el("root");
  const o = { writes: [], toasts: [], relays: [], dry: false, mom: true, LS: {}, root, today: "2026-12-10" };   // a Thursday
  const document = { getElementById(id) { return nodes[id] || (nodes[id] = el(id)); }, createElement(t) { return el(t); }, head: { appendChild() {} } };
  const db = { ref(p) { const P = p === undefined ? "" : p; return {
    update(v) { o.writes.push({ op: "update", path: P, val: JSON.parse(JSON.stringify(v)) }); }, set(v) { o.writes.push({ op: "set", path: P, val: v }); }, remove() { o.writes.push({ op: "remove", path: P }); },
    on() {}, once() {} }; } };
  const ctx = { console: { log: console.log, warn() {} }, Date, Math, JSON, String, document, db, _todayStr: () => o.today, _dryRun: () => o.dry, momHere: () => o.mom, _kioskD: () => false,
    gwShowToast: m => o.toasts.push(m), HA_LS: { getItem: k => (k in o.LS ? o.LS[k] : null), setItem: (k, v) => { o.LS[k] = String(v); } },
    tab: "moms-plan", mpSubView: "seasons", momSchedView: false, renderMomsPlan() {}, mpGoto() {},
    grData: { items: {} }, momdayData: {}, setTimeout: fn => 0, clearTimeout() {}, dbg() {},
    bankDirect: () => "bd1", bankDirectRemove() {}, cuUnpay: () => false, choreVerifyOn: () => false, __rec: o.relays };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext("const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb'},{id:'ben',name:'Ben',color:'#16a34a'}]; var calendarData={events:{}}; var daddayData={};", ctx);
  vm.runInContext(EVSRC + "\nvar __realRelay=evHoldRelay; evHoldRelay=function(id,w,n){ __rec.push(id); return false; };", ctx);
  vm.runInContext(src, ctx);
  o.W = ctx; o.T = ctx._snTest; o.cal = () => vm.runInContext("calendarData", ctx);
  o.set = () => { o.writes.length = 0; o.toasts.length = 0; o.relays.length = 0; o.dry = false; o.mom = true;
    const cp = x => JSON.parse(JSON.stringify(x || {})); o.T.setData(cp(DATA()), cp(SECRET())); o.T.reset(); o.cal().events = cp(EV());
    o.T.setJobs({}); o.T.setRoot(root, ""); o.T.ddFresh(true); o.T.draw(); o.writes.length = 0; };
  o.up = () => o.writes.reduce((a, w) => Object.assign(a, w.val), {});
  o.paths = () => Object.keys(o.up()).sort();
  o.html = () => root.innerHTML;
  o.form = f => Object.assign(o.T.edit().form, f);
  return o;
}
const DATA = () => ({ list: { xmas: { name: "Christmas 2026", emoji: "🎄", kind: "holiday", start: "2026-11-20", end: "2026-12-31", ts: 1 } }, ideas: { xmas: {
  l1: { t: "Luncheon at church", emoji: "⛪", by: "mom", ts: 2, ev: { e1: true } },                 // Tue Dec 15, no time (her case)
  c1: { t: "Cookie bake", emoji: "🍪", by: "mom", ts: 3, ev: { e2: true, e3: true } },             // HELD Sat Dec 12 2:00–3:30 + Sat Dec 19
  p1: { t: "Light walk", emoji: "💡", by: "mom", ts: 4, ev: { e4: true } },                        // Tue Dec 8 — went by
  m1: { t: "Movie night", emoji: "🎬", by: "mom", ts: 5 } } } });                                 // no day yet
const SECRET = () => ({ xmas: {
  h1: { t: "Sleigh ride", by: "mom", ts: 6, hide: "hint", ev: { eh: true } },                     // ✨ hint
  z1: { t: "Big present hunt", by: "mom", ts: 7, hide: "none", on: { o1: { d: "2026-12-18" } } } } });   // 🤐
const EV = () => ({
  e1: { title: "Luncheon at church", date: "2026-12-15", time: "", who: "family", emoji: "⛪", addedBy: "mom" },
  e2: { title: "Cookie bake", date: "2026-12-12", time: "2:00 PM", who: "ava", emoji: "🍪", addedBy: "mom", mins: 90, hold: true },
  e3: { title: "Cookie bake", date: "2026-12-19", time: "", who: "ava", emoji: "🍪", addedBy: "mom" },
  e4: { title: "Light walk", date: "2026-12-08", time: "", who: "family", emoji: "💡", addedBy: "mom" },
  eh: { title: "A surprise", date: "2026-12-16", time: "", who: "family", emoji: "✨", addedBy: "mom" } });
const WHY = "To hold the time, give a start and an end like 2:30 PM and 4:00 PM.";
const F = world(SRC), C = world(CONTROL);
const cardOf = (o, iid) => { const h = o.html(), i = h.indexOf("snOpenIdea('" + iid + "')"); return i < 0 ? "" : h.slice(i, h.indexOf('<div class="sn-item', i + 1) < 0 ? h.length : h.indexOf('<div class="sn-item', i + 1)); };

console.log("\n# 1. the ⏰ Time button: on the card (next day ahead) and on every day in the When rows");
{
  const o = F; o.set();
  const L = cardOf(o, "l1"), K = cardOf(o, "c1"), P = cardOf(o, "p1"), M = cardOf(o, "m1"), Z = cardOf(o, "z1");
  ok("her case: the card has ↪ Move then ⏰ Time for that day", /↪ Move<\/button><button class="sn-tool" onclick="snTime\('l1','e1'\)">⏰ Time<\/button>/.test(L), L);
  ok("two days: the card's ⏰ Time is for the next one ahead (Sat Dec 12)", /snTime\('c1','e2'\)">⏰ Time/.test(K) && !/snTime\('c1','e3'\)/.test(K));
  ok("a 🤐 idea's card has ⏰ Time for its own date", /snTime\('z1','o1'\)">⏰ Time/.test(Z));
  ok("not scheduled yet / went by: no ⏰ Time on the card (only Schedule / ✓ Yes ↪ Move 🌙, as before)", !/⏰ Time/.test(M) && !/⏰ Time/.test(P) && /📅 Schedule/.test(M));
  o.W.snOpenIdea("c1");
  const h = o.html();
  ok("the idea pop-up: every When row is 📅 day · ↪ Move · ⏰ Time · ✕ Take off", /↪ Move<\/button><button class="sn-tool" onclick="snTime\('c1','e2'\)">⏰ Time<\/button><button class="sn-tool" onclick="snUnsched\('c1','e2'\)">✕ Take off/.test(h)
    && /snTime\('c1','e3'\)">⏰ Time<\/button><button class="sn-tool" onclick="snUnsched\('c1','e3'\)">✕ Take off/.test(h));
  o.W.snCancel(); o.W.snOpenIdea("p1");
  ok("a day that went by still has ⏰ Time in the When rows", /snTime\('p1','e4'\)">⏰ Time/.test(o.html()));
  ok("drawing writes nothing", o.writes.length === 0);
}

console.log("\n# 2. ⏰ Time on a calendar event: writes only time (+ mins / hold), never date or who");
{
  const o = F; o.set();
  ok("snTime opens the pop-up", o.W.snTime("l1", "e1") === true && o.T.edit().type === "sntime");
  const sh = o.html();
  ok("the pop-up: ⏰ Time — the idea, its day, Time box, Ends, Hold, Save, Cancel", /⏰ Time — Luncheon at church/.test(sh) && /📅 Tue Dec 15\. Only the time changes — the day stays\. Leave it empty for no time\./.test(sh)
    && /<span>Time<\/span>/.test(sh) && /Ends \(optional\)/.test(sh) && /⏰ Hold this time — school is planned around it/.test(sh) && /snTimeSave\(\)">Save/.test(sh) && /snCancel\(\)">Cancel/.test(sh));
  const only = sh.slice(sh.indexOf('id="sn-sheet"'));
  ok("…and the pop-up has no day list, no For, no ↪ Move", only.length > 100 && !/snPickDay|<span>For<\/span>|↪ Move/.test(only));
  o.T.edit().form.time = "11:30 AM";
  ok("Save works", o.W.snTimeSave() === true && o.T.edit() === null);
  const U = o.up();
  ok("ONE update with ONLY e1's time, mins (removed), hold (removed)", o.writes.length === 1 && JSON.stringify(o.paths()) === JSON.stringify(["calendar/events/e1/hold", "calendar/events/e1/mins", "calendar/events/e1/time"]), o.paths());
  ok("time = 11:30 AM; mins / hold are null (removed), never false or 0", U["calendar/events/e1/time"] === "11:30 AM" && U["calendar/events/e1/mins"] === null && U["calendar/events/e1/hold"] === null, U);
  const e = o.cal().events.e1;
  ok("the event keeps its date, who, title and emoji", e.date === "2026-12-15" && e.who === "family" && e.title === "Luncheon at church" && e.emoji === "⛪" && e.time === "11:30 AM", e);
  ok("the idea record is not touched", o.paths().every(p => p.indexOf("calendar/events/e1/") === 0));
  ok("the toast names the day and the time", o.toasts[o.toasts.length - 1] === "⏰ Luncheon at church · Tue Dec 15 · 11:30 AM", o.toasts);
  ok("the changed event goes to the calendar's re-plan door", o.relays.join() === "e1");
  ok("piece 3: the card now reads 📅 Tue Dec 15 · 11:30 AM", /📅 Tue Dec 15 · 11:30 AM/.test(cardOf(o, "l1")));
  o.W.snOpenIdea("l1");
  ok("piece 3: so does its When row", /<div class="sn-when"><span>📅 Tue Dec 15 · 11:30 AM<\/span>/.test(o.html()));
}

console.log("\n# 3. ends + ⏰ hold, pre-filled from a held day; a hold with no length says why");
{
  const o = F; o.set();
  o.W.snTime("c1", "e2");
  const f = o.T.edit().form;
  ok("pre-filled: time 2:00 PM, ends 3:30 PM, hold ticked", f.time === "2:00 PM" && f.end === "3:30 PM" && f.hold === true, f);
  o.form({ time: "1:00 PM", end: "3:00 PM" }); o.W.snTimeSave();
  const U = o.up();
  ok("new start + end → time, mins 120, hold true — still no date / who", U["calendar/events/e2/time"] === "1:00 PM" && U["calendar/events/e2/mins"] === 120 && U["calendar/events/e2/hold"] === true && o.paths().length === 3, U);
  ok("the event keeps date and who", o.cal().events.e2.date === "2026-12-12" && o.cal().events.e2.who === "ava");
  o.set(); o.W.snTime("c1", "e2"); o.form({ end: "" });
  ok("ticked hold but no end: says why, saves nothing", o.W.snTimeSave() === false && o.writes.length === 0 && o.T.edit().msg === WHY && o.T.edit().type === "sntime");
  o.form({ hold: false });
  ok("un-ticked: saves the time, and the old length + hold come off (removed, not false)", o.W.snTimeSave() === true && o.up()["calendar/events/e2/mins"] === null && o.up()["calendar/events/e2/hold"] === null && o.up()["calendar/events/e2/time"] === "2:00 PM");
  o.set(); o.W.snTime("l1", "e1"); o.form({ time: "11:00 AM", end: "1:00 PM" });
  const el = { checked: true }; o.W.snHold(el);
  ok("the Hold tick works in this pop-up (snHold knows it)", el.checked === true && o.T.edit().form.hold === true);
  o.set(); o.W.snTime("l1", "e1"); o.form({ time: "11:00 AM", end: "" });
  const el2 = { checked: true }; o.W.snHold(el2);
  ok("…and un-ticks itself with no readable length, as in the 📅 pop-up", el2.checked === false && o.T.edit().form.hold === false && o.T.edit().holdWhy === true);
}

console.log("\n# 4. clearing the time");
{
  const o = F; o.set();
  o.W.snTime("c1", "e2"); o.form({ time: "  ", end: "", hold: false }); o.W.snTimeSave();
  const U = o.up();
  ok("empty time → time \"\" (the event record's own empty), mins / hold removed — nothing else", U["calendar/events/e2/time"] === "" && U["calendar/events/e2/mins"] === null && U["calendar/events/e2/hold"] === null && o.paths().length === 3, U);
  ok("the toast says no time", o.toasts[o.toasts.length - 1] === "⏰ Cookie bake · Sat Dec 12 · no time", o.toasts);
  ok("the card shows the day with no time", /📅 Sat Dec 12 \+1 more/.test(cardOf(o, "c1")) && !/Sat Dec 12 ·/.test(cardOf(o, "c1")));
}

console.log("\n# 5. a 🤐 date (no event) and a ✨ hint");
{
  const o = F; o.set();
  o.W.snTime("z1", "o1");
  const sh = o.html();
  ok("the 🤐 pop-up shows the day and Time, but no Ends / Hold (nothing to hold)", /🤐 Fri Dec 18\./.test(sh) && /<span>Time<\/span>/.test(sh) && !/Ends \(optional\)|Hold this time/.test(sh));
  o.form({ time: "9:00 AM" }); o.W.snTimeSave();
  ok("writes ONLY seasonSecret/xmas/z1/on/o1/time", JSON.stringify(o.paths()) === '["seasonSecret/xmas/z1/on/o1/time"]' && o.up()["seasonSecret/xmas/z1/on/o1/time"] === "9:00 AM", o.up());
  ok("nothing goes to the calendar", Object.keys(o.cal().events).length === 5 && o.relays.length === 0);
  ok("its date stays", o.T.secret().xmas.z1.on.o1.d === "2026-12-18" && o.T.secret().xmas.z1.on.o1.time === "9:00 AM");
  ok("the card reads 🤐 Fri Dec 18 · 9:00 AM", /🤐 Fri Dec 18 · 9:00 AM/.test(cardOf(o, "z1")));
  o.writes.length = 0; o.W.snTime("z1", "o1"); o.form({ time: "" }); o.W.snTimeSave();
  ok("clearing a 🤐 time removes it (null)", JSON.stringify(o.up()) === '{"seasonSecret/xmas/z1/on/o1/time":null}' && !("time" in o.T.secret().xmas.z1.on.o1) && o.T.secret().xmas.z1.on.o1.d === "2026-12-18", o.up());
  o.set(); o.W.snTime("h1", "eh"); o.form({ time: "6:00 PM" }); o.W.snTimeSave();
  ok("a ✨ hint: only its event's time — the calendar still says only “A surprise”", o.up()["calendar/events/eh/time"] === "6:00 PM" && o.paths().every(p => p.indexOf("calendar/events/eh/") === 0) && o.cal().events.eh.title === "A surprise" && o.cal().events.eh.emoji === "✨");
}

console.log("\n# 6. a day that went by");
{
  const o = F; o.set();
  ok("⏰ Time opens on a past day", o.W.snTime("p1", "e4") === true && /📅 Tue Dec 8\./.test(o.html()));
  o.form({ time: "5:00 PM" }); o.W.snTimeSave();
  ok("writes only its time (+ mins / hold removed); the date stays Dec 8", o.up()["calendar/events/e4/time"] === "5:00 PM" && o.paths().length === 3 && o.paths().every(p => p.indexOf("calendar/events/e4/") === 0) && o.cal().events.e4.date === "2026-12-08");
  ok("the past card reads 📅 was Tue Dec 8 · 5:00 PM — did it happen?", /📅 was Tue Dec 8 · 5:00 PM — did it happen\?/.test(cardOf(o, "p1")));
}

console.log("\n# 7. not Mom: no button, no write");
{
  const o = F; o.set(); o.mom = false; o.T.draw();
  ok("no ⏰ Time on any card", !/⏰ Time|snTime\(/.test(o.html()));
  ok("snTime opens nothing", o.W.snTime("l1", "e1") === false && o.T.edit() === null);
  o.mom = true; o.W.snTime("l1", "e1"); o.form({ time: "11:30 AM" }); o.mom = false;
  ok("a pop-up left open when the lens changed: Save writes nothing", o.W.snTimeSave() === false && o.writes.length === 0 && o.cal().events.e1.time === "");
  o.mom = true;
}

console.log("\n# 8. dry run: nothing written");
{
  const o = F; o.set(); o.dry = true;
  o.W.snTime("l1", "e1"); o.form({ time: "11:30 AM" }); o.W.snTimeSave();
  ok("?dryrun=1 → no database write, no re-plan", o.writes.length === 0 && o.relays.length === 0);
  o.set(); o.dry = true; o.W.snTime("z1", "o1"); o.form({ time: "9:00 AM" }); o.W.snTimeSave();
  ok("…for a 🤐 date too", o.writes.length === 0);
}

console.log("\n# 9. the 📅 Schedule pop-up's words");
{
  const o = F; o.set();
  o.W.snSched("m1");
  ok("one day: “⏰ Time (optional): type it first, then tap the day”", o.html().indexOf("<span>⏰ Time (optional): type it first, then tap the day</span>") >= 0);
  o.W.snMode("pick");
  ok("pick days: the same words", o.html().indexOf("<span>⏰ Time (optional): type it first, then tap the day</span>") >= 0);
  o.W.snMode("week");
  ok("every week: still “Time (optional)” (no day to tap)", o.html().indexOf("<span>Time (optional)</span>") >= 0 && !/type it first/.test(o.html()));
  o.W.snCancel(); o.W.snSched("l1", "e1");
  ok("↪ Move (time pre-filled): still “Time (optional)”", o.html().indexOf("<span>Time (optional)</span>") >= 0 && !/type it first/.test(o.html()));
  o.W.snCancel(); o.W.snSched("m1"); o.W.snPickDay("2026-12-15");
  ok("a day saved with NO time: “… → Tue Dec 15 · add a time any time with ⏰ Time”", o.toasts[o.toasts.length - 1] === "📅 Movie night → Tue Dec 15 · add a time any time with ⏰ Time", o.toasts);
  o.set(); o.W.snSched("m1"); o.form({ time: "7:00 PM" }); o.W.snPickDay("2026-12-15");
  ok("with a time: the toast is as before", o.toasts[o.toasts.length - 1] === "📅 Movie night → Tue Dec 15", o.toasts);
  ok("…and the new card reads 📅 Tue Dec 15 · 7:00 PM with ⏰ Time beside ↪ Move", /📅 Tue Dec 15 · 7:00 PM/.test(cardOf(o, "m1")) && /↪ Move<\/button><button class="sn-tool" onclick="snTime\('m1','ev_20261215_/.test(cardOf(o, "m1")));
}

console.log("\n# 10. the control (feature out) has none of it");
{
  const o = C; o.set();
  ok("no ⏰ Time on the card, ↪ Move is the last button as before", !/⏰ Time/.test(o.html()) && /↪ Move<\/button><\/div>|↪ Move<\/button>/.test(cardOf(o, "l1")));
  o.W.snOpenIdea("c1");
  ok("no ⏰ Time in the When rows (↪ Move then ✕ Take off)", !/⏰ Time/.test(o.html()) && /↪ Move<\/button><button class="sn-tool" onclick="snUnsched\('c1','e2'\)">✕ Take off/.test(o.html()));
  ok("no snTime / snTimeSave handlers", typeof o.W.snTime === "undefined" && typeof o.W.snTimeSave === "undefined");
  o.W.snCancel(); o.W.snSched("m1");
  ok("the old label “Time (optional)”", o.html().indexOf("<span>Time (optional)</span>") >= 0 && !/type it first/.test(o.html()));
  o.W.snPickDay("2026-12-15");
  ok("the old toast", o.toasts[o.toasts.length - 1] === "📅 Movie night → Tue Dec 15", o.toasts);
  ok("the row already showed a time when one was set (whenTxt, unchanged)", /📅 Sat Dec 12 · 2:00 PM/.test(cardOf(o, "c1")));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
