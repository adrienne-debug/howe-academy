/*
 * Node tests for 📸 OUTRCPT — "Read a receipt" on an outing's 💵 Cost tab (her ask 2026-12-03 "What I really spent (receipts)";
 * approved 2026-12-04). The app's own reader path (kitCapKey · kitCapAsk · grRcptJson) reads store, date, total and lines from a
 * photo that is never kept; a sheet lets her match each read line to a cost line (or a new line, or skip it), or put the whole total
 * on one line; Save is the one write — only cost/<cid>/real leaves and new cost lines, through outApply().
 *
 * HOUSE RULE: the control is THIS tree's seasons.js with the change taken out — the OUTRCPT_START…OUTRCPT_END block removed and each
 * tagged line put back from a literal before/after pair, each found exactly once. The test never reads another branch. The reader
 * (kitCapAsk) is a stub; grRcptJson is the real one, sliced from this tree's index.html.
 *
 *   run:  node test_outing_receipt.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }
const SRC = fs.readFileSync(path.join(__dirname, "seasons.js"), "utf8");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const TODAY = "2026-12-03", KEY = "sk-ant-TEST-KEY-not-real-0042", PDFB64 = "JVBERi0xLjQKUERGLURBVEEtUkVDRUlQVA", IMGB64 = "SU1BR0UtREFUQS1SRUNFSVBULVBIT1RP";

// ── the control: this tree, change out ──────────────────────────────────────
const PAIRS = [   // [as it is with the change, as it was before]
  ['.join("")+outRcptBtn()/* OUTRCPT */+\'</div>\'', '.join("")+\'</div>\''],
  ['function outSheetOf(t){return t==="outw"||t==="outc"||t==="outp"||t==="outr"/* OUTRCPT */;}', 'function outSheetOf(t){return t==="outw"||t==="outc"||t==="outp";}'],
  ['  if(e.type==="outr")return outRcptSheet();   // OUTRCPT: the receipt sheet\n', ''],
];
const count = (s, x) => s.split(x).length - 1;
const A0 = SRC.indexOf("// OUTRCPT_START"), A1 = SRC.indexOf("// OUTRCPT_END");
const BLOCK = A0 >= 0 && A1 > A0 ? SRC.slice(A0, A1 + "// OUTRCPT_END\n".length) : "";
let CONTROL = BLOCK ? SRC.replace(BLOCK, "") : SRC;
PAIRS.forEach(([now, was]) => { CONTROL = CONTROL.split(now).join(was); });

