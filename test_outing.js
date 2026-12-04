/*
 * Node tests for 🎈 OUTING — an "Outing / get-together" plan in 🎉 Seasons & Events with 💵 Cost (her words 2026-12-02, the other
 * family's mom's answers 2026-12-03; approved "Yes, both" 2026-12-03): who's coming · what it costs · the split (per adult by default,
 * or per household; shares rounded UP to whole dollars) · the picture to send (estimates until "costs are final") · paid ticks, real
 * amounts, spent vs collected, her "I cover differences up to $N per adult" rule · "Part of…" a bigger plan · kids never see the cost.
 *
 * HOUSE RULE: the control is THIS tree's seasons.js with the feature taken out — the OUTING_START…OUTING_END block removed and each
 * tagged line put back from a literal before/after pair, each found exactly once. The test never reads another branch.
 *
 *   run:  node test_outing.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }
const SRC = fs.readFileSync(path.join(__dirname, "seasons.js"), "utf8");
const KSRC = fs.readFileSync(path.join(__dirname, "seasonkid.js"), "utf8");
const TODAY = "2026-12-03";

// ── the control: this tree, feature out ─────────────────────────────────────
const PAIRS = [   // [as it is in the feature, as it was before]
  ['["todo","✅ To-dos",open?open+" open"+(late?" · "+late+" overdue":""):""]].concat(isOut(s)?[["cost","💵 Cost",outTab(s)]]:[]);if(snView==="cost"&&!isOut(s))snView="ideas";   // OUTING: an outing\'s 💵 Cost',
   '["todo","✅ To-dos",open?open+" open"+(late?" · "+late+" overdue":""):""]];'],
  ['  h+=outHead(s);if(isOut(s))return h+\'</div></div>\';   // OUTING: an outing draws its own kids line (outHead)\n  if(!s.closed&&kidPageOk()&&roster().length/* 🧹 HHDEADENDS',
   '  if(!s.closed&&kidPageOk()&&roster().length/* 🧹 HHDEADENDS'],
  ['if(s)h+=headHTML(s)+viewsHTML(s)+(snView==="cost"?costViewHTML(s)/* OUTING */:snView==="sup"?',
   'if(s)h+=headHTML(s)+viewsHTML(s)+(snView==="sup"?'],
  ['const inner=outSheetOf(snEdit.type)?outSheet()/* OUTING */:snEdit.type==="season"?seasonSheet():',
   'const inner=snEdit.type==="season"?seasonSheet():'],
  ['snView=(v==="sup"||v==="todo"||v==="food"||v==="cost"/* OUTING */)?v:"ideas";',
   'snView=(v==="sup"||v==="todo"||v==="food")?v:"ideas";'],
  ['s.textContent=SN_CSS+OUT_CSS;/* OUTING */', 's.textContent=SN_CSS;'],
];
const count = (s, x) => s.split(x).length - 1;
const A0 = SRC.indexOf("// OUTING_START"), A1 = SRC.indexOf("// OUTING_END");
const BLOCK = A0 >= 0 && A1 > A0 ? SRC.slice(A0, A1 + "// OUTING_END\n".length) : "";
let CONTROL = BLOCK ? SRC.replace(BLOCK, "") : SRC;
PAIRS.forEach(([now, was]) => { CONTROL = CONTROL.split(now).join(was); });

console.log("\n# the control really lacks the feature");
{
  ok("the block is there exactly once", count(SRC, "// OUTING_START") === 1 && count(SRC, "// OUTING_END") === 1 && BLOCK.length > 1000);
  PAIRS.forEach(([now], i) => ok("tagged line " + (i + 1) + " is in the feature exactly once", count(SRC, now) === 1));
  ok("every tagged line is marked OUTING", PAIRS.every(([now]) => /OUTING/.test(now)));
  ok("outside the block, OUTING appears only on the tagged lines", count(SRC.replace(BLOCK, ""), "OUTING") === PAIRS.length);
  ok("the control has no OUTING, no outing kind, no snOut handler, no cost view", !/OUTING|"outing"|snOut|costViewHTML|outHead|OUT_CSS/.test(CONTROL));
  let okSyntax = true; try { new vm.Script(CONTROL); new vm.Script(SRC); } catch (e) { okSyntax = false; }
  ok("both the feature and the control parse", okSyntax);
}

