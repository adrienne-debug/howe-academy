// 🔁 RLREDRAW — a chore/routine check-off made on one device (the tablet) shows on every other open device without a reload
// (her yes 2026-12-05: "Yes, fix it"). The RLWIN listener on routineLog/<kid>/<wk> already updated routineLog when a
// check-off arrived, but never asked for a redraw, so another open screen kept the old picture until something else
// repainted. Now the same listener asks the existing 80 ms combined redraw (renderAllSoon): a burst of check-offs → ONE
// redraw. No new listener.
// The test slices the real RLWIN block out of index.html, fakes db.ref().on and renderAllSoon, fires a value change and
// checks a redraw was asked for. CONTROL: the same checks over this tree's index.html with the fix taken back out (built in
// memory by reversing the patch) must FAIL — so the test proves the fix, not just the stub.
// Run: node test_rl_redraw.js
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(name, cond, d) { if (cond) { pass++; console.log("  ok  - " + name); } else { fail++; console.log("  FAIL- " + name + (d !== undefined ? "  → " + d : "")); } }

const FIXED = 'if(typeof _hhLogCache!=="undefined") _hhLogCache=null; if(typeof renderAllSoon==="function") renderAllSoon(); });';
const cut = (src, a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("missing " + a); return src.slice(i, j); };

// Runs the RLWIN block from `src` in a tiny world; returns what happened.
function run(src) {
  const BLOCK = cut(src, "// RLWIN_START", "// RLWIN_END");
  const G = { on: [], cbs: {}, soon: 0, renders: 0 };
  const db = { ref(p) { const r = { on(ev, cb) { G.on.push(p + "|" + ev); G.cbs[p] = cb; }, off() {}, once() { return new Promise(() => {}); } }; return r; } };
  const api = new Function("G", "db", `
    const ROSTER=["kidA","kidB"]; function activeWk(){ return "week30"; }
    let routineLog={}; let _hhLogCache={old:1};
    function renderAll(){ G.renders++; }
    function renderAllSoon(){ G.soon++; }
    ${BLOCK}
    return { rlWindowAttach, get log(){ return routineLog; }, get cache(){ return _hhLogCache; } };`)(G, db);
  api.rlWindowAttach("week30");
  const listeners = G.on.length;
  const p = "routineLog/kidB/week30";
  const before = G.soon;
  if (G.cbs[p]) G.cbs[p]({ val: () => ({ tuesday: { k9: { act: "on", label: "Make bed", slot: "chores" } } }) });
  return { G, api, listeners, asked: G.soon - before, filled: !!(api.log.kidB && api.log.kidB.week30 && api.log.kidB.week30.tuesday.k9), cacheCleared: api.cache === null };
}

function checks(src, tag) {
  const r = run(src), res = [];
  res.push([tag + "a check-off arriving from another device fills routineLog", r.filled]);
  res.push([tag + "…clears the Household count cache", r.cacheCleared]);
  res.push([tag + "…and asks for a redraw", r.asked === 1, r.asked]);
  res.push([tag + "…the combined one (renderAllSoon), never an instant renderAll", r.G.renders === 0, r.G.renders]);
  // a burst: every arrival asks the coalescer; the coalescer (tested in test_render_soon.js) makes it one paint
  const p = "routineLog/kidA/week29", b = r.G.soon;
  for (let i = 0; i < 5; i++) r.G.cbs[p]({ val: () => ({ monday: { ["k" + i]: { act: "on" } } }) });
  res.push([tag + "a burst of 5 arrivals asks the combined redraw each time (no instant paints)", r.G.soon - b === 5 && r.G.renders === 0, [r.G.soon - b, r.G.renders]]);
  r.G.cbs["routineLog/kidB/week30"]({ val: () => null });
  res.push([tag + "an emptied week clears and still asks for a redraw", !r.api.log.kidB.week30 && r.G.soon - b === 6]);
  res.push([tag + "no new listener: still 2 kids × 2 weeks = 4", r.listeners === 4, r.listeners]);
  return res;
}

console.log("wiring");
ok("RLWIN block present once", html.indexOf("// RLWIN_START") > 0 && html.indexOf("// RLWIN_START", html.indexOf("// RLWIN_START") + 1) < 0);
ok("the fix is in the RLWIN listener, exactly once", html.split(FIXED).length === 2 && cut(html, "// RLWIN_START", "// RLWIN_END").indexOf(FIXED) > 0);
ok("RLWIN still has exactly one .on( site (no new listener)", (cut(html, "// RLWIN_START", "// RLWIN_END").match(/\.on\(/g) || []).length === 1);

console.log("this tree");
checks(html, "").forEach(([n, c, d]) => ok(n, c, d));

console.log("CONTROL: the same tree with the fix taken back out must fail");
const RLR = require(path.join(__dirname, "test_fixtures", "rl_redraw_out.js"));
const reverted = RLR.out(html);   // the exact line as it was before the fix
ok("control built (fix removed in memory)", reverted !== html && reverted.indexOf(FIXED) < 0 && reverted.split(RLR.OLD).length === 2 && reverted.indexOf("RLREDRAW") < 0);
const ctl = checks(reverted, "[control] ");
const ctlFailed = ctl.filter(([, c]) => !c).map(([n]) => n);
ok("control: without the fix, a check-off from another device asks for NO redraw", ctlFailed.some(n => /asks for a redraw/.test(n)), ctlFailed.join(" | "));
ok("control: only the redraw checks fail (the rest of RLWIN is unchanged)", ctlFailed.length > 0 && ctlFailed.every(n => /redraw/.test(n)), ctlFailed.join(" | "));

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