console.log("\n# 0. the control really lacks the change");
{
  ok("the block is there exactly once, inside OUTING", count(SRC, "// OUTRCPT_START") === 1 && count(SRC, "// OUTRCPT_END") === 1 && BLOCK.length > 1000
    && SRC.indexOf("// OUTING_START") < A0 && A1 < SRC.indexOf("// OUTING_END"));
  PAIRS.forEach(([now], i) => ok("tagged line " + (i + 1) + " is in the change exactly once", count(SRC, now) === 1));
  ok("every tagged line is marked OUTRCPT", PAIRS.every(([now]) => /OUTRCPT/.test(now)));
  ok("outside the block, OUTRCPT appears only on the tagged lines", count(SRC.replace(BLOCK, ""), "OUTRCPT") === PAIRS.length);
  ok("the control has no OUTRCPT, no receipt handler, no receipt sheet", !/OUTRCPT|snOutRcpt|outRcpt|"outr"/.test(CONTROL));
  ok("OUT_OK is unchanged (cost/<cid>/real and new cost/<cid> records were already allowed)", /const OUT_OK=\/\^seasons\\\/extra\\\/\[\^\\\/\]\+\\\/out\\\/\(who\\\/\[\^\\\/\]\+\(\\\/\(name\|ad\|kd\|note\|paid\)\)\?\|cost\\\/\[\^\\\/\]\+\(\\\/\(t\|est\|real\)\)\?\|mode\|place\|final\|lines\|cover\|re\|partOf\|asked\\\/\[\^\\\/\]\+\)\$\/;/.test(SRC));
  let okSyntax = true; try { new vm.Script(CONTROL); new vm.Script(SRC); } catch (e) { okSyntax = false; }
  ok("both the change and the control parse", okSyntax);
  ok("no regex lookbehind in the block", !/\(\?<[=!]/.test(BLOCK));
  ok("the block never names a key, storage or a fetch of its own (it reads through kitCapAsk only)", !/x-api-key|api\.anthropic|fetch\(|HA_LS|localStorage|console\./.test(BLOCK));
}

// the real grRcptJson, from this tree's index.html
const GJ0 = HTML.indexOf("function grRcptJson("), GJ1 = HTML.indexOf("\nfunction grRcptSaveBad", GJ0);
const GRJSON = GJ0 >= 0 && GJ1 > GJ0 ? HTML.slice(GJ0, GJ1) : "";
ok("grRcptJson is sliced from index.html", /^function grRcptJson\(txt\)/.test(GRJSON));

// ── a Mom's device ───────────────────────────────────────────────────────────
function world(src) {
  const el = id => ({ id, innerHTML: "", value: "", style: {}, focus() {}, appendChild() {} });
  const nodes = {}, root = el("root");
  const o = { writes: [], timers: [], toasts: [], logs: [], dry: false, mom: true, key: KEY, LS: {}, root, asks: [], reply: null };
  const document = { getElementById(id) { return id === "sn-style" ? null : (nodes[id] || (nodes[id] = el(id))); },
    createElement(t) { return t === "canvas" ? { width: 0, height: 0, getContext: () => ({ drawImage() {} }), toDataURL: () => "data:image/jpeg;base64," + IMGB64 } : el(t); },
    head: { appendChild() {} } };
  const db = { ref(p) { const P = p === undefined ? "" : p; return {
    update(v) { o.writes.push({ op: "update", path: P, val: JSON.parse(JSON.stringify(v)) }); }, set(v) { o.writes.push({ op: "set", path: P, val: v }); }, remove() { o.writes.push({ op: "remove", path: P }); },
    on() {}, once() {} }; } };
  class FileReader { readAsDataURL(f) { Promise.resolve().then(() => { this.result = "data:application/pdf;base64," + f.b64; this.onload(); }); } }
  class Image { set src(u) { this.width = 3000; this.height = 4000; Promise.resolve().then(() => this.onload()); } }
  const log = (...a) => o.logs.push(a.map(x => typeof x === "string" ? x : JSON.stringify(x)).join(" "));
  const ctx = { console: { log, warn: log, error: log }, Date, Math, JSON, Promise, document, db, FileReader, Image, URL: { createObjectURL: () => "blob:x", revokeObjectURL() {} },
    _todayStr: () => TODAY, _dryRun: () => o.dry, momHere: () => o.mom, _kioskD: () => false,
    gwShowToast: m => o.toasts.push(m), HA_LS: { getItem: k => (k in o.LS ? o.LS[k] : null), setItem: (k, v) => { o.LS[k] = String(v); } },
    tab: "moms-plan", mpSubView: "seasons", momSchedView: false, renderMomsPlan() {}, mpGoto() {}, skJobsN: () => 0,
    grData: { items: {} }, momdayData: {}, setTimeout: fn => { o.timers.push(fn); return o.timers.length; },
    kitCapKey: () => o.key,
    kitCapAsk: async (content, tools, opt) => { o.asks.push({ content, tools, opt }); const r = typeof o.reply === "function" ? await o.reply() : o.reply; return r; } };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext("const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb'},{id:'ben',name:'Ben',color:'#16a34a'}]; var calendarData={events:{}}; var daddayData={};", ctx);
  vm.runInContext(GRJSON, ctx);
  vm.runInContext(src, ctx);
  o.W = ctx; o.T = ctx._snTest; o.X = ctx._snOutTest; o.R = ctx._snOutRcptTest; o.cal = () => vm.runInContext("calendarData", ctx);
  o.set = (d, ev) => { const c = x => JSON.parse(JSON.stringify(x || {})); o.T.setData(c(d), {}); o.T.reset(); o.cal().events = c(ev); o.T.setRoot(root, ""); o.T.ddFresh(true);
    o.writes.length = 0; o.toasts.length = 0; o.logs.length = 0; o.asks.length = 0; };
  o.open = (sid, view) => { o.W.snPick(sid); if (view) o.W.snViewSet(view); return root.innerHTML; };
  o.paths = () => o.writes.reduce((a, w) => a.concat(w.val && typeof w.val === "object" && w.op === "update" ? Object.keys(w.val) : [w.op + ":" + w.path]), []);
  o.up = () => o.writes.reduce((a, w) => Object.assign(a, w.val), {});
  o.html = () => root.innerHTML;
  o.edit = () => o.T.edit();
  return o;
}
const OB = "seasons/extra/po/out/";
const PAINT = () => ({ name: "Paint night", emoji: "🎨", kind: "outing", ts: 2 });
const OUT = () => ({
  who: { wa: { name: "The Lanes", ad: 2, kd: 1, ts: 1 }, wb: { name: "Aunt Jo", ad: 3, ts: 2 } },
  cost: { c1: { t: "Supplies", est: 80, real: 30, ts: 1 }, c2: { t: "Food", est: 100.5, ts: 2 }, c3: { t: "Drinks", est: 60, ts: 3 } } });
const DATA = out => ({ list: { po: PAINT() }, ideas: { po: { i1: { t: "Paint night", by: "mom", ts: 1, ev: { e1: true } } } }, extra: { po: { out: out || OUT() } } });
const EV = () => ({ e1: { title: "Paint night", date: "2026-12-29", time: "6:00 PM", who: "family", emoji: "🎨" } });
const READ = { store: "Fresh Market", date: "2026-12-02", total: 47.3, lines: [{ t: "Cheese board", amt: 18.5 }, { t: "Crackers", amt: 6.25 }, { t: "Canvas 3-pack", amt: 19 }, { t: "", amt: 4 }, { t: "Coupon", amt: -2 }] };
const ANS = obj => ({ text: "Here it is: " + JSON.stringify(obj) + " — done", stop: "end_turn" });
const PDF = { name: "receipt.pdf", type: "application/pdf", size: 2000, b64: PDFB64 }, JPG = { name: "r.jpg", type: "image/jpeg", size: 3e6 };
const pick = (o, files) => o.W.snOutRcptPick({ files, value: "x" });
const F = world(SRC), C = world(CONTROL);
const secretFree = o => { const all = JSON.stringify(o.writes) + JSON.stringify(o.toasts) + o.logs.join("\n") + o.html() + JSON.stringify(o.edit() || null) + JSON.stringify(o.LS) + JSON.stringify(o.T.data());
  return all.indexOf(KEY) < 0 && all.indexOf(PDFB64) < 0 && all.indexOf(IMGB64) < 0; };

(async () => {
console.log("\n# 1. the button — Mom, with a key / without a key");
{
  const o = F; o.set(DATA(), EV());
  const h = o.open("po", "cost");
  ok("💵 Cost has 📸 Read a receipt, a picker for photos or a PDF", /<label class="sn-f"[^>]*>📸 Read a receipt<input type="file" accept="image\/\*,application\/pdf" multiple style="display:none" onchange="snOutRcptPick\(this\)"><\/label>/.test(h));
  ok("it sits with ＋ Add a cost, under What it costs", h.indexOf("📸 Read a receipt") > h.indexOf("＋ Add a cost") && h.indexOf("📸 Read a receipt") < h.indexOf("➗ The split"));
  ok("only on an outing's Cost tab (not on Ideas)", !/Read a receipt/.test(o.open("po", "ideas")));
  o.key = "";
  const h2 = o.open("po", "cost");
  ok("no family key → the button says so instead of opening the picker", /<button class="sn-f" onclick="snOutRcptNoKey\(\)">📸 Read a receipt<\/button>/.test(h2) && !/type="file"/.test(h2));
  o.W.snOutRcptNoKey();
  ok("…tapping it says plainly where the key goes and to type the amounts", /Reading a receipt needs the family Claude key \(Settings ▸ ✨ AI key\)\. Type each line’s real amount instead\./.test(o.html()));
  ok("…and nothing is read or written", o.asks.length === 0 && o.writes.length === 0);
  o.W.snCancel();
  const r = await pick(o, [PDF]);
  ok("a photo picked without a key: the same message, no read, no write", r === false && o.asks.length === 0 && o.writes.length === 0 && /needs the family Claude key/.test(o.html()));
  o.W.snCancel(); o.key = KEY;
  o.mom = false;
  ok("not Mom: no button", o.R.outRcptBtn() === "");
  o.reply = ANS(READ);
  const r2 = await pick(o, [PDF]);
  ok("not Mom: a pick does nothing (no read, no sheet, no write)", r2 === false && o.asks.length === 0 && !o.edit() && o.writes.length === 0);
  o.mom = true;
}

console.log("\n# 2. reading — through kitCapAsk, the photo never kept");
{
  const o = F; o.set(DATA(), EV()); o.open("po", "cost"); o.reply = ANS(READ);
  const inp = { files: [PDF, JPG], value: "C:\\fakepath\\receipt.pdf" };
  const p = o.W.snOutRcptPick(inp);
  ok("the picker is cleared at once", inp.value === "");
  ok("while it reads: 📸 Reading the receipt…", /📸 Reading the receipt…/.test(o.html()) && o.edit().busy === true);
  const got = await p;
  ok("one read through kitCapAsk (raw, withStop), no tools", got === true && o.asks.length === 1 && o.asks[0].tools === null && o.asks[0].opt.raw === true && o.asks[0].opt.withStop === true);
  const cont = o.asks[0].content;
  ok("it sends the PDF as a document and the photo shrunk on this device, then the prompt", cont[0].type === "document" && cont[0].source.data === PDFB64 && cont[1].type === "image" && cont[1].source.data === IMGB64 && cont[1].source.media_type === "image/jpeg" && cont[cont.length - 1].text === o.R.PROMPT);
  ok("the key is never put in what is sent (kitCapAsk adds it itself)", JSON.stringify(cont).indexOf(KEY) < 0);
  ok("the prompt asks for store, date, total and lines, and never to invent", /"store"/.test(o.R.PROMPT) && /"date"/.test(o.R.PROMPT) && /"total"/.test(o.R.PROMPT) && /"lines"/.test(o.R.PROMPT) && /Never invent/.test(o.R.PROMPT));
  const e = o.edit(), h = o.html();
  ok("the sheet holds only what was read: store, date, total, the good lines", e.r.store === "Fresh Market" && e.r.date === "2026-12-02" && e.r.totC === 4730 && e.r.lines.map(x => x.t + "=" + x.c).join("|") === "Cheese board=1850|Crackers=625|Canvas 3-pack=1900|Tax and other charges=355", e.r);
  ok("a line with no words or a negative amount is dropped", !e.r.lines.some(x => x.t === "" || x.t === "Coupon"));
  ok("lines that add up to less than the total → the rest is one more line (tax and other charges)", e.r.lines[3].c === 4730 - 1850 - 625 - 1900);
  ok("the sheet shows store · date · total, and says the photo isn't kept and nothing saves until Save", /🧾 Fresh Market · Dec 2 · total \$47\.30\. The photo isn’t kept\. Nothing is saved until you tap Save\./.test(h));
  ok("every read line has an amount box and a pick: Skip, her cost lines, ＋ New line", count(h, 'onchange="snOutRcptTo(') === 4 && /<option value="" selected>Skip<\/option><option value="c1">Supplies<\/option><option value="c2">Food<\/option><option value="c3">Drinks<\/option><option value="\+new">＋ New line<\/option>/.test(h));
  ok("starts line by line, nothing picked, Save off", e.all === false && e.r.lines.every(x => x.to === "") && /onclick="snOutRcptSave\(\)" disabled>Save/.test(h));
  ok("NOTHING is written by the read", o.writes.length === 0);
  ok("the photo is never kept: not in the sheet, the page, a write, storage or a log", secretFree(o) && Object.keys(o.LS).every(k => k === "ha_sn_sid"), Object.keys(o.LS));
}

console.log("\n# 3. lines matched to her cost lines → only the real leaves");
{
  const o = F; o.set(DATA(), EV()); o.open("po", "cost"); o.reply = ANS(READ); await pick(o, [PDF]);
  o.W.snOutRcptTo(0, "c2"); o.W.snOutRcptTo(1, "c2"); o.W.snOutRcptTo(2, "c1");
  const h = o.html();
  ok("What Save writes: Food really $24.75 (two lines together)", h.indexOf("Food: really <b>$24.75</b>") >= 0);
  ok("…Supplies already had $30 typed: $30 + $19 = $49 (added, shown before saving)", h.indexOf("Supplies: really $30 + $19 = <b>$49</b>") >= 0);
  ok("the tax line was left on Skip — not counted", h.indexOf("$3.55</b>") < 0);
  o.W.snOutRcptAmt(1, "6.75");
  ok("she can fix a misread amount before saving (Crackers 6.25 → 6.75)", o.edit().r.lines[1].c === 675 && o.html().indexOf("Food: really <b>$25.25</b>") >= 0);
  o.W.snOutRcptAmt(1, "abc");
  ok("…a non-amount is refused with a plain line and the old amount kept", o.edit().r.lines[1].c === 675 && /An amount is a number, like 12 or 12\.50\./.test(o.html()));
  ok("nothing written before Save", o.writes.length === 0);
  const saved = o.W.snOutRcptSave();
  const P = o.paths(), U = o.up();
  ok("Save writes ONE update with exactly cost/c1/real and cost/c2/real", saved === true && o.writes.length === 1 && o.writes[0].op === "update" && o.writes[0].path === "" && JSON.stringify(P.slice().sort()) === JSON.stringify([OB + "cost/c1/real", OB + "cost/c2/real"]), P);
  ok("…the amounts: Supplies 49, Food 25.25", U[OB + "cost/c1/real"] === 49 && U[OB + "cost/c2/real"] === 25.25, U);
  ok("every path passes OUT_OK and ends in /real", P.every(p => o.X.OK.test(p) && /\/cost\/[^\/]+\/real$/.test(p)));
  ok("the sheet closes and says it saved", !o.edit() && o.toasts.indexOf("🧾 Saved what you really spent") >= 0);
  const K = o.X.outCalc("po");
  ok("the Cost tab now counts it: spent $74.25, 2 lines real", K.spentC === 7425 && K.realN === 2 && /Spent <b>\$74\.25<\/b>/.test(o.html()));
  ok("no key, no photo anywhere", secretFree(o));
}

console.log("\n# 4. a read line as a new cost line");
{
  const o = F; o.set(DATA(), EV()); o.open("po", "cost"); o.reply = ANS(READ); await pick(o, [PDF]);
  o.W.snOutRcptTo(2, "+new"); o.W.snOutRcptTo(3, "c3");
  ok("What Save writes shows the new line", o.html().indexOf("＋ new line “Canvas 3-pack”: really <b>$19</b>") >= 0 && o.html().indexOf("Drinks: really <b>$3.55</b>") >= 0);
  o.W.snOutRcptSave();
  const P = o.paths(), U = o.up(), nk = P.filter(p => p !== OB + "cost/c3/real");
  ok("two paths: cost/c3/real and ONE new cost/<cid> record", P.length === 2 && U[OB + "cost/c3/real"] === 3.55 && nk.length === 1 && /^seasons\/extra\/po\/out\/cost\/c[a-z0-9]+$/.test(nk[0]), P);
  const rec = U[nk[0]];
  ok("the new record is {t, est:0, real, ts} — its estimate is 0 and nothing else rides along", rec && rec.t === "Canvas 3-pack" && rec.est === 0 && rec.real === 19 && typeof rec.ts === "number" && Object.keys(rec).sort().join() === "est,real,t,ts", rec);
  ok("every path passes OUT_OK", P.every(p => o.X.OK.test(p)));
  ok("the new line shows under What it costs", /Canvas 3-pack<small>no estimate yet · really \$19<\/small>/.test(o.html()));
}

console.log("\n# 5. the whole total to one line");
{
  const o = F; o.set(DATA(), EV()); o.open("po", "cost"); o.reply = ANS(READ); await pick(o, [PDF]);
  o.W.snOutRcptMode(1);
  const h = o.html();
  ok("one row: Total $47.30 and a pick of her lines (no Skip), Supplies first", /<span class="sn-lt">Total<\/span><input [^>]*value="47.3"/.test(h) && !/>Skip</.test(h) && /<option value="c1" selected>Supplies/.test(h));
  o.W.snOutRcptAllTo("c2");
  ok("What Save writes: Food really $47.30", o.html().indexOf("Food: really <b>$47.30</b>") >= 0);
  o.W.snOutRcptTotal("48.10");
  ok("she can fix the total", o.edit().r.totC === 4810 && o.html().indexOf("Food: really <b>$48.10</b>") >= 0);
  ok("nothing written before Save", o.writes.length === 0);
  o.W.snOutRcptSave();
  ok("Save writes exactly cost/c2/real = 48.1", JSON.stringify(o.paths()) === JSON.stringify([OB + "cost/c2/real"]) && o.up()[OB + "cost/c2/real"] === 48.1, o.up());
  o.set(DATA(), EV()); o.open("po", "cost"); await pick(o, [PDF]); o.W.snOutRcptMode(1); o.W.snOutRcptAllTo("+new"); o.W.snOutRcptSave();
  const U = o.up(), k = Object.keys(U);
  ok("the total to ＋ New line → one new record named for the store", k.length === 1 && U[k[0]].t === "Fresh Market" && U[k[0]].real === 47.3 && U[k[0]].est === 0 && o.X.OK.test(k[0]));
  o.set(DATA(), EV()); o.open("po", "cost"); o.reply = ANS({ store: null, date: null, total: 12 }); await pick(o, [PDF]);
  ok("a receipt with only a total opens on the whole-total row ('Line by line' off)", o.edit().all === true && /onclick="snOutRcptMode\(0\)" disabled>Line by line/.test(o.html()) && /🧾 total \$12\./.test(o.html()));
  o.W.snOutRcptSave();
  ok("…and saves to her first line", JSON.stringify(o.up()) === JSON.stringify({ [OB + "cost/c1/real"]: 42 }));
  o.set(DATA({ who: {}, cost: {} }), EV()); o.open("po", "cost"); o.reply = ANS(READ); await pick(o, [PDF]); o.W.snOutRcptMode(1);
  ok("with no cost lines yet, the whole total defaults to ＋ New line", o.edit().allTo === "+new" && /<option value="\+new" selected>/.test(o.html()));
}

console.log("\n# 6. nothing saved before she confirms");
{
  const o = F; o.set(DATA(), EV()); o.open("po", "cost"); o.reply = ANS(READ); await pick(o, [PDF]);
  o.W.snOutRcptTo(0, "c1"); o.W.snOutRcptMode(1); o.W.snOutRcptMode(0); o.W.snOutRcptAmt(0, "20");
  ok("picks, amounts and mode switches write nothing", o.writes.length === 0);
  o.W.snCancel();
  ok("Cancel closes it and writes nothing", !o.edit() && o.writes.length === 0);
  o.set(DATA(), EV()); o.open("po", "cost"); await pick(o, [PDF]);
  ok("Save with every line on Skip writes nothing and says to pick a line", o.W.snOutRcptSave() === false && o.writes.length === 0 && /Pick a cost line for an amount first\./.test(o.html()));
  o.W.snOutRcptTo(0, "c9");
  ok("a pick of a line that isn't hers is never written", o.W.snOutRcptSave() === false && o.writes.length === 0);
}

console.log("\n# 7. a failed read says so plainly and leaves her typing");
{
  const o = F;
  const cases = [
    ["Claude errors", () => { throw new Error("Claude 500 — overloaded"); }, /Claude 500 — overloaded Type each line’s real amount instead\./],
    ["no JSON came back", () => ({ text: "I can't read this.", stop: "end_turn" }), /Couldn’t find a total or any lines on that\. Type each line’s real amount instead\./],
    ["JSON with no total and no lines", () => ANS({ store: "X", total: null, lines: [] }), /Couldn’t find a total or any lines on that\./],
    ["a cut-off answer", () => ({ text: '{"store":"X","lines":[{"t":"a"', stop: "max_tokens" }), /That receipt came back incomplete — try again, or type the amounts\./],
  ];
  for (const [name, fn, re] of cases) {
    o.set(DATA(), EV()); o.open("po", "cost"); o.reply = fn;
    const r = await pick(o, [PDF]);
    ok(name + " → a plain message with Close, nothing written", r === false && re.test(o.html()) && /onclick="snCancel\(\)">Close/.test(o.html()) && o.writes.length === 0, o.html().slice(-300));
    ok(name + " → no key and no photo anywhere", secretFree(o));
  }
  o.W.snCancel();
  ok("the typed way is still there after (＋ Add a cost, the line sheet's Real amount)", /＋ Add a cost/.test(o.html()) && (() => { o.W.snOutLine("c2"); const x = /Real amount \$ \(later\)/.test(o.html()); o.W.snCancel(); return x; })());
}

console.log("\n# 8. a read that finishes after she closed the sheet (or picked again) is dropped");
{
  const o = F; o.set(DATA(), EV()); o.open("po", "cost");
  let release; o.reply = () => new Promise(res => { release = () => res(ANS(READ)); });
  const tick = () => new Promise(r => setImmediate(r));
  const p = pick(o, [PDF]); await tick();
  o.W.snCancel(); release(); const r = await p;
  ok("closed while reading → no sheet comes back, nothing written", r === false && !o.edit() && o.writes.length === 0);
  let rel1, rel2; let k = 0; o.reply = () => new Promise(res => { if (k++ === 0) rel1 = () => res(ANS({ total: 1 })); else rel2 = () => res(ANS(READ)); });
  const p1 = pick(o, [PDF]); await tick();
  const p2 = pick(o, [PDF]); await tick();
  rel2(); await p2; rel1(); await p1;
  ok("two picks: the later photo's read wins", o.edit() && o.edit().r.store === "Fresh Market");
}

console.log("\n# 9. Mom only, and nothing in dry-run");
{
  const o = F; o.set(DATA(), EV()); o.open("po", "cost"); o.reply = ANS(READ); await pick(o, [PDF]);
  o.W.snOutRcptTo(0, "c2"); o.mom = false;
  ok("Save when it isn't Mom writes nothing", o.W.snOutRcptSave() === false && o.writes.length === 0);
  o.mom = true; o.dry = true;
  o.W.snOutRcptSave();
  ok("?dryrun=1: Save sends nothing to the database", o.writes.length === 0);
  o.dry = false;
}

console.log("\n# 10. the reader's parse");
{
  const P = F.R.outRcptParse;
  ok("store \"null\" and a bad date are dropped; totals in cents", JSON.stringify(P('{"store":"null","date":"Dec 2","total":"10.50","lines":null}')) === JSON.stringify({ store: "", date: "", totC: 1050, lines: [] }));
  ok("no total → the lines' sum is the total; no tax line", (() => { const r = P('{"lines":[{"t":"a","amt":2},{"t":"b","amt":3.5}]}'); return r.totC === 550 && r.lines.length === 2; })());
  ok("lines over the total → no tax line", P('{"total":5,"lines":[{"t":"a","amt":6}]}').lines.length === 1);
  ok("at most 40 lines, each word 60 letters at most", (() => { const L = []; for (let i = 0; i < 50; i++)L.push({ t: "x".repeat(80), amt: 1 }); const r = P(JSON.stringify({ lines: L })); return r.lines.length === 40 && r.lines[0].t.length === 60; })());
  ok("nothing readable → null", P("nope") === null && P('{"total":0}') === null && P('{"lines":"x"}') === null);
}

console.log("\n# 11. outings without receipts are the same as the control");
{
  const BTN = /<label class="sn-f" style="cursor:pointer">📸 Read a receipt<input [^>]*><\/label>/;
  for (const out of [OUT(), { who: {}, cost: {} }, Object.assign(OUT(), { final: true, lines: true, mode: "house", place: "The barn" })]) {
    F.set(DATA(out), EV()); C.set(DATA(out), EV());
    const f = F.open("po", "cost"), c = C.open("po", "cost");
    ok("💵 Cost is the control's page plus only the 📸 button (" + Object.keys(out).join(",") + ")", f.replace(BTN, "") === c && BTN.test(f), [f.length, c.length]);
    ok("…the picture card and the sums are identical", F.X.outCardHTML(F.T.season("po")) === C.X.outCardHTML(C.T.season("po")) && JSON.stringify(F.X.outCalc("po"), (k, v) => typeof v === "function" ? undefined : v) === JSON.stringify(C.X.outCalc("po"), (k, v) => typeof v === "function" ? undefined : v));
    ok("…the ideas and supplies views are identical", F.open("po", "ideas") === C.open("po", "ideas") && F.open("po", "sup") === C.open("po", "sup"));
  }
  F.set(DATA(), EV()); C.set(DATA(), EV()); F.open("po", "cost"); C.open("po", "cost");
  [F, C].forEach(o => { o.W.snOutLine("c2"); o.W.snSet("real", "99.10"); o.W.snOutSave(); });
  ok("typing a real amount by hand writes the same as the control", JSON.stringify(F.writes) === JSON.stringify(C.writes) && F.up()[OB + "cost/c2/real"] === 99.1);
  ok("the line sheets are the same (the page under them differs only by the button)", (() => { F.W.snOutLine("c1"); C.W.snOutLine("c1"); const s = F.html().replace(BTN, "") === C.html() && /Real amount \$ \(later\)/.test(C.html()); F.W.snCancel(); C.W.snCancel(); return s; })());
  ok("the control has no receipt handlers on window", typeof C.W.snOutRcptPick === "undefined" && typeof F.W.snOutRcptPick === "function");
}

console.log("\n# 12. no new start-up load, no index.html change");
{
  ok("seasons.js is still only loaded lazily (index.html names it in a lazy loader, not a <script src>)", !/<script[^>]+src="seasons\.js/.test(HTML));
  ok("the block adds no listener of its own", !/\.on\(|\.once\(|snListen/.test(BLOCK));
  const NAMES = ["Lin" + "coln", "El" + "lis", "Lu" + "cy", "Jul" + "ian", "Adri" + "enne", "Ho" + "we"];   // spelled apart so no name sits whole in this file
  ok("no family or kid names in the block", NAMES.every(n => BLOCK.indexOf(n) < 0));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH " + (e && e.stack || e)); process.exit(1); });