// ── a Mom's device ───────────────────────────────────────────────────────────
function world(src) {
  const el = id => ({ id, innerHTML: "", value: "", style: {}, focus() {}, appendChild() {} });
  const nodes = {}, root = el("root");
  const o = { writes: [], timers: [], toasts: [], dry: false, mom: true, LS: {}, root, listens: [], css: "" };
  const document = { getElementById(id) { return id === "sn-style" ? null : (nodes[id] || (nodes[id] = el(id))); }, createElement(t) { return el(t); }, head: { appendChild(e) { if (e && e.textContent) o.css = e.textContent; } } };
  const db = { ref(p) { const P = p === undefined ? "" : p; return {
    update(v) { o.writes.push({ op: "update", path: P, val: JSON.parse(JSON.stringify(v)) }); }, set(v) { o.writes.push({ op: "set", path: P, val: v }); }, remove() { o.writes.push({ op: "remove", path: P }); },
    on(ev, fn) { o.listens.push(P); }, once(ev, fn) { o.listens.push("once:" + P); } }; } };
  const ctx = { console: { log: console.log, warn() {} }, Date, Math, JSON, document, db, _todayStr: () => TODAY, _dryRun: () => o.dry, momHere: () => o.mom, _kioskD: () => false,
    gwShowToast: m => o.toasts.push(m), HA_LS: { getItem: k => (k in o.LS ? o.LS[k] : null), setItem: (k, v) => { o.LS[k] = String(v); } },
    tab: "moms-plan", mpSubView: "seasons", momSchedView: false, renderMomsPlan() {}, mpGoto() {}, skJobsN: () => 0,
    grData: { items: {} }, momdayData: {}, setTimeout: fn => { o.timers.push(fn); return o.timers.length; } };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext("const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb'},{id:'ben',name:'Ben',color:'#16a34a'}]; var calendarData={events:{}}; var daddayData={};", ctx);
  vm.runInContext(src, ctx);
  o.W = ctx; o.T = ctx._snTest; o.X = ctx._snOutTest; o.cal = () => vm.runInContext("calendarData", ctx);
  o.set = (d, ev) => { const c = x => JSON.parse(JSON.stringify(x || {})); o.T.setData(c(d), {}); o.T.reset(); o.cal().events = c(ev); o.T.setRoot(root, ""); o.T.ddFresh(true); o.writes.length = 0; o.toasts.length = 0; };
  o.open = (sid, view) => { o.W.snPick(sid); if (view) o.W.snViewSet(view); return root.innerHTML; };
  o.paths = () => o.writes.reduce((a, w) => a.concat(w.val && typeof w.val === "object" && w.op === "update" ? Object.keys(w.val) : [w.op + ":" + w.path]), []);
  o.up = () => o.writes.reduce((a, w) => Object.assign(a, w.val), {});
  o.html = () => root.innerHTML;
  return o;
}
const OB = "seasons/extra/po/out/";
const XMAS = () => ({ name: "Christmas 2026", emoji: "🎄", kind: "holiday", start: "2026-11-20", end: "2026-12-31", ts: 1 });
const PAINT = () => ({ name: "Paint night", emoji: "🎨", kind: "outing", ts: 2 });
const OUT = () => ({
  who: { wa: { name: "The Lanes", ad: 2, kd: 1, note: "NOTE-A pays by check", ts: 1 }, wb: { name: "Aunt Jo and crew", ad: 3, ts: 2 },
         wc: { name: "Cousins (kids only)", ad: 0, kd: 2, note: "NOTE-C", ts: 3 }, wd: { name: "Uncle Max", ad: 1, ts: 4 } },
  cost: { c1: { t: "Supplies", est: 80, ts: 1 }, c2: { t: "Food", est: 100.5, ts: 2 }, c3: { t: "Drinks", est: 60, ts: 3 } } });
const DATA = (out, extraList, ideas) => ({ list: Object.assign({ xmas: XMAS(), po: PAINT() }, extraList || {}), ideas: ideas || { po: { i1: { t: "Paint night", by: "mom", ts: 1, ev: { e1: true } } } },
  extra: out === null ? undefined : { po: { out: out || OUT() } } });
const EV = () => ({ e1: { title: "Paint night", date: "2026-12-29", time: "6:00 PM", who: "family", emoji: "🎨" } });
const F = world(SRC), C = world(CONTROL);

