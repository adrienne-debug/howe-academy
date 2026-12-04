/*
 * Node tests for ⏰ People & dates reminders, step 2 (her ask 2026-12-02: "if those things were the case, they need to show up in the
 * reminders to buy a present, say a week before or whatever time the mom sets. Send a card, how many days would you need to send it
 * ahead of time for it to get there about their birthday … make that adjustable as well."; her "Yes, start it" 2026-12-03) —
 * gifts.js PEOPLEREMIND_START … PEOPLEREMIND_END + the lines tagged PEOPLEREMIND.
 *   · each kind of line shows on its first day and not the day before, for every distance; handed over = no mail line
 *   · a mail-by day on a Sunday or a US postal holiday moves to the day before (2026 + 2027 holidays; Dec 25, Jan 1, Monday-observed)
 *   · ticks: one leaf, nothing in dry-run, ↩ Undo for this visit, next year clean; "Mailed" ends "have a card"
 *   · belated for 7 days, then gone · her numbers move the days · text/call morning vs the evening before · Feb 29 · Dec → Jan
 *   · 🔴 NOW lines: Mom only, never a present's name, price or section; a tap opens the 🎂 list
 *   · the control is THIS tree with the feature taken out (the block removed and every tagged line undone, each pair found once):
 *     existing gift reminders, the 30-day 🎂 nudge and the Gifts page itself are identical to it
 *   run:  node test_people_remind.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }

const SRC = fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");

// ── the control: this gifts.js with PEOPLEREMIND taken out ─────────────────────────────────────────────────────────────────────
const A = SRC.indexOf("// PEOPLEREMIND_START"), B = SRC.indexOf("// PEOPLEREMIND_END");
const BLOCK = A >= 0 && B > A ? SRC.slice(A, SRC.indexOf("\n", B) + 1) : "";
const PAIRS = [   // [as it is with the feature, as it is without] — every tagged line outside the block
  ["  h+=pdSheet();   // PEOPLEDATES: the birthday's ticks + other dates\n  h+=prShipField();   // PEOPLEREMIND: how it gets there (a card's and a present's mail-by day)\n",
   "  h+=pdSheet();   // PEOPLEDATES: the birthday's ticks + other dates\n"],
  ["    prShipChange(f,(gfData.people||{})[pid],pd);   // PEOPLEREMIND: how it gets there, in the same ONE update\n", ""],
  ["  }else if(kind===\"remtimes\"){if(!prTimesSave(f))return;   // PEOPLEREMIND: ⏰ Reminder times — only the numbers she changed\n", ""],
  ["gfEdit.kind===\"spot\"||gfEdit.kind===\"remtimes\"?S[0]:(id?\"✏️ \"+S[0]:\"➕ New \"+S[0].toLowerCase());   // PEOPLEREMIND: + remtimes\n",
   "gfEdit.kind===\"spot\"?S[0]:(id?\"✏️ \"+S[0]:\"➕ New \"+S[0].toLowerCase());\n"],
  ["  const prL=prLines(t).filter(r=>inCat(person(r.pid)||{}));h+=prCard(prL);   // PEOPLEREMIND: ⏰ what's due, at the top (the category chip filters it too)\n", ""],
  ["pdIcons(e.gets)+prDue(e,prL)],e.iso<t)).join(\"\")+'</div></div>';   // PEOPLEREMIND: a \"due\" mark\n",
   "pdIcons(e.gets)],e.iso<t)).join(\"\")+'</div></div>';\n"],
  ["<button class=\"gf-tool\" onclick=\"gfPrTimes()\">⏰ Reminder times</button><button class=\"gf-tool\" onclick=\"gfGo(\\'people\\')\">🎁 Back to Gifts</button></div>';   // PEOPLEREMIND: ⏰ Reminder times\n",
   "<button class=\"gf-tool\" onclick=\"gfGo(\\'people\\')\">🎁 Back to Gifts</button></div>';\n"],
  ["+PD_CSS+PR_CSS;document.head.appendChild(s);}   // PEOPLEDATES: + PD_CSS · PEOPLEREMIND: + PR_CSS\n",
   "+PD_CSS;document.head.appendChild(s);}   // PEOPLEDATES: + PD_CSS\n"],
  ["  try{if(!(el&&el.querySelector&&el.querySelector(\"#gf-page\")))prUndo=[];}catch(e){}   // PEOPLEREMIND: ↩ Undo lasts for this visit\n", ""],
];
const count = (s, x) => s.split(x).length - 1;
const SRC3 = require("./test_people_dates3.js").strip3(SRC);   // PEOPLEDATES3 is built on this step: it comes out with it (its own pairs, each found once)
let CONTROL = SRC3.replace(SRC3.slice(SRC3.indexOf("// PEOPLEREMIND_START"), SRC3.indexOf("\n", SRC3.indexOf("// PEOPLEREMIND_END")) + 1), "");
const pairCounts = PAIRS.map(p => count(SRC, p[0]));
PAIRS.forEach(p => { CONTROL = CONTROL.replace(p[0], p[1]); });

// ── a vm world ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
function el(id, here) { return { id, innerHTML: "", value: "", classList: { contains() { return false; }, add() {}, remove() {} }, querySelector(q) { return here && q === "#gf-page" ? {} : null; }, style: {}, focus() {}, appendChild() {} }; }
function makeCtx(src) {
  const S = { writes: [], toasts: [], dry: false, mom: true, kiosk: false, today: "2026-12-10", LS: {} };
  const nodes = {};
  const document = { getElementById(id) { return nodes[id] || (nodes[id] = el(id)); }, createElement(t) { return el(t); }, head: { appendChild() {} }, activeElement: null, querySelector() { return null; } };
  const db = { ref(p) { return { set(v) { S.writes.push({ op: "set", path: p, val: JSON.parse(JSON.stringify(v)) }); }, update(v) { S.writes.push({ op: "update", path: p, val: JSON.parse(JSON.stringify(v)) }); }, remove() { S.writes.push({ op: "remove", path: p }); }, push(v) { S.writes.push({ op: "push", path: p, val: v }); }, on() {}, once() { return Promise.resolve({ val: () => null }); } }; } };
  const ctx = { console, Date, Math, JSON, document, db, _todayStr: () => S.today, _dryRun: () => S.dry, momHere: () => S.mom, _kioskD: () => S.kiosk, gwShowToast: m => S.toasts.push(m), confirm: () => true,
    HA_LS: { getItem: k => (k in S.LS ? S.LS[k] : null), setItem: (k, v) => { S.LS[k] = String(v); } }, tab: "moms-plan", mpSubView: "gifts", scrollTo() {} };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext("const ROSTER_DEF=[{id:'kidA',name:'Rowan',color:'#2563eb'},{id:'kidB',name:'Tess',color:'#16a34a'}];", ctx);
  vm.runInContext(src, ctx);
  return { ctx, S, T: ctx._gfTest, P: ctx._prTest };
}
const N = makeCtx(SRC), W = N.ctx, T = N.T, P = N.P, S = N.S;
let C = null; try { C = makeCtx(CONTROL); } catch (e) { console.log("  control did not run: " + e.message); }
const root = el("content");
const clone = o => JSON.parse(JSON.stringify(o));
function reset(d, today, w) { w = w || N; w.S.writes.length = 0; w.S.toasts.length = 0; w.S.dry = false; w.S.mom = true; w.S.kiosk = false; w.S.today = today || "2026-12-10"; w.T.setData(clone(d || {})); w.T.reset(); w.T.setRoot(root, "<nav/>"); if (w.P) w.P.resetUndo(); }
const nonLog = () => S.writes.filter(w => w.path !== "gifts/log");
const addD = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const ALL = { present: true, card: true, text: true, call: true };

console.log("\n# the block + the control (this tree, the feature taken out)");
{
  ok("marked block PEOPLEREMIND_START … PEOPLEREMIND_END, once", A > 0 && B > A && SRC.indexOf("// PEOPLEREMIND_START", A + 1) < 0);
  ok("…cites her words and the dates", /whatever time the mom sets/.test(BLOCK) && /2026-12-02/.test(BLOCK) && /2026-12-03/.test(BLOCK));
  ok("…sits after PEOPLEDATES_END (and after GIFTS_REMIND, whose lines it adds to)", A > SRC.indexOf("// PEOPLEDATES_END") && A > SRC.indexOf("// GIFTS_REMIND_END"));
  ok("…never calls db itself (writes go through write())", !/db\.ref/.test(BLOCK));
  ok("every tagged before/after pair is found exactly once", pairCounts.every(n => n === 1), pairCounts);
  ok("the control has no PEOPLEREMIND left and no pr* call", CONTROL.indexOf("PEOPLEREMIND") < 0 && !/\bpr(Lines|Card|Due|ShipField|ShipChange|TimesSave|Undo)\b/.test(CONTROL));
  ok("the control runs", !!(C && C.T));
  const blockOf = (s, n) => { const i = s.indexOf("// " + n + "_START"), j = s.indexOf("// " + n + "_END"); return i >= 0 && j > i ? s.slice(i, j) : null; };
  ["GIFTS_REMIND", "GIFTS_OCC", "GIFTS_DAD"].forEach(n => ok(n + " is byte-for-byte the control's", blockOf(SRC, n) && blockOf(SRC, n) === blockOf(CONTROL, n)));
  ok("index.html never reads gifts/ and has no new listener for this", !/db\.ref\(["']gifts/.test(HTML) && HTML.indexOf("PEOPLEREMIND") < 0);
  ok("index.html's 🔴 NOW tap still goes through window.gfRemGo(view,oid,true) then Gifts", /function giftNowOpen\(view,oid\)\{ try\{ if\(typeof window\.gfRemGo==="function"\) window\.gfRemGo\(view,oid,true\); \}catch\(e\)\{\} mpGoto\('gifts'\); \}/.test(HTML));
}

console.log("\n# US postal holidays — 2026 and 2027");
{
  const H26 = ["2026-01-01", "2026-01-19", "2026-02-16", "2026-05-25", "2026-06-19", "2026-07-03", "2026-07-04", "2026-09-07", "2026-10-12", "2026-11-11", "2026-11-26", "2026-12-25"];
  const H27 = ["2027-01-01", "2027-01-18", "2027-02-15", "2027-05-31", "2027-06-18", "2027-06-19", "2027-07-04", "2027-07-05", "2027-09-06", "2027-10-11", "2027-11-11", "2027-11-25", "2027-12-24", "2027-12-25", "2027-12-31"];
  ok("2026: the eleven + July 4 (a Saturday) observed Fri Jul 3", JSON.stringify(Object.keys(P.holidays(2026)).sort()) === JSON.stringify(H26), Object.keys(P.holidays(2026)).sort());
  ok("2027: Juneteenth (Sat) → Fri Jun 18, July 4 (Sun) → Mon Jul 5, Christmas (Sat) → Fri Dec 24, Jan 1 2028 (Sat) → Fri Dec 31", JSON.stringify(Object.keys(P.holidays(2027)).sort()) === JSON.stringify(H27), Object.keys(P.holidays(2027)).sort());
  ok("names: MLK, Presidents', Memorial, Labor, Columbus, Thanksgiving", P.holiday("2027-01-18") === "Martin Luther King Jr. Day" && P.holiday("2027-02-15") === "Presidents' Day" && P.holiday("2027-05-31") === "Memorial Day" &&
    P.holiday("2027-09-06") === "Labor Day" && P.holiday("2027-10-11") === "Columbus Day" && P.holiday("2027-11-25") === "Thanksgiving Day");
  ok("observed days are named so", P.holiday("2027-07-05") === "Independence Day (observed)" && P.holiday("2027-12-31") === "New Year's Day (observed)");
  ok("an ordinary day is not a holiday", P.holiday("2026-12-10") === "" && P.holiday("2027-03-15") === "");
  ok("2027 doesn't claim Dec 31 2026 (Jan 1 2027 is a Friday)", !P.holiday("2026-12-31"));
}

console.log("\n# the mail-by day: a Sunday or a postal holiday moves to the day before");
{
  ok("Sunday: Fri Dec 11 2026 − 5 = Sun Dec 6 → Sat Dec 5", P.mailBy("2026-12-11", 5) === "2026-12-05");
  ok("Christmas: Wed Dec 30 2026 − 5 = Fri Dec 25 → Thu Dec 24", P.mailBy("2026-12-30", 5) === "2026-12-24");
  ok("New Year's: Wed Jan 6 2027 − 5 = Fri Jan 1 → Thu Dec 31", P.mailBy("2027-01-06", 5) === "2026-12-31");
  ok("Monday-observed: Sat Jul 10 2027 − 5 = Mon Jul 5 (July 4 observed) → Sun Jul 4 → Sat Jul 3", P.mailBy("2027-07-10", 5) === "2027-07-03");
  ok("a Monday holiday: Sat Jan 23 2027 − 5 = MLK Mon Jan 18 → Sun → Sat Jan 16", P.mailBy("2027-01-23", 5) === "2027-01-16");
  ok("Thanksgiving: Thu Dec 3 2026 − 7 = Thu Nov 26 → Wed Nov 25", P.mailBy("2026-12-03", 7) === "2026-11-25");
  ok("an ordinary day stays", P.mailBy("2027-03-20", 5) === "2027-03-15");
  reset({ people: { "p-x": { name: "Xan Yule", birthday: "--12-30", bdayGets: { present: true }, ship: "near" }, "p-s": { name: "Sol Sun", birthday: "--12-11", bdayGets: { present: true }, ship: "near" },
    "p-j": { name: "Jo July", birthday: "--07-10", bdayGets: { present: true }, ship: "near" } } }, "2026-11-01");
  ok("…and a mailed present's first day moves with it: Christmas → mail-by Thu Dec 24 → present from Dec 17 (not Dec 18)", firstDay("p-x", "present", "2026-12-30") === "2026-12-17" && !lineOn("2026-12-16", "p-x", "present"));
  ok("…a Sunday: mail-by Sat Dec 5 → present from Nov 28 (not Nov 29)", firstDay("p-s", "present", "2026-12-11") === "2026-11-28" && !lineOn("2026-11-27", "p-s", "present"));
  ok("…Monday-observed: mail-by Sat Jul 3 2027 → present from Jun 26 (not Jun 28)", firstDay("p-j", "present", "2027-07-10") === "2027-06-26" && !lineOn("2027-06-25", "p-j", "present"));
}

// One person per distance, birthday Sat Mar 20 (2027), every tick on.
const DIST = () => ({ people: {
  "p-h": { name: "Hal Hand", group: "friends", birthday: "--03-20", bdayGets: ALL, ship: "hand" },
  "p-n": { name: "Nell Near", group: "friends", birthday: "--03-20", bdayGets: ALL, ship: "near" },
  "p-u": { name: "Uma Usa", group: "friends", birthday: "--03-20", bdayGets: ALL },
  "p-f": { name: "Fay Far", group: "friends", birthday: "--03-20", bdayGets: ALL, ship: "far" },
  "p-a": { name: "Abe Abroad", group: "friends", birthday: "--03-20", bdayGets: ALL, ship: "abroad" } } });
function firstDay(pid, what, iso, hour) { for (let t = addD(iso, -75); t <= iso; t = addD(t, 1)) { S.today = t; if (P.lines(t, hour == null ? 9 : hour).some(r => r.pid === pid && r.what === what)) return t; } return null; }
function lineOn(t, pid, what, hour) { S.today = t; return P.lines(t, hour == null ? 9 : hour).find(r => r.pid === pid && r.what === what) || null; }

console.log("\n# each line's first day — and not the day before — for every distance (Sat Mar 20 2027)");
{
  reset(DIST(), "2027-01-01");
  const iso = "2027-03-20";
  // 🎁 present: handed over = 7 days before the date; mailed = 7 days before its MAIL-BY day (hub review 2026-12-03)
  [["p-h", "2027-03-13", "2027-03-10", null], ["p-n", "2027-03-08", "2027-03-10", "2027-03-13"], ["p-u", "2027-03-06", "2027-03-10", "2027-03-11"],
   ["p-f", "2027-03-02", "2027-03-10", "2027-03-07"], ["p-a", "2027-02-27", "2027-03-10", "2027-03-04"]].forEach(([pid, pr, hv, ml]) => {
    ok(pid + ": 🎁 present from " + pr + (pid === "p-h" ? " (7 days before the date)" : " (7 days before the mail-by day)") + ", not the day before", firstDay(pid, "present", iso) === pr && !lineOn(addD(pr, -1), pid, "present"), firstDay(pid, "present", iso));
    ok(pid + ": ✉️ have a card from " + hv + " (10 days before)", firstDay(pid, "have", iso) === hv, firstDay(pid, "have", iso));
    ok(pid + ": ✉️ mail line " + (ml ? "from " + ml + " (2 days before the mail-by day)" : "never (handed over)"), firstDay(pid, "mail", iso) === ml, firstDay(pid, "mail", iso));
    ok(pid + ": 💬 text and 📞 call on the day itself", firstDay(pid, "text", iso) === iso && firstDay(pid, "call", iso) === iso);
  });
  ok("mail-by days: near Mon Mar 15 · US Sat Mar 13 · far Tue Mar 9 · overseas Sat Mar 6", lineOn("2027-03-13", "p-n", "mail").by === "2027-03-15" && lineOn("2027-03-13", "p-u", "mail").by === "2027-03-13" &&
    lineOn("2027-03-13", "p-f", "mail").by === "2027-03-09" && lineOn("2027-03-13", "p-a", "mail").by === "2027-03-06");
  ok("the words: 🎁 present, mailed → '· mail it by <day>'", lineOn("2027-03-13", "p-n", "present").text === "🎁 Present for Nell Near — birthday Sat Mar 20 · mail it by Mon Mar 15", lineOn("2027-03-13", "p-n", "present").text);
  ok("…the mail-by day is today → '· mail it by today'", lineOn("2027-03-13", "p-u", "present").text === "🎁 Present for Uma Usa — birthday Sat Mar 20 · mail it by today", lineOn("2027-03-13", "p-u", "present").text);
  ok("…the mail-by day has passed → '· mail it now'", lineOn("2027-03-13", "p-a", "present").text === "🎁 Present for Abe Abroad — birthday Sat Mar 20 · mail it now", lineOn("2027-03-13", "p-a", "present").text);
  ok("handed over: no mail words on the present", lineOn("2027-03-13", "p-h", "present").text === "🎁 Present for Hal Hand — birthday Sat Mar 20");
  ok("✉️ have a card", lineOn("2027-03-10", "p-h", "have").text === "✉️ Have a card for Hal Hand — birthday Sat Mar 20");
  ok("✉️ mail: 'Mail <Name>'s card by <day>'", lineOn("2027-03-07", "p-f", "mail").text === "✉️ Mail Fay Far's card by Tue Mar 9", lineOn("2027-03-07", "p-f", "mail").text);
  ok("…the day before → 'by tomorrow', on the day → 'today', after → 'now — <what> <day>'", lineOn("2027-03-08", "p-f", "mail").text === "✉️ Mail Fay Far's card by tomorrow" &&
    lineOn("2027-03-09", "p-f", "mail").text === "✉️ Mail Fay Far's card today" && lineOn("2027-03-10", "p-f", "mail").text === "✉️ Mail Fay Far's card now — birthday Sat Mar 20");
  ok("💬 / 📞 on the day", lineOn(iso, "p-h", "text").text === "💬 Text Hal Hand — birthday today" && lineOn(iso, "p-h", "call").text === "📞 Call Hal Hand — birthday today");
  ok("handed over gets only the 'have a card' line for a card", !P.lines("2027-03-19", 9).some(r => r.pid === "p-h" && r.what === "mail") && P.lines("2027-03-19", 9).some(r => r.pid === "p-h" && r.what === "have"));
  ok("nothing ticked → no lines", (reset({ people: { x: { name: "Quiet Quinn", birthday: "--03-20" } } }, "2027-03-20"), P.lines("2027-03-20", 9).length === 0));
  reset({ people: { x: { name: "Only Card", birthday: "--03-20", bdayGets: { card: true } } } });
  const ws = t => JSON.stringify(P.lines(t, 9).map(r => r.what).sort());
  ok("only the ticks she chose make lines (card → have from Mar 10, mail from Mar 11; never present/text/call)", ws("2027-03-09") === "[]" && ws("2027-03-10") === '["have"]' && ws("2027-03-11") === '["have","mail"]' && ws("2027-03-20") === '["have","mail"]',
    [ws("2027-03-09"), ws("2027-03-10"), ws("2027-03-11"), ws("2027-03-20")]);
}

console.log("\n# an anniversary and an 'other' date, from dates/<did>/gets");
{
  reset({ people: { "p-ivo": { name: "Ivo Pell", group: "dad", ship: "hand", dates: { d1: { kind: "anniversary", date: "1999-11-30", gets: { card: true, call: true }, ts: 1 }, d2: { kind: "other", label: "Gotcha day", date: "--06-14", gets: { text: true }, ts: 2 } } } } });
  const L1 = P.lines("2026-11-30", 9).filter(r => r.pid === "p-ivo");
  ok("anniversary: card + call lines keyed d1", L1.length === 2 && L1.every(r => r.key === "d1") && L1.some(r => r.text === "📞 Call Ivo Pell — anniversary today"), L1);
  ok("other: her label is the 'what'", P.lines("2027-06-14", 9).some(r => r.key === "d2" && r.text === "💬 Text Ivo Pell — Gotcha day today"));
}

console.log("\n# ticking it off: one leaf · dry-run · ↩ Undo for this visit · next year clean");
{
  reset(DIST(), "2027-03-14"); W.gfGoDates = 1; W.renderGifts(root, "<nav/>");
  ok("the line shows at the top of the 🎂 list with its one tap", /🎁 Present for Uma Usa/.test(root.innerHTML) && /gfPrTick\('p-u','bday',2027,'present'\)">✓ Bought</.test(root.innerHTML));
  ok("the taps' words", ["✓ Bought", "✓ Have it", "✓ Mailed"].every(w => root.innerHTML.indexOf(">" + w + "<") > 0));
  W.gfPrTick("p-u", "bday", 2027, "present");
  ok("ONE write: set gifts/remDone/p-u/bday/2027/present (a leaf, a time)", S.writes.length === 1 && S.writes[0].op === "set" && S.writes[0].path === "gifts/remDone/p-u/bday/2027/present" && typeof S.writes[0].val === "number", S.writes);
  ok("the line is gone", !P.lines("2027-03-14", 9).some(r => r.pid === "p-u" && r.what === "present") && !/gfPrTick\('p-u','bday',2027,'present'\)/.test(root.innerHTML));
  ok("↩ Undo shows for it", /✓ Bought · 🎁 Present for Uma Usa[^<]*<\/span><button class="gf-tool gf-mini" onclick="gfPrUndo\(0\)">↩ Undo</.test(root.innerHTML));
  S.writes.length = 0; W.gfPrUndo(0);
  ok("Undo: ONE remove of the same leaf; the line is back; no undo left", S.writes.length === 1 && S.writes[0].op === "remove" && S.writes[0].path === "gifts/remDone/p-u/bday/2027/present" &&
    P.lines("2027-03-14", 9).some(r => r.pid === "p-u" && r.what === "present") && !/↩ Undo/.test(root.innerHTML));
  ok("…and the empty parents are gone from this device's copy", !(T.data().remDone || {})["p-u"]);
  W.gfPrTick("p-u", "bday", 2027, "present"); ok("undo is still there after a redraw", (W.gfPdCat(""), /↩ Undo/.test(root.innerHTML)));
  W.renderGifts(root, "<nav/>"); ok("a fresh visit: the undo is gone (for that visit only), the tick stays", !/↩ Undo/.test(root.innerHTML) && !P.lines("2027-03-14", 9).some(r => r.pid === "p-u" && r.what === "present"));
  S.writes.length = 0; W.gfPrTick("p-u", "bday", 2027, "present"); W.gfPrTick("p-u", "bday", 2026, "have"); W.gfPrTick("p-u", "bday", 2027, "nope"); W.gfPrTick("p-zz", "bday", 2027, "present");
  ok("a line that isn't showing (already done, wrong year, unknown, nobody) writes nothing", S.writes.length === 0, S.writes);
  ok("next year starts clean: 2028's present line shows", (S.today = "2028-03-13", P.lines("2028-03-13", 9).some(r => r.pid === "p-u" && r.what === "present" && r.year === 2028)));
  reset(DIST(), "2027-03-14"); S.dry = true; W.gfPrTick("p-u", "bday", 2027, "present"); W.gfPrUndo(0);
  ok("dry-run: nothing written", S.writes.length === 0, S.writes);
  ok("ticks never touch the person record", (reset(DIST(), "2027-03-14"), W.gfPrTick("p-u", "bday", 2027, "have"), JSON.stringify(T.data().people["p-u"]) === JSON.stringify(DIST().people["p-u"])));
}

console.log("\n# ✓ Mailed also ends 'have a card'");
{
  reset(DIST(), "2027-03-12");
  ok("both card lines show", !!lineOn("2027-03-12", "p-u", "have") && !!lineOn("2027-03-12", "p-u", "mail"));
  W.gfPrTick("p-u", "bday", 2027, "mail");
  ok("one leaf (…/mail); both lines gone", nonLog().length === 1 && nonLog()[0].path === "gifts/remDone/p-u/bday/2027/mail" && !lineOn("2027-03-12", "p-u", "have") && !lineOn("2027-03-12", "p-u", "mail"));
  reset(DIST(), "2027-03-12"); W.gfPrTick("p-u", "bday", 2027, "have");
  ok("✓ Have it leaves the mail line", !lineOn("2027-03-12", "p-u", "have") && !!lineOn("2027-03-12", "p-u", "mail"));
}

console.log("\n# missed it: 'belated — still send?' for 7 days, then gone");
{
  reset(DIST(), "2027-03-21");
  const p = lineOn("2027-03-21", "p-n", "present"), m = lineOn("2027-03-21", "p-n", "mail"), c = lineOn("2027-03-21", "p-n", "call"), tx = lineOn("2027-03-21", "p-n", "text");
  ok("the day after: present", p && p.late && p.text === "🎁 Present for Nell Near — birthday was Sat Mar 20 · belated — still send?", p);
  ok("…card (mailed): one line, the mail one", m && m.text === "✉️ Mail Nell Near's card — birthday was Sat Mar 20 · belated — still send?" && !lineOn("2027-03-21", "p-n", "have"));
  ok("…card (handed over): the 'card' line", lineOn("2027-03-21", "p-h", "have").text === "✉️ Card for Hal Hand — birthday was Sat Mar 20 · belated — still send?");
  ok("…text 'still send?', call 'still call?'", tx.text === "💬 Text Nell Near — birthday was Sat Mar 20 · belated — still send?" && c.text === "📞 Call Nell Near — birthday was Sat Mar 20 · belated — still call?");
  ok("still there on day 7 (Mar 27)", !!lineOn("2027-03-27", "p-n", "present") && lineOn("2027-03-27", "p-n", "present").year === 2027);
  ok("gone on day 8 (Mar 28) — dropped for this year", !P.lines("2027-03-28", 9).some(r => r.pid === "p-n"));
  ok("belated lines come first (earliest by-day)", P.lines("2027-03-21", 9)[0].late);
}

console.log("\n# her numbers move the days");
{
  const d = DIST(); d.settings = { remind: { present: 3, have: 20, talk: "eve", mail: { us: 9, abroad: 21 } } };
  reset(d, "2027-01-01"); const iso = "2027-03-20";
  ok("present 3 days before: mailed in the US (mail-by Thu Mar 11) → Mar 8, not Mar 7", firstDay("p-u", "present", iso) === "2027-03-08" && !lineOn("2027-03-07", "p-u", "present"));
  ok("…handed over → Mar 17 (the date − 3), not Mar 16", firstDay("p-h", "present", iso) === "2027-03-17" && !lineOn("2027-03-16", "p-h", "present"));
  ok("…nearby (mail-by Mon Mar 15) → Mar 12 · far (Tue Mar 9) → Mar 6 · overseas 21 (Sat Feb 27) → Feb 24",
    firstDay("p-n", "present", iso) === "2027-03-12" && firstDay("p-f", "present", iso) === "2027-03-06" && firstDay("p-a", "present", iso) === "2027-02-24" &&
    !lineOn("2027-03-11", "p-n", "present") && !lineOn("2027-03-05", "p-f", "present") && !lineOn("2027-02-23", "p-a", "present"));
  ok("have a card 20 → Feb 28", firstDay("p-u", "have", iso) === "2027-02-28");
  ok("US mail 9 → mail-by Thu Mar 11, line from Mar 9", firstDay("p-u", "mail", iso) === "2027-03-09" && lineOn("2027-03-09", "p-u", "mail").by === "2027-03-11");
  ok("overseas 21 → Sat Feb 27, line from Feb 25", firstDay("p-a", "mail", iso) === "2027-02-25");
  ok("near unchanged (default 5)", firstDay("p-n", "mail", iso) === "2027-03-13");
  ok("settings read back", JSON.stringify(P.settings()) === JSON.stringify({ present: 3, have: 20, mail: { near: 5, us: 9, far: 11, abroad: 21 }, talk: "eve" }));
  reset(Object.assign(DIST(), { settings: { remind: { present: 99, have: -1, mail: { us: "x" } } } }));
  ok("a stored number outside 0–60 falls back to the default", JSON.stringify(P.settings()) === JSON.stringify(P.DEF));
}

console.log("\n# ⏰ Reminder times — the sheet saves only what she changed");
{
  reset(DIST(), "2027-03-01"); W.gfGoDates = 1; W.renderGifts(root, "<nav/>");
  ok("the 🎂 list has the ⏰ Reminder times button", /onclick="gfPrTimes\(\)">⏰ Reminder times</.test(root.innerHTML));
  W.gfPrTimes();
  ok("the sheet: title, the defaults filled in, both text/call choices", /⏰ Reminder times/.test(root.innerHTML) && T.edit().kind === "remtimes" && T.edit().form.present === "7" && T.edit().form.abroad === "14" &&
    /☀️ The morning of the day/.test(root.innerHTML) && /🌙 The evening before/.test(root.innerHTML) && !/New ⏰/.test(root.innerHTML));
  ok("…says in plain words that a mailed present counts back from its mail-by day", /A present that gets mailed counts back from its mail-by day/.test(root.innerHTML));
  W.gfSet("present", "10"); W.gfSet("far", "12"); W.gfSetDraw("talk", "eve"); W.gfSave();
  ok("ONE update of gifts/settings/remind with only present, mail/far, talk", nonLog().length === 1 && nonLog()[0].op === "update" && nonLog()[0].path === "gifts/settings/remind" &&
    JSON.stringify(nonLog()[0].val) === JSON.stringify({ present: 10, "mail/far": 12, talk: "eve" }), nonLog());
  ok("this device's copy and the reminders use them", P.settings().present === 10 && P.settings().mail.far === 12 && P.settings().mail.us === 7 && P.settings().talk === "eve");
  S.writes.length = 0; W.gfPrTimes(); W.gfSave(); ok("nothing changed → nothing written", nonLog().length === 0);
  S.writes.length = 0; W.gfPrTimes(); W.gfSet("have", "61"); W.gfSave();
  ok("61 → stops with a toast, nothing written, the sheet stays", nonLog().length === 0 && /0 to 60/.test(S.toasts.pop() || "") && T.edit() && T.edit().kind === "remtimes");
  W.gfSet("have", "abc"); W.gfSave(); ok("words → stops", nonLog().length === 0 && T.edit());
  W.gfSet("have", "0"); W.gfSave(); ok("0 is allowed", nonLog().length === 1 && nonLog()[0].val.have === 0);
  reset(DIST()); S.dry = true; W.gfPrTimes(); W.gfSet("present", "3"); W.gfSave(); ok("dry-run: nothing written", S.writes.length === 0);
}

console.log("\n# 💬 text / 📞 call: the morning of the day, or from the evening before");
{
  reset(DIST());
  ok("morning (default): not the evening before", !lineOn("2027-03-19", "p-u", "text", 20));
  ok("…shows on the day from the morning", !!lineOn("2027-03-20", "p-u", "text", 6));
  reset(Object.assign(DIST(), { settings: { remind: { talk: "eve" } } }));
  ok("evening before: not at 4 PM", !lineOn("2027-03-19", "p-u", "text", 16) && !lineOn("2027-03-19", "p-u", "call", 16));
  ok("…from 5 PM, saying 'tomorrow'", lineOn("2027-03-19", "p-u", "text", 17).text === "💬 Text Uma Usa — birthday tomorrow" && !!lineOn("2027-03-19", "p-u", "call", 17));
  ok("…and on the day", !!lineOn("2027-03-20", "p-u", "call", 6));
}

console.log("\n# Feb 29 · December → January");
{
  reset({ people: { "p-leap": { name: "Lark Moss", birthday: "2016-02-29", bdayGets: { present: true, card: true }, ship: "near" } } }, "2027-01-01");
  ok("Feb 29 in 2027 → Sun Feb 28, mailed nearby (mail-by Tue Feb 23): present from Feb 16", firstDay("p-leap", "present", "2027-02-28") === "2027-02-16" && lineOn("2027-02-16", "p-leap", "present").iso === "2027-02-28");
  ok("…mail-by Feb 23 (Tue)", lineOn("2027-02-21", "p-leap", "mail").by === "2027-02-23");
  ok("in 2028 it's Tue Feb 29 (mail-by Thu Feb 24): present from Feb 17", firstDay("p-leap", "present", "2028-02-29") === "2028-02-17" && lineOn("2028-02-17", "p-leap", "present").year === 2028);
  reset({ people: { "p-jan": { name: "Juno Bay", birthday: "--01-03", bdayGets: { present: true, card: true }, ship: "us" } } }, "2026-12-27");
  const L = P.lines("2026-12-27", 9);
  ok("Dec 27 2026: Jan 3's present line, year 2027", L.some(r => r.what === "present" && r.iso === "2027-01-03" && r.year === 2027 && r.text === "🎁 Present for Juno Bay — birthday Sun Jan 3 · mail it now"), L);
  ok("…mail-by Jan 3 − 7 = Sun Dec 27 → Sat Dec 26 (and the line started Dec 24)", firstDay("p-jan", "mail", "2027-01-03") === "2026-12-24");
  S.today = "2026-12-27"; W.gfPrTick("p-jan", "bday", 2027, "present");
  ok("the tick saves under 2027", nonLog().some(w => w.path === "gifts/remDone/p-jan/bday/2027/present"));
}

// a family with presents, occasions and reminders of the old kind
const FAM = () => ({
  occasions: { x: { name: "Christmas 2026", kind: "christmas", date: "2026-12-25", budget: 777, secs: { santa: { name: "Santa", emoji: "🎅", order: 0 } } } },
  people: { "k_kidA": { birthday: "2015-12-03", bdayGets: { present: true, call: true } }, "p-nan": { name: "Nana Fig", group: "mom", birthday: "1951-12-25", bdayGets: ALL, ship: "far" },
    "p-pip": { name: "Pip Wren", group: "friends", birthday: "--01-05", bdayGets: { card: true } }, "p-ivo": { name: "Ivo Pell", group: "dad", dates: { d1: { kind: "anniversary", date: "1999-12-20", gets: { present: true }, ts: 1 } } } },
  items: { i1: { occ: "x", pids: ["k_kidA"], sec: "santa", name: "Secret Robot Kit", status: "here", paid: 49.99, ts: 1 },
    i2: { occ: "x", pids: ["p-nan"], sec: "santa", name: "Velvet Scarf Idea", status: "idea", plan: 30, ts: 2 },
    i3: { occ: "x", pids: ["p-nan"], sec: "santa", name: "Ordered Lamp", status: "ordered", due: "2026-12-01", paid: 61.25, ts: 3 } },
  plan: { x: { "k_kidA": { budget: 150 } } } });

console.log("\n# 🔴 NOW on Home Base: Mom only, never a present's name, a tap opens the 🎂 list");
{
  reset(FAM(), "2026-12-18");
  const L = W.giftNowLines(), mine = L.filter(r => r.view === "dates"), old = L.filter(r => r.view !== "dates");
  ok("these lines come after the existing gift reminders", mine.length > 0 && old.length > 0 && L.findIndex(r => r.view === "dates") === old.length, L.map(r => r.kind));
  ok("each: {kind:'people', text, n:1, view:'dates', occ:''}", mine.every(r => r.kind === "people" && r.n === 1 && r.occ === "" && typeof r.text === "string" && Object.keys(r).length === 5));
  ok("they're the same words as the 🎂 list's", JSON.stringify(mine.map(r => r.text)) === JSON.stringify(P.lines("2026-12-18").map(r => r.text)));
  const all = [], seen = new Set();
  for (let t = "2026-11-20"; t <= "2027-01-12"; t = addD(t, 1)) { S.today = t; W.giftNowLines().filter(r => r.view === "dates").forEach(r => { if (!seen.has(r.text)) { seen.add(r.text); all.push(r.text); } }); }
  ok("Nov 20 → Jan 12: lines for every ticked date showed", ["Rowan", "Nana Fig", "Pip Wren", "Ivo Pell"].every(n => all.some(x => x.indexOf(n) >= 0)), all);
  const bad = all.filter(x => /Secret Robot Kit|Velvet Scarf|Ordered Lamp|Santa|🎅|\$|49\.99|61\.25|777|150|Christmas 2026/.test(x));
  ok("…never a present's name, a price, a section or the occasion's name", bad.length === 0, bad);
  S.today = "2026-12-18"; S.mom = false; ok("not Mom: []", W.giftNowLines().length === 0);
  S.mom = true; S.kiosk = true; ok("Dad's TV (?kiosk=dad): []", W.giftNowLines().length === 0);
  S.kiosk = false; W.renderGifts(root, "<nav/>");
  W.gfRemGo("dates", "", true);
  ok("a tap (index.html: gfRemGo(view,oid,true)) asks for the 🎂 list", W.gfGoDates === 1);
  W.renderGifts(root, "<nav/>");
  ok("…and Gifts opens on it", T.view() === "dates" && /People &amp; dates/.test(root.innerHTML) && !W.gfGoDates);
  W.gfRemGo("dates", ""); ok("tapped inside Gifts: straight to the list", T.view() === "dates");
  W.gfRemGo("coming", "x"); ok("any other view still goes where it went (📦 Coming)", T.view() === "coming");
  reset(FAM(), "2026-12-18"); S.mom = false; W.renderGifts(root, "<nav/>");
  ok("not Mom: Gifts (and the list) stay locked", /Mom only/.test(root.innerHTML) && !/Nana Fig/.test(root.innerHTML));
}
// before gifts/ is in: a fresh world, nothing loaded
{
  const F = makeCtx(SRC); F.S.today = "2026-12-18";
  ok("Mom, before gifts/ is in: [] (the same loading rule)", F.ctx.giftNowLines().length === 0);
}

console.log("\n# the existing gift reminders, the 🎂 nudge and the Gifts page are identical to the control");
if (C) {
  const days = ["2026-11-20", "2026-12-01", "2026-12-08", "2026-12-15", "2026-12-18", "2026-12-24", "2026-12-25", "2027-01-03", "2027-01-05"];
  let same = 0, sameNow = 0, sameNudge = 0, samePage = 0;
  const pageOf = w => { w.T.setRoot(root, "<nav/>"); w.ctx.renderGifts(root, "<nav/>"); return root.innerHTML; };
  days.forEach(t => {
    reset(FAM(), t, N); reset(FAM(), t, C);
    if (JSON.stringify(T.reminders(t, 18)) === JSON.stringify(C.T.reminders(t, 18))) same++;
    if (JSON.stringify(W.giftNowLines().filter(r => r.view !== "dates")) === JSON.stringify(C.ctx.giftNowLines())) sameNow++;
    if (JSON.stringify(T.oc.nudges().map(x => [x.p.id, x.nb])) === JSON.stringify(C.T.oc.nudges().map(x => [x.p.id, x.nb]))) sameNudge++;
    if (pageOf(N) === pageOf(C)) samePage++;
  });
  ok("giftReminders: the same on " + days.length + " days", same === days.length, same);
  ok("giftNowLines' existing lines: the same on " + days.length + " days", sameNow === days.length, sameNow);
  ok("the 30-day 🎂 nudges: the same on " + days.length + " days", sameNudge === days.length, sameNudge);
  ok("the 🎁 Gifts page (People, with the nudge + ⏰ card): the same HTML on " + days.length + " days", samePage === days.length, samePage);
  reset(FAM(), "2026-12-18", N); reset(FAM(), "2026-12-18", C);
  ok("…the control's NOW really had lines to compare", C.ctx.giftNowLines().length > 0 && T.oc.nudges().length > 0);
  ok("a person's page in Gifts is unchanged", (reset(FAM(), "2026-12-18", N), W.gfOpenPerson("p-nan"), root.innerHTML) === (reset(FAM(), "2026-12-18", C), C.ctx.gfOpenPerson("p-nan"), root.innerHTML));
} else ok("control world", false);

console.log("\n# how it gets there — one leaf on the person, in the person's ONE update");
{
  reset(FAM(), "2026-12-10"); W.gfEditPerson("p-pip");
  const h = root.innerHTML;
  ok("the person form has 📬 How it gets there with the five choices, Mailed in the US picked when unset",
    /📬 How it gets there/.test(h) && ["🤝 Handed over", "📮 Mailed nearby", "📮 Mailed in the US", "✈️ Mailed to Alaska, Hawaii or Canada", "🌍 Mailed overseas"].every(w => h.indexOf(w) > 0) && /<option value="us" selected>/.test(h));
  W.gfSet("ship", "abroad"); W.gfSave();
  ok("ONE update of gifts/people/p-pip with ship: 'abroad'", nonLog().length === 1 && nonLog()[0].op === "update" && nonLog()[0].path === "gifts/people/p-pip" && nonLog()[0].val.ship === "abroad", nonLog());
  ok("this device's copy", T.data().people["p-pip"].ship === "abroad");
  S.writes.length = 0; W.gfEditPerson("p-pip"); ok("the form reads it back", /<option value="abroad" selected>/.test(root.innerHTML)); W.gfSet("ship", "us"); W.gfSave();
  ok("back to the US = the leaf removed (ship: null)", nonLog()[0].val.ship === null && !("ship" in T.data().people["p-pip"]));
  S.writes.length = 0; W.gfEditPerson("p-nan"); W.gfSave(); ok("unchanged → no ship key at all", !("ship" in nonLog()[0].val));
  S.writes.length = 0; W.gfNewPerson(); W.gfSet("name", "Gus New"); W.gfSet("ship", "hand"); W.gfSave();
  const nw = nonLog()[0] || {}; ok("a new person: ship rides the first update", /^gifts\/people\/p-gus-new/.test(nw.path) && nw.val.ship === "hand", nw);
  S.writes.length = 0; W.gfNewPerson(); W.gfSet("name", "Gus Two"); W.gfSave(); ok("…left at the US: no ship key", !("ship" in nonLog()[0].val));
  reset(FAM()); S.dry = true; W.gfEditPerson("p-pip"); W.gfSet("ship", "near"); W.gfSave(); ok("dry-run: nothing written", S.writes.length === 0);
}

console.log("\n# the 🎂 list: lines at the top, a 'due' mark, the category chip, secrecy");
{
  reset(FAM(), "2026-12-18"); W.gfGoDates = 1; W.renderGifts(root, "<nav/>"); const h = root.innerHTML;
  ok("the ⏰ card sits above the months", h.indexOf("pr-rem") > 0 && h.indexOf("pr-rem") < h.indexOf("December 2026"));
  const nanRow = (h.match(/<button class="gf-prow pd-row[^"]*" onclick="gfEditPerson\('p-nan'\)">[\s\S]*?<\/button>/) || [""])[0];
  const pipRow = (h.match(/<button class="gf-prow pd-row[^"]*" onclick="gfEditPerson\('p-pip'\)">[\s\S]*?<\/button>/) || [""])[0];
  ok("Nana Fig's row (lines due) has the due mark", /<span class="pr-due">due<\/span>/.test(nanRow), nanRow);
  ok("Pip Wren's row (Jan 5 card: from Dec 26) doesn't yet", pipRow && !/pr-due/.test(pipRow), pipRow);
  ok("Rowan's Dec 3 present: 15 days ago → no belated line, no mark", !/Present for Rowan/.test(h));
  ok("no present names, prices, sections or the occasion on the list", !/Secret Robot Kit|Velvet Scarf|Ordered Lamp|Santa|🎅|\$|49\.99|61\.25|777|Christmas 2026/.test(h));
  W.gfPdCat("friends"); const f = root.innerHTML;
  ok("the Friends chip: only Friends' lines at the top", !/Nana Fig|Ivo Pell/.test(f) && /pd-row/.test(f));
  S.today = "2026-12-27"; W.gfPdCat("friends");
  ok("…Pip Wren's card line shows under Friends on Dec 27", /✉️ Have a card for Pip Wren/.test(root.innerHTML) && /pr-due/.test(root.innerHTML));
}

console.log("\n# phone width (~400px)");
{
  const css = P.css;
  ok("a line's words wrap (flex:1, min-width:0, overflow-wrap)", /\.pr-tx\{flex:1;min-width:0;[^}]*overflow-wrap:anywhere/.test(css));
  ok("the tap and the due mark never squash (flex:none, nowrap)", /\.pr-tick\{flex:none;white-space:nowrap\}/.test(css) && /\.pr-due\{flex:none;[^}]*white-space:nowrap/.test(css));
  ok("no fixed width anywhere in these styles", !/(^|[;{])\s*(min-)?width:\s*\d{3,}px/.test(css));
  ok("the styles ride Gifts' one <style>", /GRP_CSS\+PD_CSS\+PR_CSS/.test(SRC));
  ok("the sheet's number boxes use the form grid (150px columns fit 2 across ~400px)", /inputmode="numeric" maxlength="2"/.test(BLOCK) && /class="gf-form"/.test(BLOCK));
}

console.log("\n# writes: only targeted leaves under gifts/, never a whole node");
{
  const ws = BLOCK.match(/write\([^;]*\)/g) || [];
  ok("the block's writes: a remDone leaf (set/remove) and the settings/remind update", ws.length === 3 && ws.every(w => /gifts\/remDone\/"\+path|gifts\/settings\/remind/.test(w)), ws);
  ok("no kid or family names in the block", !/Lincoln|Ellis|Lucy|Julian|Adrienne|Howe/.test(BLOCK));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
