/*
 * Node tests for 🧒 "Kids use this device" (KIDSDEV, asked for 2026-12-26): a switch kept on one device. While it is on, that device shows no
 * gift, gift reminder, gift count or past holiday anywhere, Mom mode on or not; turning it off always asks for Mom's code.
 *   · the switch: this device's storage only, no Firebase; on needs Mom mode; off = Mom's code, never Dad's, even in Mom mode
 *   · every way in: gifts.js never fetched, Home Base's lines + count, the Budget row / card / page, People & dates, Dad's Day, Seasons
 *   · gifts.js reads nothing while it is on, and drops what it had
 * A made-up family only.
 *   run:  node test_kids_device.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }
const SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const cut = (a, b) => { const i = SRC.indexOf("// " + a), j = SRC.indexOf("// " + b, i); if (i < 0 || j < 0) throw new Error("block " + a); return SRC.slice(i, j); };

function el(id) { return { id, innerHTML: "", value: "", textContent: "", style: {}, classList: { contains() { return false; }, add() {}, remove() {} }, querySelector() { return null; }, focus() {}, appendChild() {} }; }
function world(files) {
  const nodes = { content: el("content") }, LS = {}, w = { nodes, LS, mom: true, kioskD: false, writes: [], reads: [], offs: [], scripts: [], renders: 0, toasts: [], win: {} };
  const db = { ref: p => ({ on(e, f) { w.reads.push(p); f({ val: () => (w.data || {})[p] || null }); }, once() { w.reads.push(p); return Promise.resolve({ val: () => null }); }, off() { w.offs.push(p); }, set() { w.writes.push(p); }, update() { w.writes.push(p); }, remove() { w.writes.push(p); }, push() { w.writes.push(p); } }) };
  const c = w.c = { console, Date, Math, JSON, Promise, db, setTimeout() { return 0; }, clearTimeout() {}, location: { hostname: "x" }, scrollTo() {},
    document: { hidden: false, getElementById: id => nodes[id] || null, createElement: t => el(t), querySelector() { return null; }, addEventListener() {}, head: { appendChild(s) { w.scripts.push(s.src); } }, body: { appendChild(n) { nodes[n.id] = n; } } },
    HA_LS: { getItem: k => (k in LS ? LS[k] : null), setItem(k, v) { if (w.full) throw new Error("full"); LS[k] = String(v); }, removeItem(k) { delete LS[k]; } },
    addEventListener(k, f) { w.win[k] = f; }, momHere: () => w.mom, _kioskD: () => w.kioskD, _todayStr: () => "2026-12-20", _dryRun: () => false,
    pinOk: v => v === "4321", dadPinOk: v => v === "8765", DAD_PIN: "8765", ADMIN_PIN: "", tab: "moms-plan", mpSubView: "plan", momSchedView: false,
    renderAll() { w.renders++; }, renderAllSoon() {}, gwShowToast: t => w.toasts.push(t), esc: s => String(s), mwBanner: () => "", mpSubnav: () => "", mpGoto(v) { c.mpSubView = v; },
    renderMomsPlan() {}, renderMPBudget(e) { e.innerHTML = "BUDGET"; }, renderDadsDay(e) { e.innerHTML = "DADSDAY"; }, areaOn: () => true, pageOn: () => true };
  c.window = c; vm.createContext(c);
  vm.runInContext("const ROSTER_DEF=[{id:'ann',name:'Ann',color:'#111'},{id:'bob',name:'Bob',color:'#222'}];", c);
  vm.runInContext(cut("KIDSDEV_START", "KIDSDEV_END") + cut("GIFTS_START", "GIFTS_END") + cut("GIFTS_DAD_START", "GIFTS_DAD_END") +
    SRC.slice(SRC.indexOf("const MP_BUDGET=["), SRC.indexOf("function mpEsaOpen()")), c);
  (files || []).forEach(f => vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8"), c));
  w.on = () => { LS.ha_kids_device = "1"; };
  return w;
}
const GIFTS = { occasions: { x: { name: "Christmas Zed", kind: "christmas", date: "2026-12-25" } }, people: { p1: { name: "Pretend Pal", group: "friends" } },
  items: { a: { occ: "x", pids: ["p1"], sec: "gifts", name: "Kite", status: "here", paid: 5 } }, give: { x: { p1: { sid: "s1" } } } };

console.log("\n# the switch");
{
  const w = world(), c = w.c;
  ok("off until she turns it on", c.kidsDevice() === false && /aria-checked="false"/.test(c.kidsDevCardHTML()));
  ok("the card says it hides things and isn't a lock", /It hides things on the screen\. It isn't a lock\./.test(c.kidsDevCardHTML()));
  w.mom = false; c.kidsDevTap(); ok("not in Mom mode: no card, and a tap does nothing", c.kidsDevice() === false && c.kidsDevCardHTML() === ""); w.mom = true;
  c.kidsDevTap(); ok("ON = one tap, kept on this device, screen redrawn", c.kidsDevice() === true && w.LS.ha_kids_device === "1" && w.renders === 1);
  const card = c.kidsDevCardHTML();
  ok("while on, the card says so, still says it isn't a lock, and never says gifts", /aria-checked="true"/.test(card) && /isn't a lock/.test(card) && !/gift|holiday|present/i.test(card));
  c.kidsDevTap(); ok("OFF asks for the code even in Mom mode", c.kidsDevice() === true && /kidsdev-pin/.test(w.nodes["kidsdev-wrap"].innerHTML));
  w.nodes["kidsdev-err"] = el(); w.nodes["kidsdev-pin"] = el();
  c.kidsDevCheck("432"); ok("three digits: waits", w.nodes["kidsdev-err"].textContent === "");
  c.kidsDevCheck("1111"); ok("a wrong code keeps it on", c.kidsDevice() === true && /didn't match/.test(w.nodes["kidsdev-err"].textContent));
  c.kidsDevCheck("8765"); ok("Dad's code keeps it on", c.kidsDevice() === true);
  c.kidsDevCheck("4321"); ok("Mom's code turns it off and closes the box", c.kidsDevice() === false && !("ha_kids_device" in w.LS) && w.nodes["kidsdev-wrap"].innerHTML === "");
  ok("no Firebase read or write", !w.writes.length && !w.reads.length && !/db\.ref|firebase\./.test(cut("KIDSDEV_START", "KIDSDEV_END")));
  w.full = true; c.kidsDevTap(); ok("storage full: it says the switch is still off", c.kidsDevice() === false && w.toasts.length === 1);
  w.full = false; w.renders = 0; w.win.storage({ key: "pretend:ha_kids_device" }); w.win.storage({ key: "other" }); ok("turned on in another tab: this one redraws", w.renders === 1);
  c.HA_HOUSEHOLD = true; ok("a home with no kids doesn't get the card", c.kidsDevCardHTML() === "");
  ok("Settings draws it", /pinHtml\+=\(typeof kidsDevCardHTML==='function'\)\?kidsDevCardHTML\(\)/.test(SRC));
}

console.log("\n# index.html: every way in");
{
  const w = world(), c = w.c, box = w.nodes.content;
  c.giftNowLines = () => [{ view: "wrap", occ: "x", text: "🎀 2 presents still to wrap" }];
  ok("off: Home Base has its line, the Budget row its Gifts tab, Schedule its People & dates", c.giftNowHTML().n === 1 && /Gifts/.test(c.mpBudgetRow("budget")) && /dates/.test(c.mpDatesPill()));
  w.LS.ha_mp_budget = "gifts"; ok("off: Budget reopens Gifts", vm.runInContext("mpBudgetLast()", c) === "gifts");
  c.giftDadFlagListen(); vm.runInContext("giftDadFlag={x:true}", c); ok("off: Dad's Day has his Gifts row", /Gifts/.test(c.giftDadEntryHTML()));
  w.on();
  ok("on: no line AND no count on Home Base", c.giftNowHTML().n === 0 && c.giftNowHTML().html === "");
  ok("on: no Gifts tab, ESA stays", !/ift/.test(c.mpBudgetRow("budget")) && /ESA/.test(c.mpBudgetRow("budget")));
  ok("on: Budget opens on the Overview", vm.runInContext("mpBudgetLast()", c) === "budget");
  ok("on: no People & dates", c.mpDatesPill() === "");
  c.mpSubView = "gifts"; c.renderMPGifts(box); ok("on: the Gifts page is the Budget page", box.innerHTML === "BUDGET" && c.mpSubView === "budget");
  ok("on: no row on Dad's Day", c.giftDadEntryHTML() === "");
  c.mpSubView = "dadgifts"; vm.runInContext("giftDadIn=true", c); ok("on: Dad's open page counts as shut", c.giftDadOpen() === false);
  c.renderDadGifts(box); ok("on: Dad's Gifts page is Dad's Day", box.innerHTML === "DADSDAY" && c.mpSubView === "dad");
  delete c.renderGifts; c._gfLoading = false; c.giftsLoad(); ok("on: gifts.js is never fetched", w.scripts.length === 0);
  delete w.LS.ha_kids_device; c.giftsLoad(); ok("off again: it loads", w.scripts.length === 1 && /gifts\.js/.test(w.scripts[0]));
  const bud = SRC.slice(SRC.indexOf("function renderMPBudget(el)"), SRC.indexOf("// 💰 ESA grant — esa.js's own balance"));
  ok("the Overview's Gifts card asks", /kidsDevice\(\)\)\)[^\n]*\n  h\+=card\('gifts'/.test(bud));
}

console.log("\n# gifts.js reads nothing while it is on");
{
  const w = world(["gifts.js"]), c = w.c; w.data = { gifts: GIFTS }; w.on();
  ok("Home Base's own question: no lines, nothing read", c.giftNowLines().length === 0 && w.reads.length === 0);
  w.nodes.content.innerHTML = "before"; c.renderGifts(w.nodes.content, ""); ok("its page draws nothing", w.nodes.content.innerHTML === "before" && w.reads.length === 0);
  ok("no marks for the calendar", Object.keys(c.gfPdCalMarks(2026, 12)).length === 0);
  delete w.LS.ha_kids_device;
  ok("off: the lines are there", c.giftNowLines().some(r => /to wrap/.test(r.text)) && w.reads.indexOf("gifts") >= 0);
  c.mpSubView = "gifts"; c.renderGifts(w.nodes.content, ""); ok("off: the page is there", /Christmas Zed/.test(w.nodes.content.innerHTML));
  c.kidsDevTap(); ok("turned on with gifts in memory: dropped, and the listener stops", Object.keys(c._gfTest.data()).length === 0 && w.offs.indexOf("gifts") >= 0 && c.giftNowLines().length === 0 && Object.keys(c.gfPdCalMarks(2026, 12)).length === 0);
  w.nodes.content.innerHTML = "other page"; c._gfTest.draw(); ok("a late redraw can't bring them back", w.nodes.content.innerHTML === "other page");
  ok("nothing written", w.writes.length === 0);
}

console.log("\n# Seasons & Events");
{
  const w = world(["seasons.js", "gifts.js"]), c = w.c; c.mpSubView = "seasons";
  w.data = { gifts: GIFTS, seasons: { list: { s1: { name: "Polar night", kind: "party", start: "2026-12-22", ts: 2 }, old: { name: "Christmas Before", kind: "holiday", closed: true, ts: 1 } }, ideas: { old: { i: { t: "Old lights" } } } } };
  c.renderSeasons(w.nodes.content, ""); let h = w.nodes.content.innerHTML;
  ok("off: 📜 Past and 🎁 Presents for", /📜 Past 1/.test(h) && /Presents for Pretend Pal/.test(h));
  c.snPick("old"); ok("off: a past plan opens", /Old lights/.test(w.nodes.content.innerHTML));
  c.kidsDevTap(); c.renderSeasons(w.nodes.content, ""); h = w.nodes.content.innerHTML;
  ok("on: no past plan, even the one that was open; the current plan is", !/📜|Christmas Before|Old lights/.test(h) && /Polar night/.test(h));
  ok("on: no presents line", !/Presents|Pretend Pal/.test(h));
  c.snEditSeason(); ok("on: no 🎁 box on an event", !/id="sn-gt"/.test(w.nodes.content.innerHTML)); c.snCancel();
  w.data = null; vm.runInContext("_snTest.setData({list:{old:{name:'Christmas Before',closed:true}}},{});_snTest.reset();", c); c.renderSeasons(w.nodes.content, "");
  ok("on, only past plans: the start card, not an old plan", !/Christmas Before/.test(w.nodes.content.innerHTML) && /Make one for a season/.test(w.nodes.content.innerHTML));
}

// (newer features come out first, as in the control chain)
ok("taken out for the control tests: no trace left, and every hook found", !/kidsDev|KIDSDEV/.test(require("./test_fixtures/kids_device_out.js").out(require("./test_fixtures/pin_hide_out.js").out(require("./test_fixtures/holiday_save_out.js").out(require("./test_fixtures/earned_checks_out.js").out(require("./test_fixtures/routine_my_day_out.js").out(require("./test_fixtures/console_same_out.js").out(require("./test_fixtures/quick_feedback_out.js").out(SRC)))))))));

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
