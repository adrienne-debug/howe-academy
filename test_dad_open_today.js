/*
 * Node tests — 📋 DADOPEN (piece 2 of her "Dad's page plan", 2026-12-26): Dad's 🏡 My day opens on everything still open today, at any
 * hour. Mom's card must not change.
 *   run:  node test_dad_open_today.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const before = require("./test_fixtures/dad_open_out.js").out(src);
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log("  ok  - " + name); } else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  (" + JSON.stringify(extra).slice(0, 400) + ")" : "")); } }
function fn(text, name) { const i = text.indexOf("function " + name + "("); let d = 0;
  for (let k = text.indexOf("{", i); k < text.length; k++) { if (text[k] === "{") d++; else if (text[k] === "}" && --d === 0) return text.slice(i, k + 1); } }
const text = h => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const ISO = "2026-12-08", CH = { a: ["Trash", "morning"], b: ["Dog", "morning"], c: ["Mail", "afternoon"], d: ["Lock up", "night"], e: ["Filter", ""] };

function world(o, code) {
  code = code || src; o = Object.assign({ done: [], hour: 18, line: {} }, o);
  const list = {}; Object.keys(o.chores || CH).forEach((k, i) => { list[k] = { label: (o.chores || CH)[k][0], slot: (o.chores || CH)[k][1], cad: "daily", ts: i }; });
  const ctx = { console, Object, String, Math, JSON, paints: 0, Date: class extends Date { getHours() { return o.hour; } },
    document: { getElementById: () => ({}) }, renderMomsPlan: () => { ctx.paints++; }, esc: s => String(s), cadLabel: c => c, kitSettings: {}, laundryData: {},
    MC_SLOTS: { morning: { ic: "☀️", nm: "Morning" }, afternoon: { ic: "🌤", nm: "Afternoon" }, night: { ic: "🌙", nm: "Night" } }, MC_SLOT_ORDER: ["morning", "afternoon", "night"], tdRunning: () => [],
    mcDoneOn: (iso, id) => o.done.indexOf(id) >= 0, llToday: () => o.lineDay || ISO, llParentRows: (who, sl) => o.line[who + ":" + sl] || [], llParentRowHTML: (r, who) => "<p>[line " + who + "] " + r.label + "</p>",
    mdMine: who => ({ dad: who === "dad", list, due: () => Object.keys(list), doneOn: (iso, id) => o.done.indexOf(id) >= 0, tog: who === "dad" ? "dcToggle" : "mcToggle", hd: "#000", manageFn: "x", todoData: {}, todoInp: "i", todoAdd: "a", emptySlot: sl => "Nothing set for " + sl, addRow: () => "", shop: () => "" }) };
  vm.createContext(ctx);
  const block = code.indexOf("// DADOPEN_START") < 0 ? "" : code.slice(code.indexOf("// DADOPEN_START"), code.indexOf("// DADOPEN_END"));
  vm.runInContext("let mpSlot=" + JSON.stringify(o.momPick || null) + ";\n" + ["mpSlotAuto", "mpSlotNow", "mcSlotOf", "_mcRow", "momDayStripHTML"].map(n => fn(code, n)).join("\n") + "\n" + block, ctx);
  ctx.run = e => vm.runInContext(e, ctx); ctx.html = who => ctx.run("momDayStripHTML('" + ISO + "','tuesday'," + JSON.stringify(who) + ")");
  return ctx;
}

console.log("Everything still open");
{
  const names = ["Trash", "Dog", "Mail", "Lock up"];
  ok("6:30 PM: morning, afternoon and night jobs all show with no tap", names.every(n => text(world({}).html("dad")).includes(n)));
  ok("the same at 8 AM and 2 PM", [8, 14].every(h => names.every(n => text(world({ hour: h }).html("dad")).includes(n))));
  const t = text(world({ done: ["b"] }).html("dad"));
  ok("a done job moves under Done, after every open one, and is still there to un-tick", t.indexOf("Done · 1") > t.indexOf("Lock up") && t.indexOf("Dog") > t.indexOf("Done · 1"), t);
  ok("the Today chip counts them all", /📋 Today 1\/4/.test(t), t);
  ok("each job is drawn once in the card", names.concat("Filter").every(n => t.split(n).length === 2), t);
  ok("a tick is still his own tick", /dcToggle\('a'\)/.test(world({}).html("dad")));
  ok("all done says so", /All done for today/.test(text(world({ done: ["a", "b", "c", "d"] }).html("dad"))));
  ok("no timed jobs: a plain line, never All done", (() => { const x = text(world({ chores: { e: ["Filter", ""] } }).html("dad")); return /Nothing with a time of day today/.test(x) && !/All done/.test(x) && /Filter/.test(x); })());
}
console.log("His laundry line rows");
{
  const line = { "dad:afternoon": [{ label: "Fold Towels", done: false }], "dad:morning": [{ label: "Start Sheets", done: true }], "mom:afternoon": [{ label: "HERS", done: false }] };
  const t = text(world({ line }).html("dad"));
  ok("a load to fold shows in the evening, a started one under Done, Mom's never", t.indexOf("Fold Towels") > 0 && t.indexOf("Start Sheets") > t.indexOf("Done · 1") && !/HERS/.test(t) && /Today 1\/6/.test(t), t);
  ok("only on today's list", !/Fold Towels/.test(text(world({ line, lineDay: "2026-12-07" }).html("dad"))));
}
console.log("The time-of-day chips");
{
  const w = world({}); w.run("dadSlotSet('morning')"); const t = text(w.html("dad"));
  ok("☀️ Morning shows the morning list alone", w.paints === 1 && /Trash/.test(t) && !/Lock up/.test(t));
  w.run("dadSlotSet('morning')"); ok("a second tap goes back to Today", /Lock up/.test(text(w.html("dad"))));
  w.run("dadSlotSet('night')"); w.run("dadSlotSet('')"); ok("so does the 📋 Today chip", /Trash/.test(text(w.html("dad"))));
  ok("a chip Mom tapped on her card never narrows his", /Lock up/.test(text(world({ momPick: "morning" }).html("dad"))));
}
console.log("Mom's card");
ok("the same bytes as before at every hour and pick", [8, 14, 18].every(hour => [null, "morning", "night"].every(momPick => { const o = { hour, momPick, done: ["a"] }; const a = world(o).html(), b = world(o, before).html(); return a.length > 500 && a === b; })));
ok("nothing new is saved", !/\bdb\.|HA_LS|setTimeout|setInterval/.test(src.slice(src.indexOf("// DADOPEN_START"), src.indexOf("// DADOPEN_END"))));
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
