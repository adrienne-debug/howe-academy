// 🤝 FAMUSE — a family is close to its Claude limit: one row in Mom's Day ▸ Now
//   (her words 2026-12-27: "Can we also make alerts for me when they're getting close? So maybe I can extend it as well, because I want
//   the people to use the service, but I don't want them to abuse it"). Runs the REAL block over a stubbed fetch and pretend families.
//   · OFF unless this family's file names the service and the page: nothing drawn, nothing asked
//   · only with Mom mode on, signed in, and not in a dry run
//   · dollars and last names only; "Look ›" opens her families page; nothing here can add money
//   · asks at most every 30 minutes, redraws only when something changed, and a service that is down never breaks the page
//   run: node test_family_limit_alert.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("markers " + a); return src.slice(i, j); };
const CODE = cut("// FAMUSE_START", "// FAMUSE_END");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const settle = async () => { for (let i = 0; i < 6; i++) await new Promise(r => setTimeout(r, 0)); };
const CFG = { service: "https://svc.example.workers.dev/", page: "https://families.example.app" };
const BIRCH = { name: "Birch", level: "close", spentUsd: 4.9, limitUsd: 6 }, MAPLE = { name: "Maple", level: "reached", spentUsd: 3.02, limitUsd: 3 };
function world(o) {
  const w = { sent: [], redraws: 0, clock: 1e12, answer: { all: null, families: [BIRCH] } };
  const D = function () {}; D.now = () => w.clock;
  const c = { console, JSON, Object, Array, String, Number, Promise, Error, Date: D, tab: "moms-plan", window: { HA_FAMILY: { familyId: "x", claudeAlerts: CFG } }, momHere: () => true, _dryRun: () => false, _kiosk: () => false, _kioskR: () => false, _kioskD: () => false,
    haSvcUser: () => ({ getIdToken: async () => "tok" }), esc: s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"), renderAllSoon: () => { w.redraws++; },
    fetch: async (url, init) => { w.sent.push([url, init]); if (w.down) throw new TypeError("Failed to fetch"); return { ok: !w.no, status: w.no || 200, json: async () => w.answer }; } };
  Object.assign(c, o || {}); vm.createContext(c); vm.runInContext(CODE + "\nthis.again=()=>{_fuAt=0;};", c);
  w.c = c; w.draw = async () => { c.fuNowHTML(); await settle(); return c.fuNowHTML(); }; w.words = r => r.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(); return w;
}
(async () => {
  // off
  for (const [n, o] of [["no family file", { window: {} }], ["a file that says nothing about it", { window: { HA_FAMILY: {} } }], ["an address that isn't https", { window: { HA_FAMILY: { claudeAlerts: { service: "http://a.example", page: CFG.page } } } }],
    ["no page to open", { window: { HA_FAMILY: { claudeAlerts: { service: CFG.service } } } }], ["an address with code in it", { window: { HA_FAMILY: { claudeAlerts: { service: CFG.service, page: 'https://a.example/"onclick=x' } } } }],
    ["Mom mode off", { momHere: () => false }], ["a dry run", { _dryRun: () => true }], ["the kids' console", { _kiosk: () => true }], ["the lists console", { _kioskR: () => true }], ["Dad's console", { _kioskD: () => true }], ["not signed in", { haSvcUser: () => null }]]) {
    const w = world(o), r = await w.draw(); ok("nothing is drawn or asked: " + n, r.n === 0 && r.html === "" && w.sent.length === 0, r);
  }
  ok("no family file in the app turns it on", !/claudeAlerts/.test(fs.readFileSync(path.join(__dirname, "family-config.js"), "utf8")));
  // on
  let w = world(), r = await w.draw();
  ok("a family that is close is one row, with a button to look", r.n === 1 && w.words(r) === "🤝 Birch has used $4.90 of their $6 of Claude reading. Look ›", w.words(r));
  ok("Look opens her families page in a new tab", /<a href="https:\/\/families\.example\.app" target="_blank" rel="noopener"/.test(r.html));
  ok("it asked the service with this device's sign-in, and only looked", w.sent.length === 1 && w.sent[0][0] === "https://svc.example.workers.dev/v1/owner/alerts" && w.sent[0][1].headers.authorization === "Bearer tok" && !w.sent[0][1].method && !w.sent[0][1].body, w.sent);
  ok("the page is redrawn once, when the answer came", w.redraws === 1);
  await w.draw(); w.clock += 1799000; await w.draw(); ok("not asked again inside 30 minutes", w.sent.length === 1);
  w.clock += 2000; await w.draw(); ok("asked again after 30 minutes, and the same answer redraws nothing", w.sent.length === 2 && w.redraws === 1);
  ok("Look makes the next redraw ask again", /onclick="_fuAt=0"/.test(r.html)); w.c.again(); w.answer = { all: null, families: [] }; r = await w.draw(); ok("once she has answered, the row goes", r.n === 0 && w.redraws === 2);
  w = world(); w.answer = { all: { spentUsd: 24.5, limitUsd: 30, reached: false }, families: [MAPLE, BIRCH] }; r = await w.draw();
  ok("all families together, and a family that is paused", r.n === 3 && w.words(r) === "🤝 All families together have used $24.50 of $30 of Claude this month. 🤝 Maple used all $3 of their Claude reading, so it’s paused for them. 🤝 Birch has used $4.90 of their $6 of Claude reading. Look ›", w.words(r));
  w = world(); w.answer = { all: { spentUsd: 30.1, limitUsd: 30, reached: true }, families: [] }; r = await w.draw(); ok("the ceiling is reached", /used the \$30 of Claude for this month, so photo reading is paused/.test(w.words(r)), w.words(r));
  w = world(); w.answer = { all: null, families: [1, 2, 3, 4, 5, 6].map(i => ({ ...BIRCH, name: "F" + i })) }; r = await w.draw(); ok("many at once stay short", r.n === 5 && /2 more families are close too\./.test(w.words(r)), w.words(r));
  w = world(); w.answer = { all: null, families: [{ ...BIRCH, name: '<img src=x onerror=1>' }] }; r = await w.draw(); ok("a name is only ever text", !/<img/.test(r.html));
  // trouble
  w = world(); w.down = true; r = await w.draw(); ok("the service can't be reached: nothing drawn, no redraw, no error", r.n === 0 && w.redraws === 0);
  w = world(); w.no = 403; r = await w.draw(); ok("a sign-in the service doesn't list sees nothing", r.n === 0 && r.html === "");
  w = world(); w.answer = { families: "x" }; r = await w.draw(); ok("an answer that makes no sense draws nothing", r.n === 0);
  w = world({ tab: "today" }); await w.draw(); ok("another page on the screen is never redrawn for it", w.redraws === 0);
  ok("only Mom's Day draws it: not Dad's page, not a child's", (src.match(/[^\w]fuNowHTML\(\)/g) || []).length === 2 && !fs.readdirSync(__dirname).some(f => /\.js$/.test(f) && !/^test_/.test(f) && /fuNowHTML/.test(fs.readFileSync(path.join(__dirname, f), "utf8"))));
  // where it sits, and what it can't do
  const line = src.split("\n").filter(l => l.includes("fuNowHTML();")); ok("one line in Mom's Day ▸ Now, counted like the others", line.length === 1 && /nowN\+=_fu\.n/.test(line[0]) && src.indexOf(line[0]) > src.indexOf("function renderMomsDay(") && src.indexOf(line[0]) < src.indexOf("Nothing waiting on you right now"));
  ok("it touches no database and can't add money", !/db\.ref|\.update\(|\.set\(|\/extend|method:/.test(CODE));
  const F = require("./test_fixtures/fam_use_out.js"), o = F.out(src); ok("the fixture takes all of it out, once", !/FAMUSE|fuNowHTML/.test(o) && F.out(o) === o);
  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();