console.log("\n# 1. a new kind of plan, made and opened like any other");
{
  const o = F; o.set({}, {});
  o.T.setRoot(o.root, ""); o.T.draw();
  ok("the start page offers 🎈 Outing / get-together beside the other kinds", /snNewSeason\('outing'\)">🎈<span>Outing \/ get-together<\/span>/.test(o.html()));
  o.W.snNewSeason("outing"); o.W.snSet("name", "Paint night"); o.W.snSave();
  const p = o.paths(), rec = o.up()["seasons/list/paint-night"];
  ok("Save writes ONE seasons/list record with kind outing (nothing else)", p.length === 1 && rec && rec.kind === "outing" && rec.name === "Paint night" && rec.emoji === "🎈", p);
  ok("no kids flag on a new outing — kids can't see it until she taps", rec && !("kids" in rec));
  o.set(DATA(null), EV());
  const h = o.open("po");
  ok("an outing keeps everything a plan has: 💡 Ideas, 🧺 Supplies, 🍿 Food, ✅ To-dos — plus 💵 Cost", /snViewSet\('ideas'\)/.test(h) && /snViewSet\('sup'\)/.test(h) && /snViewSet\('food'\)/.test(h) && /snViewSet\('todo'\)/.test(h) && /snViewSet\('cost'\)">💵 Cost/.test(h));
  ok("its ideas still have 📅 Schedule (the idea pop-up)", (() => { o.W.snOpenIdea("i1"); const x = o.html(); o.W.snCancel(); return /snSched\('i1'\)/.test(x); })());
  const hx = o.open("xmas");
  ok("a holiday plan has no 💵 Cost tab", !/snViewSet\('cost'\)/.test(hx));
  o.W.snViewSet("cost"); o.open("xmas");
  ok("asking for 💵 Cost on a plan that is not an outing shows its ideas", o.T.view() === "ideas" && !/sn-pic/.test(o.html()));
}

console.log("\n# 2. the split — per adult (default) and per household, rounded UP to whole dollars");
{
  const o = F; o.set(DATA(), EV());
  let K = o.X.outCalc("po");
  ok("6 adults, 3 kids, 3 households with an adult (the kids-only row is not a household that pays)", K.adults === 6 && K.kids === 3 && K.houses === 3);
  ok("estimate $240.50 (cents kept exact)", K.estC === 24050);
  ok("per adult: ⌈240.50 ÷ 6⌉ = $41 (40.08 rounds UP)", K.mode === "adult" && K.share === 41);
  const owe = id => K.owe(Object.assign({ id }, OUT().who[id]));
  ok("each row = adults × share: 2→$82, 3→$123, 1→$41", owe("wa") === 82 && owe("wb") === 123 && owe("wd") === 41);
  ok("a row with 0 adults pays $0", owe("wc") === 0);
  const h = o.open("po", "cost");
  ok("the screen shows the sum and says it is rounded", h.indexOf("$240.50 ÷ 6 adults = <b>$41 per adult</b>, rounded up to the next whole dollar.") >= 0, h.slice(h.indexOf("➗"), h.indexOf("➗") + 400));
  ok("…and what rounding adds: $246 — $5.50 more", h.indexOf("Everyone together pays $246 — $5.50 more than the cost, from rounding up.") >= 0);
  ok("…and that a row with no adults pays nothing", /A row with no adults pays nothing\./.test(h));
  ok("the kids-only row has no paid tick", !/snOutPaid\('wc'\)/.test(h) && /snOutPaid\('wa'\)/.test(h));
  o.W.snOutMode("house");
  ok("Evenly per household writes ONE leaf: out/mode = house", JSON.stringify(o.paths()) === JSON.stringify([OB + "mode"]) && o.up()[OB + "mode"] === "house");
  K = o.X.outCalc("po");
  ok("per household: ⌈240.50 ÷ 3⌉ = $81 each; the kids-only row still $0", K.share === 81 && K.owe({ ad: 2 }) === 81 && K.owe({ ad: 3 }) === 81 && K.owe({ ad: 0, kd: 2 }) === 0);
  ok("the screen says per household", o.html().indexOf("$240.50 ÷ 3 households = <b>$81 per household</b>, rounded up") >= 0);
  o.writes.length = 0; o.W.snOutMode("adult");
  ok("back to per adult removes the leaf (null), the default", o.up()[OB + "mode"] === null && o.X.outCalc("po").share === 41);
  const even = OUT(); even.cost.c2.est = 100;   // 240 ÷ 6 = 40 exactly
  o.set(DATA(even), EV());
  ok("an even split is not rounded up: $240 ÷ 6 = $40", o.X.outCalc("po").share === 40 && o.open("po", "cost").indexOf("from rounding up") < 0);
  const none = OUT(); none.who = { z: { name: "Kids only", ad: 0, kd: 3, ts: 1 } };
  o.set(DATA(none), EV());
  ok("no adults at all → share $0, no division by zero, and the screen asks for who's coming", o.X.outCalc("po").share === 0 && /Add who’s coming and what it costs to see the split\./.test(o.open("po", "cost")));
  ok("money reads typed amounts: \"$1,200.5\" → 120050¢, \"\" and \"abc\" and -3 → nothing", o.X.cents("$1,200.5") === 120050 && o.X.cents("") === null && o.X.cents("abc") === null && o.X.cents(-3) === null);
  ok("money writes $1,200 and $5.50 and $0", o.X.money(120000) === "$1,200" && o.X.money(550) === "$5.50" && o.X.money(0) === "$0");
}

console.log("\n# 3. who's coming / what it costs — add, edit, remove (targeted leaves)");
{
  const o = F; o.set(DATA(), EV()); o.open("po", "cost");
  o.W.snOutRow(""); o.W.snSet("name", "  Grandpa  "); o.W.snSet("ad", "1"); o.W.snSet("kd", "2"); o.W.snSet("note", "brings the easels"); o.W.snOutSave();
  let p = o.paths(), v = o.up()[p[0]];
  ok("a new row is ONE new record under out/who/", p.length === 1 && /^seasons\/extra\/po\/out\/who\/w[a-z0-9]+$/.test(p[0]) && v.name === "Grandpa" && v.ad === 1 && v.kd === 2 && v.note === "brings the easels", p);
  o.writes.length = 0; o.W.snOutRow("wa"); o.W.snSet("ad", "3"); o.W.snOutSave();
  ok("changing only the adults writes only out/who/wa/ad", JSON.stringify(o.paths()) === JSON.stringify([OB + "who/wa/ad"]) && o.up()[OB + "who/wa/ad"] === 3);
  o.writes.length = 0; o.W.snOutRow("wa"); o.W.snSet("ad", "-1"); o.W.snOutSave();
  ok("a bad number is refused with a plain message, nothing written", o.writes.length === 0 && /whole numbers/.test(o.html()));
  o.W.snCancel(); o.writes.length = 0; o.W.snOutRow("wb"); o.W.snOutDel();
  ok("Delete asks once", o.writes.length === 0 && /Tap again to delete/.test(o.html()));
  o.W.snOutDel();
  ok("…then removes exactly out/who/wb", JSON.stringify(o.paths()) === JSON.stringify([OB + "who/wb"]) && o.up()[OB + "who/wb"] === null);
  o.set(DATA({ who: OUT().who }), EV());
  const h = o.open("po", "cost");
  ok("starter suggestions Supplies, Food, Drinks when there are no lines", /snOutLine\('','Supplies'\)/.test(h) && /snOutLine\('','Food'\)/.test(h) && /snOutLine\('','Drinks'\)/.test(h));
  o.W.snOutLine("", "Food"); o.W.snSet("est", "100.50"); o.W.snOutSave();
  p = o.paths(); v = o.up()[p[0]];
  ok("tapping ＋ Food opens it filled in; Add writes ONE record {t, est}", p.length === 1 && /^seasons\/extra\/po\/out\/cost\/c[a-z0-9]+$/.test(p[0]) && v.t === "Food" && v.est === 100.5 && !("real" in v), p);
  ok("…and Food is no longer offered", !/snOutLine\('','Food'\)/.test(o.html()) && /snOutLine\('','Drinks'\)/.test(o.html()));
  o.set(DATA(), EV()); o.open("po", "cost");
  o.W.snOutLine("c1"); o.W.snSet("real", "76.40"); o.W.snOutSave();
  ok("typing a real amount writes only out/cost/c1/real", JSON.stringify(o.paths()) === JSON.stringify([OB + "cost/c1/real"]) && o.up()[OB + "cost/c1/real"] === 76.4);
  o.writes.length = 0; o.W.snOutLine("c1"); o.W.snSet("est", "12.345.6"); o.W.snOutSave();
  ok("a bad amount is refused, nothing written", o.writes.length === 0 && /is an amount/.test(o.html()));
  o.W.snCancel();
}

console.log("\n# 4. estimates vs final — the picture");
{
  const o = F; o.set(DATA(), EV());
  let card = o.X.outCardHTML(o.T.season("po"));
  ok("until final the picture says Estimate and Estimated total", /Estimate — the final cost may change/.test(card) && /<span>Estimated total<\/span><b>\$240\.50<\/b>/.test(card));
  o.open("po", "cost"); o.W.snOutFlag("final");
  ok("Costs are final writes ONE leaf: out/final = true", JSON.stringify(o.paths()) === JSON.stringify([OB + "final"]) && o.up()[OB + "final"] === true);
  card = o.X.outCardHTML(o.T.season("po"));
  ok("once final: no Estimate, Total $240.50, still $41 each", !/Estimate/.test(card) && /<span>Total<\/span><b>\$240\.50<\/b>/.test(card) && /<span>Each adult<\/span><b>\$41<\/b>/.test(card));
  o.writes.length = 0; o.W.snOutFlag("final");
  ok("un-ticking removes it (null)", o.up()[OB + "final"] === null);
}

console.log("\n# 5. the picture's words");
let CARD_PLAIN = "", CARD_LINES = "";
{
  const o = F; const out = OUT(); out.place = "the lake house";
  o.set(DATA(out), EV());
  const card = o.X.outCardHTML(o.T.season("po"));
  const text = card.replace(/<\/div>/g, "\n").replace(/<[^>]+>/g, " ").replace(/[ \t]+/g, " ").replace(/ *\n */g, "\n").trim();
  CARD_PLAIN = text;
  ok("name, date from the scheduled event, time, place", /🎨 Paint night/.test(text) && /📅 Tue Dec 29 · 6:00 PM/.test(text) && /📍 the lake house/.test(text));
  ok("estimated total, the share per adult, and that it is rounded", /Estimated total \$240\.50/.test(text) && /Each adult \$41/.test(text) && /Rounded up to the next whole dollar\./.test(text));
  ok("each household's share (kids listed, kids-only row $0) and Kids come free", /The Lanes 2 adults, 1 kid \$82/.test(text) && /Aunt Jo and crew 3 adults \$123/.test(text) && /Cousins \(kids only\) 0 adults, 2 kids \$0/.test(text) && /Uncle Max 1 adult \$41/.test(text) && /Kids come free\./.test(text), text);
  ok("the list of what it pays for is OFF by default", !/What it pays for/.test(card) && !/Supplies/.test(card));
  ok("no household's private note ever shows", !/NOTE-|pays by check|📝/.test(card));
  ok("no button, no box to type in, no tap handler — words only", !/<button|<input|<textarea|<select|onclick|onchange|oninput/i.test(card));
  ok("no paid / not-paid marks on the picture", !/paid/i.test(card));
  o.open("po", "cost"); o.W.snOutFlag("lines");
  ok("the switch writes ONE leaf: out/lines = true", JSON.stringify(o.paths()) === JSON.stringify([OB + "lines"]));
  const card2 = o.X.outCardHTML(o.T.season("po"));
  CARD_LINES = card2.replace(/<\/div>/g, "\n").replace(/<[^>]+>/g, " ").replace(/[ \t]+/g, " ").replace(/ *\n */g, "\n").trim();
  ok("with the switch on: What it pays for — Supplies $80 · Food $100.50 · Drinks $60", /What it pays for\nSupplies \$80\nFood \$100\.50\nDrinks \$60/.test(CARD_LINES), CARD_LINES);
  ok("still no note and no button with the list on", !/NOTE-|<button|onclick|<input/.test(card2));
  o.set(DATA(OUT(), null, {}), {});
  ok("no event and no plan date → no date line", !/📅/.test(o.X.outCardHTML(o.T.season("po"))));
  o.set(DATA(OUT(), { po: Object.assign(PAINT(), { start: "2026-12-30" }) }, {}), {});
  ok("no event → the plan's own start date", /📅 Wed Dec 30/.test(o.X.outCardHTML(o.T.season("po"))));
  o.set(DATA(), EV()); o.W.snOutMode("house");
  const c3 = o.X.outCardHTML(o.T.season("po"));
  ok("per household the picture says Each household $81 and no 'Kids come free' line", /<span>Each household<\/span><b>\$81<\/b>/.test(c3) && !/Kids come free/.test(c3));
  ok("the card sits on the cost screen, with a light background in its own style", /id="sn-pic"/.test(o.open("po", "cost")) && /\.sn-pic\{background:#fffdf7;color:#0f172a;[^}]*max-width:420px/.test(SRC));
  ok("its long names wrap inside it at phone width", /\.pc-row span\{min-width:0;overflow-wrap:anywhere\}/.test(SRC));
}

console.log("\n# 6. after people say yes — paid ticks, spent vs collected");
{
  const o = F; o.set(DATA(), EV()); o.open("po", "cost");
  o.W.snOutPaid("wa");
  ok("☐ → ☑ writes ONE leaf out/who/wa/paid = their share ($82)", JSON.stringify(o.paths()) === JSON.stringify([OB + "who/wa/paid"]) && o.up()[OB + "who/wa/paid"] === 82);
  ok("the row says paid $82", /paid \$82/.test(o.html()));
  o.writes.length = 0; o.W.snOutPaid("wa");
  ok("tapping again takes the tick back (null)", o.up()[OB + "who/wa/paid"] === null);
  o.writes.length = 0; o.W.snOutPaid("wc");
  ok("a row that pays nothing can't be ticked", o.writes.length === 0);
  o.W.snOutRow("wb"); o.W.snSet("paid", "100"); o.W.snOutSave();
  ok("a different amount can be typed: out/who/wb/paid = 100", JSON.stringify(o.paths()) === JSON.stringify([OB + "who/wb/paid"]) && o.up()[OB + "who/wb/paid"] === 100);
  const out = OUT(); out.who.wa.paid = 82; out.who.wb.paid = 123; out.cost.c1.real = 76.4; out.cost.c2.real = 110;
  o.set(DATA(out), EV());
  let h = o.open("po", "cost");
  ok("spent $186.40 of $205 collected — $18.60 left over", h.indexOf("Spent <b>$186.40</b> of <b>$205</b> collected — <b style=\"color:#0f766e\">$18.60 left over</b>.") >= 0, h.slice(h.indexOf("Spent"), h.indexOf("Spent") + 160));
  ok("still to pay: Uncle Max $41", /Still to pay: Uncle Max \$41/.test(h));
  out.cost.c3.real = 60; out.who.wb.paid = 0.01;
  o.set(DATA(out), EV()); h = o.open("po", "cost");
  ok("spent $246.40 of $82.01 collected — $164.39 short", h.indexOf("Spent <b>$246.40</b> of <b>$82.01</b> collected — <b style=\"color:#b45309\">$164.39 short</b>.") >= 0);
  const ev = OUT(); ev.who.wa.paid = 50; ev.cost.c1.real = 50;
  o.set(DATA(ev), EV());
  ok("spent = collected → even", /collected — even\./.test(o.open("po", "cost")));
}

console.log("\n# 7. the difference rule — at, under and over $N per adult");
{
  const o = F;
  const at = (s, f) => { const out = OUT(); out.cost.c1.real = s; out.cost.c2.real = f; return out; };
  // planned: $41 × 6 adults = $246. Real = Supplies + Food + Drinks(60, at its estimate). $5 × 6 = $30 is the line.
  let out = at(100, 116); o.set(DATA(out), EV());   // 276 → $30 over = exactly $5 a head
  let K = o.X.outCalc("po"), h = o.open("po", "cost");
  ok("AT the line ($30 over = $5 per adult): you cover $30", K.gapC === 3000 && !K.big && /<b>You cover \$30\.<\/b>/.test(h) && !/Tell everyone/.test(h), h.slice(h.indexOf("The real cost"), h.indexOf("The real cost") + 200));
  out = at(90, 108); o.set(DATA(out), EV()); h = o.open("po", "cost");   // 258 → $12 over
  ok("UNDER the line ($12 over, $2 per adult): you cover $12", /\$12 more than the shares bring in \(\$2 per adult, within your \$5\)\. <b>You cover \$12\.<\/b>/.test(h));
  out = at(100, 117); o.set(DATA(out), EV()); K = o.X.outCalc("po"); h = o.open("po", "cost");   // 277 → $31 over
  ok("OVER the line ($31 over): tell everyone the share is now $47 (⌈277 ÷ 6⌉)", K.big && K.newShare === 47 && /<b>Tell everyone: the share is now \$47 per adult\.<\/b>/.test(h) && /snOutReshare\(\)/.test(h) && !/You cover/.test(h));
  o.W.snOutReshare();
  const re = o.up()[OB + "re"];
  ok("Put the new share on the picture writes ONE leaf out/re {share 47, total 277, mode adult}", JSON.stringify(o.paths()) === JSON.stringify([OB + "re"]) && re.share === 47 && re.total === 277 && re.mode === "adult");
  const card = o.X.outCardHTML(o.T.season("po"));
  ok("the picture now shows $47 each, Total (the real cost) $277, and no Estimate", /<span>Each adult<\/span><b>\$47<\/b>/.test(card) && /Total \(the real cost\)<\/span><b>\$277<\/b>/.test(card) && !/Estimate/.test(card) && /The Lanes[^$]*\$94/.test(card));
  ok("…and the rule is quiet again (the new share covers it)", !o.X.outCalc("po").big && /fits in what the shares bring in/.test(o.html()));
  o.writes.length = 0; o.W.snOutReset();
  ok("↩ Use the estimate again removes out/re", o.up()[OB + "re"] === null && o.X.outCalc("po").share === 41);
  out = at(90, 108); out.cover = 1; o.set(DATA(out), EV());
  ok("her own number wins: cover $1 → the same $12 ($2 a head) is now 'tell everyone'", o.X.outCalc("po").big && /Tell everyone: the share is now \$43/.test(o.open("po", "cost")));
  o.W.snOutCover("8");
  ok("changing it writes ONE leaf out/cover = 8", JSON.stringify(o.paths()) === JSON.stringify([OB + "cover"]) && o.up()[OB + "cover"] === 8);
  o.writes.length = 0; o.W.snOutCover("");
  ok("clearing it goes back to the $5 default (null)", o.up()[OB + "cover"] === null && o.X.outCalc("po").coverC === 500);
  o.set(DATA(), EV());
  ok("no real amounts yet → no rule line, just a nudge", /Type each line’s real amount when you have it\./.test(o.open("po", "cost")));
}

console.log("\n# 8. Part of… a bigger plan, both ways, and the date offer");
{
  const o = F; let out = OUT(); out.partOf = "xmas";
  o.set(DATA(out), EV());
  let h = o.open("po");
  ok("the outing says Part of 🎄 Christmas 2026, with Change", /🔗 Part of <b>🎄 Christmas 2026<\/b> <button class="sn-tool" onclick="snOutPartOpen\(\)">Change<\/button>/.test(h));
  ok("…and with a link there is no offer", !/This falls inside/.test(h));
  h = o.open("xmas");
  ok("the bigger plan lists its outings with their dates", /🎈 Outings in this plan<\/span><button class="sn-occ" onclick="snPick\('po'\)">🎨 Paint night · Dec 29<\/button>/.test(h));
  o.W.snPick("po"); o.W.snOutPartOpen();
  ok("the Part of… pop-up lists the other plans (never another outing) and 'Not part of another plan'", /snOutPart\('xmas'\)/.test(o.html()) && /snOutPart\(''\)/.test(o.html()) && !/snOutPart\('po'\)/.test(o.html()));
  o.W.snOutPart("");
  ok("Not part of another plan removes ONE leaf out/partOf", JSON.stringify(o.paths()) === JSON.stringify([OB + "partOf"]) && o.up()[OB + "partOf"] === null);
  ok("the link lives on the outing only — nothing is written to the bigger plan", o.paths().every(p => p.indexOf("seasons/extra/po/out/") === 0));
  o.writes.length = 0; o.W.snOutPartOpen(); o.W.snOutPart("xmas");
  ok("choosing a plan writes out/partOf + out/asked/<it> (so it is never offered again)", JSON.stringify(o.paths().sort()) === JSON.stringify([OB + "asked/xmas", OB + "partOf"]) && o.up()[OB + "partOf"] === "xmas");
  // remove the bigger plan → the outing is intact, and says nothing about it
  const d1 = DATA(out); delete d1.list.xmas; o.set(d1, EV());
  h = o.open("po");
  ok("the bigger plan removed → the outing still opens, no 'Part of', no error", /Paint night/.test(h) && !/Part of <b>/.test(h) && o.X.outParent(o.T.season("po")) === null);
  const d2 = DATA(out); delete d2.list.po; delete d2.extra.po; o.set(d2, {});
  h = o.open("xmas");
  ok("the outing removed → the bigger plan still opens, with no outings list", /Christmas 2026/.test(h) && !/Outings in this plan/.test(h));
  const d3 = DATA(Object.assign(OUT(), { partOf: "po2" }), { po2: { name: "Other outing", kind: "outing", ts: 3 } });
  o.set(d3, EV());
  ok("a link to another outing is never honoured", o.X.outParent(o.T.season("po")) === null);
  // the offer
  o.set(DATA(), EV()); h = o.open("po");
  ok("Dec 29 falls inside Christmas (Nov 20 – Dec 31): the offer shows", /This falls inside 🎄 Christmas 2026 — show it there too\?/.test(h) && /snOutOffer\('xmas',1\)/.test(h) && /snOutOffer\('xmas',0\)/.test(h));
  o.W.snOutOffer("xmas", 0);
  ok("No writes ONE leaf out/asked/xmas — and no link", JSON.stringify(o.paths()) === JSON.stringify([OB + "asked/xmas"]));
  ok("…and it is never offered again", !/This falls inside/.test(o.html()));
  o.set(DATA(), EV()); o.open("po"); o.W.snOutOffer("xmas", 1);
  ok("Yes writes out/asked/xmas + out/partOf = xmas", JSON.stringify(o.paths().sort()) === JSON.stringify([OB + "asked/xmas", OB + "partOf"]) && o.up()[OB + "partOf"] === "xmas");
  ok("…and the outing now says Part of", /Part of <b>🎄 Christmas 2026<\/b>/.test(o.html()));
  o.set(DATA(), { e1: Object.assign(EV().e1, { date: "2027-01-05" }) });
  ok("a date outside the plan → no offer", !/This falls inside/.test(o.open("po")));
  o.set(DATA(null, { xmas: Object.assign(XMAS(), { end: undefined }) }), EV());
  ok("a plan with no end date → no offer", !/This falls inside/.test(o.open("po")));
  o.set(DATA(null, { xmas: Object.assign(XMAS(), { closed: true }) }), EV());
  ok("a 📜 past plan → no offer", !/This falls inside/.test(o.open("po")));
  o.set(DATA(null, {}, {}), {});
  ok("an outing with no date → no offer", !/This falls inside/.test(o.open("po")));
  o.set(DATA(), EV()); o.open("po"); o.writes.length = 0; o.W.snOutOffer("nope", 1);
  ok("an offer for a plan that isn't the one offered writes nothing", o.writes.length === 0);
}

console.log("\n# 9. kids — Mom's switch, and seasonkid.js never shows a cent");
{
  const o = F; o.set(DATA(), EV()); let h = o.open("po");
  ok("an outing starts hidden: 'Kids can’t see this plan.' with a 'Kids can see this plan' button", /🧒 Kids can’t see this plan\./.test(h) && /onclick="snKids\(\)">Kids can see this plan<\/button>/.test(h) && !/Open it to the kids/.test(h));
  o.W.snKids();
  ok("the switch is the planner's own one leaf: seasons/list/po/kids = true", JSON.stringify(o.paths()) === JSON.stringify(["seasons/list/po/kids"]) && o.up()["seasons/list/po/kids"] === true);
  ok("…and says the cost never shows", /Kids can see this plan<\/b> in Kids’ Corner ▸ ✨ Our plans\. Never the cost\./.test(o.html()) && /Hide it from the kids/.test(o.html()));
  // a kid's device
  function kidWorld() {
    const el = id => ({ id, innerHTML: "", value: "", style: {}, focus() {}, setSelectionRange() {}, appendChild() {} });
    const nodes = {}; const root = el("sk-root"); nodes["sk-root"] = root;
    const k = { on: [], fire: {}, writes: [], root };
    const document = { getElementById(id) { return nodes[id] || null; }, createElement(t) { return el(t); }, head: { appendChild(e) { if (e.id) nodes[e.id] = e; } }, activeElement: null };
    const db = { ref(p) { const P = p === undefined ? "" : p; return { set(v) { k.writes.push(P); }, update(v) { k.writes.push(P); }, remove() { k.writes.push(P); },
      on(ev, fn) { k.on.push(P); k.fire[P] = v => fn({ val: () => v }); }, off() { delete k.fire[P]; }, once() { k.on.push("once:" + P); return Promise.resolve({ val: () => null }); } }; } };
    const ctx = { console: { log() {}, warn() {} }, Date, Math, JSON, document, db, setTimeout: () => 0, _todayStr: () => TODAY, _dryRun: () => false, gwShowToast() {}, kcLittle: () => false, tab: "kids" };
    ctx.window = ctx; vm.createContext(ctx);
    vm.runInContext("const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb'}]; var calendarData={events:{}};", ctx);
    vm.runInContext(KSRC, ctx);
    k.W = ctx; k.cal = () => vm.runInContext("calendarData", ctx);
    return k;
  }
  // The whole database as Mom's page left it: the outing's money lives in seasons/extra, which the kid's page must never ask for.
  const ALL = (kids) => { const d = DATA(Object.assign(OUT(), { place: "PLACEWORD" })); if (kids) d.list.po.kids = true; d.list.xmas.kids = true; return d; };
  const serve = (k, d) => { Object.keys(k.fire).forEach(P => { const parts = P.split("/"); let v = d; for (const x of parts.slice(1)) v = v == null ? v : v[x]; if (parts[0] === "seasons") k.fire[P](v === undefined ? null : v); }); };
  let k = kidWorld(); k.cal().events = EV(); k.W.seasonKidPageHTML("ava");
  serve(k, ALL(false)); serve(k, ALL(false));
  let kh = k.root.innerHTML;
  ok("kids' page, switch off: the outing is not there at all (Christmas is)", /Christmas 2026/.test(kh) && kh.indexOf("Paint night") < 0, kh.slice(0, 300));
  ok("it listens only to seasons/list, this kid's jobs and an OPEN plan's ideas — never seasons/extra", k.on.every(p => p === "seasons/list" || p === "seasonJobs/ava" || p === "seasons/ideas/xmas") && !k.on.some(p => /extra/.test(p)), k.on);
  k = kidWorld(); k.cal().events = EV(); k.W.seasonKidPageHTML("ava");
  serve(k, ALL(true)); serve(k, ALL(true));
  k.W.skPick("po"); kh = k.root.innerHTML;
  ok("switch on: the outing shows to the kids like any open plan", /Paint night/.test(kh) && k.on.indexOf("seasons/ideas/po") >= 0);
  ok("…but never a dollar, a cost line, a household, a note or the place", !/\$|Supplies|Drinks|The Lanes|Aunt Jo|Uncle Max|NOTE-|PLACEWORD|Estimate|per adult|paid/i.test(kh), kh.slice(0, 400));
  ok("…and still never seasons/extra", !k.on.some(p => /extra/.test(p)) && k.writes.length === 0);
  ok("seasonkid.js never names the outing's node or its money words", !/seasons\/extra|\/out\/|outing|snOut/.test(KSRC));
}

console.log("\n# 10. every write: a targeted leaf through apply(), Mom only, nothing in a dry run");
{
  const o = F; o.set(DATA(), EV()); o.open("po", "cost");
  const taps = () => { o.W.snOutMode("house"); o.W.snOutFlag("final"); o.W.snOutFlag("lines"); o.W.snOutPlace("the barn"); o.W.snOutCover("3"); o.W.snOutPaid("wa");
    o.W.snOutRow("wd"); o.W.snSet("kd", "4"); o.W.snOutSave(); o.W.snOutLine("c3"); o.W.snSet("real", "55"); o.W.snOutSave(); o.W.snOutPartOpen(); o.W.snOutPart("xmas"); };
  taps();
  const P = o.paths();
  ok("a run of taps: every write is ONE multi-path update from the root (no set, no remove)", o.writes.length > 0 && o.writes.every(w => w.op === "update" && w.path === ""), o.writes.map(w => w.op + ":" + w.path));
  ok("every path is one of the outing's own leaves (OUT_OK)", P.length >= 9 && P.every(p => o.X.OK.test(p)), P);
  ok("…and inside the planner's own door (SN_OK)", P.every(p => o.T.OK.test(p)));
  ok("never a whole node: not out/, not out/who, not out/cost, not the plan", !P.some(p => /\/out$|\/out\/(who|cost|asked)$|^seasons\/(list|extra)\/[^\/]+$/.test(p)));
  ok("OUT_OK refuses the whole node and a stray field", !o.X.OK.test("seasons/extra/po/out") && !o.X.OK.test("seasons/extra/po/out/who") && !o.X.OK.test("seasons/extra/po/out/who/wa/card") && !o.X.OK.test("seasons/extra/po/sup/x") && !o.X.OK.test("gifts/x"));
  o.writes.length = 0;
  ok("outApply refuses a whole-node write and writes nothing", o.X.outApply({ "seasons/extra/po/out": null }) === false && o.X.outApply({ "seasons/extra/po/out/who": {} }) === false && o.writes.length === 0);
  // dry run
  o.set(DATA(), EV()); o.dry = true; o.open("po", "cost"); taps();
  ok("?dryrun=1: the same taps reach the database zero times", o.writes.length === 0);
  ok("…while the page still follows them on screen", o.X.outRec("po").mode === "house" && o.X.outRec("po").final === true);
  o.dry = false;
  // not Mom
  o.set(DATA(), EV()); o.open("po", "cost"); o.mom = false; o.writes.length = 0;
  taps(); o.W.snOutReshare(); o.W.snOutOffer("xmas", 1);
  ok("not Mom: every tap writes nothing", o.writes.length === 0);
  ok("…and no pop-up opens", o.T.edit() === null);
  o.mom = true;
  const r = { innerHTML: "" }; o.mom = false; o.W.renderSeasons(r, ""); o.mom = true;
  ok("the page itself is still Mom only", /Mom only/.test(r.innerHTML) && !/sn-pic/.test(r.innerHTML));
}

console.log("\n# 11. other kinds of plan are identical to the control");
{
  const HOL = () => ({ list: { xmas: Object.assign(XMAS(), { kids: true }), sum: { name: "Summer 2027 bucket list", emoji: "☀️", kind: "summer", start: "2027-06-01", end: "2027-08-31", ts: 3 } },
    ideas: { xmas: { g1: { t: "Gingerbread houses", emoji: "🏠", by: "mom", ts: 2, ev: { e1: true }, want: { ava: true }, star: { ava: true }, sup: { u1: { name: "Frosting" } }, todo: { t1: { t: "Buy kits", who: "mom", before: 2 } }, food: { f1: { name: "Cocoa", ts: 1 } } },
      m1: { t: "Movie night", by: "ben", ts: 3, did: "2026-12-01" } } },
    extra: { xmas: { sup: { x1: { name: "Tape" } }, todo: { x2: { t: "Plan the week", who: "dad", due: "2026-12-10" } } } } });
  const EVH = () => ({ e1: { title: "Gingerbread houses", date: "2026-12-12", time: "2:00 PM", who: "family", emoji: "🏠" } });
  const shots = o => { const out = [];
    o.set(HOL(), EVH());
    ["ideas", "sup", "food", "todo"].forEach(v => out.push(o.open("xmas", v)));
    o.W.snViewSet("ideas"); o.W.snOpenIdea("g1"); out.push(o.html()); o.W.snCancel();
    o.W.snEditSeason(); out.push(o.html()); o.W.snCancel();
    o.W.snSched("g1"); out.push(o.html()); o.W.snCancel();
    out.push(o.open("sum", "ideas")); out.push(o.open("sum", "todo"));
    o.W.snPick("xmas"); o.W.snKids(); out.push(JSON.stringify(o.paths())); out.push(o.html());
    o.W.snNewSeason("holiday"); out.push(o.html().replace(/<button class="sn-f" onclick="snKind\('outing'\)">🎈 Outing \/ get-together<\/button>/, "")); o.W.snCancel();
    return out; };
  const a = shots(F), b = shots(C);
  const names = ["💡 Ideas", "🧺 Supplies", "🍿 Food", "✅ To-dos", "the idea pop-up", "the ✏️ plan pop-up", "📅 Schedule", "a summer plan's ideas", "a summer plan's to-dos", "🧒 open-to-kids write", "after it", "the New plan pop-up (minus the one new chip)"];
  names.forEach((n, i) => ok("holiday / summer — " + n + ": the same as the control", a[i] === b[i] && a[i].length > 20, i));
  ok("the control's New plan pop-up has no outing chip; the feature's has exactly one", !/snKind\('outing'\)/.test(C.html() + b.join("")) && count(F.W._snTest ? (F.W.snNewSeason("holiday"), F.html()) : "", "snKind('outing')") === 1);
  F.W.snCancel();
  ok("the same listeners as the control (no new load)", (() => { const r1 = { innerHTML: "" }, r2 = { innerHTML: "" }; const f = world(SRC), c = world(CONTROL); f.W.renderSeasons(r1, ""); c.W.renderSeasons(r2, ""); return JSON.stringify(f.listens) === JSON.stringify(c.listens) && f.listens.length > 0; })());
  ok("the same number of database calls in the source as the control", count(SRC, "db.ref(") === count(CONTROL, "db.ref(") && count(BLOCK, "db.ref(") === 0 && count(BLOCK, ".once(") === 0);
  ok("its style goes in with the planner's own style tag", (() => { const f = world(SRC); f.W.renderSeasons({ innerHTML: "" }, ""); return /\.sn-pic\{/.test(f.css) && /\.sn-wrap\{/.test(f.css); })());
}

console.log("\n# 12. house rules");
{
  const code = BLOCK.replace(/^\s*\/\/.*$/gm, "");
  ok("no regex lookbehind, no ?. or ??, no 🔀", !/\(\?<[=!]/.test(BLOCK) && !/\?\.[a-zA-Z_(\[]|\?\?/.test(code) && BLOCK.indexOf("\u{1F500}") < 0);
  ok("no family's names (made-up people only), no confirm()/alert()", !/lincoln|ellis|\blucy\b|julian|howe|dewalt|burris|adrienne/i.test(BLOCK) && !/\b(confirm|alert|prompt)\(/.test(code));
  ok("never reads gifts or trip money", !/gifts|giftData|tripmoney|trips\//i.test(code));
  ok("its window names all start snOut (WINNAMES)", (() => { const m = /Object\.assign\(window,\{([^}]*)\}\)/.exec(BLOCK); return !!m && m[1].split(",").every(n => /^snOut[A-Z]/.test(n.trim())); })());
  ok("index.html is not touched by this feature (no outing words there)", !/OUTING_|snOut[A-Z]|Outing \/ get-together|costViewHTML/.test(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")));
  ok("the cost screen fits a phone: no fixed widths over 420px in its style", !/width:(42[1-9]|4[3-9]\d|[5-9]\d\d|\d{4,})px/.test(BLOCK));
}

console.log("\n# the picture's words, as drawn (for the report)");
console.log(CARD_PLAIN.split("\n").map(l => "    | " + l).join("\n"));
console.log("    — with “Show what it pays for” on, it adds:");
console.log(CARD_LINES.split("\n").slice(CARD_LINES.split("\n").indexOf("What it pays for")).map(l => "    | " + l).join("\n"));

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
