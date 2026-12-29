/*
 * Node tests — 👨 MOMDAD (her ask 2026-12-28): a "Dad's day" button beside "My day" on Mom's Day. One tap shows Dad's own card in the same
 * place, one tap goes back. Mom's own card, and every page without the button, stay as they were.
 *   run:  node test_mom_dad_day.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const before = require("./test_fixtures/mom_dad_out.js").out(src);
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log("  ok  - " + name); } else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  (" + JSON.stringify(extra).slice(0, 500) + ")" : "")); } }
function fn(name, text) { text = text || src; const i = text.indexOf("function " + name + "("); let d = 0;
  for (let k = text.indexOf("{", i); k < text.length; k++) { if (text[k] === "{") d++; else if (text[k] === "}" && --d === 0) return text.slice(i, k + 1); } }
const slice = n => src.slice(src.indexOf("// " + n + "_START"), src.indexOf("// " + n + "_END"));
const text = h => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const ISO = "2026-12-08";

function world(o) {
  o = Object.assign({ mom: true, kiosk: false, area: true, name: "Dad", sched: [], done: ["a"] }, o);
  const lists = { dad: { a: ["Trash", "morning"], b: ["Mail", "afternoon"], c: ["Filter", ""] }, mom: { m: ["Plan dinner", "morning"] } };
  if (o.empty) lists.dad = {};
  const mk = who => { const L = {}; Object.keys(lists[who]).forEach((k, i) => { L[k] = { label: lists[who][k][0], slot: lists[who][k][1], cad: "daily", ts: i }; });
    return { dad: who === "dad", list: L, due: () => Object.keys(L), doneOn: (iso, id) => o.done.indexOf(id) >= 0, tog: who === "dad" ? "dcToggle" : "mcToggle", hd: "#000", manageFn: who === "dad" ? "ddToggleManage" : "mcToggleManage",
      todoData: {}, todoInp: who + "-todo", todoAdd: who + "Add", emptySlot: sl => "", addRow: () => "", shop: () => "" }; };
  const jump = { scrollLeft: 70 };
  const ctx = { console, Object, String, Math, JSON, Date, paints: 0, jumps: [], jump, iso: ISO, document: { getElementById: id => id === "mp-jump" ? jump : {} }, renderMomsPlan: () => { ctx.paints++; jump.scrollLeft = 0; ctx.run("momDadLeft()"); },
    esc: s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"), cadLabel: c => c, kitSettings: {}, laundryData: {}, MC_SLOTS: { morning: { ic: "☀️", nm: "Morning" }, afternoon: { ic: "🌤", nm: "Afternoon" }, night: { ic: "🌙", nm: "Night" } },
    MC_SLOT_ORDER: ["morning", "afternoon", "night"], tdRunning: () => [], mdMine: who => mk(who === "dad" ? "dad" : "mom"), momHere: () => o.mom, _kioskD: () => o.kiosk, areaOn: k => k !== "dad" || o.area,
    hhWhoName: () => o.name, mcDoneOn: (iso, id) => o.done.indexOf(id) >= 0, _todayStr: () => ctx.iso, ssJumpTo: id => ctx.jumps.push(id), dadSchedItems: () => o.sched, calEventsOn: () => [], fromMin: m => m + " min", ssIsDefault: () => true, _ssCan: () => true, navBarsShow: () => ({ "mp-jump": true }) };
  vm.createContext(ctx);
  vm.runInContext("let mpSubView='plan', mpSlot='morning';\n" + ["mpSlotAuto", "mpSlotNow", "mcSlotOf", "_mcRow", "momDayStripHTML", "dadSchedHTML", "ssJumpHTML"].map(n => fn(n)).join("\n") + "\n" + slice("DADOPEN") + "\n" + slice("MOMDAD"), ctx);
  ctx.run = e => vm.runInContext(e, ctx); ctx.card = () => ctx.run("momDayStripHTML(iso,'tuesday')"); ctx.plain = who => ctx.run("momDadCard0(iso,'tuesday'" + (who ? ",'" + who + "'" : "") + ")");
  ctx.row = who => ctx.run("ssJumpHTML('" + (who || "mom") + "',[{id:'now',label:'Now'},{id:'myday',label:'🏡 My day'},{id:'kids',label:'Kids'}])");
  return ctx;
}
const btn = (h, t) => (h.match(/<button onclick="momDadSet\([^]*?<\/button>/g) || []).filter(x => x.includes(t))[0] || "";

console.log("The two buttons");
{
  const w = world(), h = w.card();
  ok("Mom's card opens on her own day, with both buttons in its header", /Plan dinner/.test(h) && !/Trash/.test(h) && /aria-pressed="true"/.test(btn(h, "My day")) && /aria-pressed="false"/.test(btn(h, "Dad’s day")));
  ok("the count is the one on his 📋 Today chip", /1\/2/.test(btn(h, "Dad’s day")) && /📋 Today 1\/2/.test(text(w.plain("dad"))), btn(h, "Dad’s day"));
  ok("her ✎ Edit is still there", /mcToggleManage\(\)/.test(h));
  w.run("momDadSet(true)"); const d = w.card();
  ok("one tap shows his list in its place", w.paints === 1 && /Trash/.test(d) && /Mail/.test(d) && !/Plan dinner/.test(d) && /aria-pressed="true"/.test(btn(d, "Dad’s day")));
  ok("a tick there is his own tick", /dcToggle\('b'\)/.test(d) && !/mcToggle/.test(d));
  ok("Open page › stands where ✎ Edit was", /mpGoto\('dad'\)[^]*Open page/.test(d) && !/ddToggleManage/.test(d));
  ok("the box says whose list it adds to", /Add to Dad’s list…/.test(d));
  w.run("momDadSet(false)"); ok("one tap goes back to hers", /Plan dinner/.test(w.card()) && !/Trash/.test(w.card()));
  ok("no jobs of his: no count", !/\d\/\d/.test(btn(world({ empty: true }).card(), "Dad’s day")));
}
console.log("His schedule under it");
{
  const w = world({ sched: [{ m: 990, o: 0, html: "Start Towels" }] }); ok("not on her own day", !/Start Towels/.test(w.card()));
  w.run("momDadSet(true)"); ok("on his, titled as his", /Dad’s schedule today/.test(w.card()) && /Start Towels/.test(w.card()) && !/My schedule today/.test(w.card()));
  const e = world(); e.run("momDadSet(true)"); ok("nothing on it: no empty card", !/schedule today/.test(e.card()));
  ok("his own page still says My schedule today, empty or not", /My schedule today/.test(e.run("dadSchedHTML('tuesday')")) && /Nothing on the clock/.test(e.run("dadSchedHTML('tuesday')")));
}
console.log("The row pinned at the top");
{
  const w = world(), r = w.row();
  ok("Dad's day comes right after My day", /My day<\/button><button class="ss-jb" onclick="momDadGo\(true\)">👨 Dad’s day<\/button><button[^>]*>Kids/.test(r), r);
  w.run("momDadGo(true)"); ok("a tap opens his day, goes to it, and leaves the row where it was", /Trash/.test(w.card()) && w.jumps.join() === "myday" && w.jump.scrollLeft === 70);
  w.run("momDadGo(true)"); ok("a second tap only goes there", w.paints === 1 && w.jumps.length === 2);
  w.run("momDadGo(false)"); ok("My day there is her own day", /Plan dinner/.test(w.card()));
  ok("his page's row has no such button", !/momDad/.test(w.row("dad")));
}
console.log("Back on her own day by itself");
{
  const w = world(); w.run("momDadSet(true)"); w.run("mpSubView='house';momDadLeft();mpSubView='plan'"); ok("after another page of Mom's Day", /Plan dinner/.test(w.card()));
  w.run("momDadSet(true)"); w.run("momDadOff()"); ok("after another tab (showTab calls it)", /Plan dinner/.test(w.card()) && /if\(t!=="moms-plan"&&typeof momDadOff==="function"\) momDadOff\(\);/.test(fn("showTab")));
  w.run("momDadSet(true)"); w.iso = "2026-12-09"; ok("the next morning", /Plan dinner/.test(w.card()));
}
console.log("Who sees it");
for (const [n, o] of [["the Dad's Day area switched off", { area: false }], ["his own link", { kiosk: true }], ["Mom mode off", { mom: false }]]) {
  const w = world(o); w.run("momDadDay=iso"); ok(n + ": her card exactly as before, no button in the row", w.card() === w.plain() && !/momDad/.test(w.row())); }
{ const w = world({ name: "Chris <3" }); w.run("momDadSet(true)"); ok("the family's own name, made safe", /Chris &lt;3’s day/.test(w.card()) && /Chris &lt;3’s day/.test(w.row()) && !/Chris <3/.test(w.card())); }
console.log("Nothing else moves");
ok("his own page draws his card straight, no buttons", (() => { const w = world(); return w.run("momDayStripHTML(iso,'tuesday','dad')") === w.plain("dad"); })());
ok("the card itself is not changed", fn("momDayStripHTML") === fn("momDayStripHTML", before));
ok("nothing new is saved", !/\bdb\b|HA_LS|localStorage|setTimeout|setInterval/.test(slice("MOMDAD")));
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
