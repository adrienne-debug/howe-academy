// UNITSMOMHOME — with the Mom switch on, the 📚 Units tab is always the Mom's Day page (her rule 2026-12-24: "moms day should have
// all mom settings mom mode should never be accessed anywhere else"). Nothing Mom does there is taken away: the tab is framed by
// Mom's Day however she reached it. With the switch off it is the plain page.   Run: node test_units_mom_home.js
//   1. index.html: one block; dated, her words; writes nothing; never through showTab; the fixture takes it out
//   2. Mom switch on, the tab by itself → framed       3. the switch turned off → plain again       4. kiosks, other tabs, set aside
//   5. the real tab, drawn by the whole app in the demo sandbox
"use strict";
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  \u2713 " + name); } else { fail++; console.log("  \u2717 " + name + (d !== undefined ? "  \u2192 " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const once = (s, a) => s.split(a).length === 2;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const A = "// UNITSMOMHOME_START", B = "// UNITSMOMHOME_END\n", BLK = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const line = (start) => { const i = HTML.indexOf(start); if (i < 0) throw new Error("missing " + start); return HTML.slice(i, HTML.indexOf("\n", i)); };

function boot(o) {
  o = o || {};
  const G = { draws: [], tabs: ["schedule", "units", "moms-plan"].map((t) => ({ dataset: { tab: t }, on: t === "units", classList: { toggle(c, v) { this._o.on = !!v; } } })) };
  G.tabs.forEach((b) => { b.classList._o = b; });
  const w = new Function("G", `
    let tab=${JSON.stringify(o.tab || "units")}, momModeActive=${!!o.mom}, momPinUnlocked=${!!o.mom}, adminPinUnlocked=false, mastAdminPinOk=false;
    const K=${JSON.stringify(o.kiosk || "")};
    function _kioskD(){ return K==="dad"; } function _kioskK(){ return K==="corner"; } function _kioskR(){ return K==="general"; } function _kiosk(){ return K==="play"; }
    ${line("var mdFrameTab=null")}
    mdFrameTab=${JSON.stringify(o.frame || null)};
    ${line("var _momSusp=null;")}
    ${line("function _momSuspend(){")}
    ${line("function _momResume(){")}
    ${line("function momHere(){")}
    ${line("function mdFrameOn(t){")}
    const document={ querySelectorAll(sel){ return sel===".nav-tab"?G.tabs:[]; } };
    function renderUnits(el){ G.draws.push({framed:mdFrameOn("units"),mom:momHere()}); el.innerHTML=(mdFrameOn("units")?"[Mom's Day banner + menu]":"")+"units page"+(momHere()?" + Mom controls":""); return "ret"; }
    ${BLK}
    return { draw:()=>{ const el={innerHTML:""}; const r=renderUnits(el); return [el.innerHTML,r]; }, frame:()=>mdFrameTab, mom:()=>momHere(),
      on:()=>{ momModeActive=true; }, off:()=>{ momModeActive=false; momPinUnlocked=false; }, go:(t,f)=>{ tab=t; mdFrameTab=f||null; }, suspend:()=>_momSuspend(), resume:()=>_momResume(), susp:()=>!!_momSusp };`)(G);
  w.G = G; w.lit = () => G.tabs.filter((b) => b.on).map((b) => b.dataset.tab).join(",");
  return w;
}

console.log("\n1. index.html");
{
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// NBMOMHOME_END\n" + A) > 0, "one UNITSMOMHOME block, right after the Notebook tab's");
  const SAID = BLK.replace(/\n\/\/ /g, " ");
  ok(/2026-12-24/.test(SAID) && /moms day should have all mom settings mom mode should never be accessed anywhere else/.test(SAID) && /can be taken access off and not shown/.test(SAID) && HTML.indexOf("\u{1F500}") < 0, "dated, with her rule and her go; no 🔀 in index.html");
  const C = code(BLK);
  ok(!/db\.ref|\.set\(|\.update\(|\.remove\(|setItem|localStorage|haMomOff|haMomOn|momModeActive|adminPinUnlocked|_momSuspend|_momResume|setTimeout|setInterval/.test(C), "writes nothing, stores nothing, never touches the Mom switch and never sets Mom mode aside");
  ok(!/showTab\(|mdFrameOpen\(|renderAll\(/.test(C), "never through showTab (which closes an open form) and no extra repaint");
  ok(!/alert\(|confirm\(|prompt\(/.test(C) && !/overflow(-y)?:\s*(auto|scroll)/.test(C) && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|dewalt|burris|howe)\b/i.test(C), "no dialog, no scrolling box, no child or family named");
  ok(/function mpSchoolFrame\(t\)\{\s*if\(!\(typeof mdFrameOn==="function"&&mdFrameOn\(t\)\)\) return '';/.test(HTML) && /const _fr=\(typeof mpSchoolFrame==="function"\)\?mpSchoolFrame\("units"\):'';/.test(HTML), "the Units tab draws Mom's Day's banner and menu whenever it is the framed tab (the app's own lines)");
  ok(/if\(!momHere\(\)\|\|_kioskD\(\)\|\|_kioskK\(\)\|\|_kioskR\(\)\|\|_kiosk\(\)\) return false;/.test(HTML) && /!_kioskD\(\)&&!_kioskK\(\)&&!_kioskR\(\)&&!_kiosk\(\)/.test(C), "the same kiosk links stand down as for Mom's Day's own frame");
  const FX = require("./test_fixtures/units_mom_home_out.js"), OUT = FX.out(HTML);
  ok(!/UNITSMOMHOME|umh[A-Z]/.test(OUT) && FX.out(OUT) === OUT && OUT.length === HTML.length - BLK.length && /^\d{4}-\d{2}-\d{2}[a-z]?$/.test(FX.controlChain), "the fixture takes the block out and nothing else; nothing outside names it; it is in the control chain");
}

console.log("\n2. Mom switch on, the tab by itself");
{
  const w = boot({ mom: true });
  const [h, r] = w.draw();
  ok(w.frame() === "units" && w.G.draws[0].framed === true && w.G.draws[0].mom === true, "the tab is drawn as the Mom's Day page");
  ok(h === "[Mom's Day banner + menu]units page + Mom controls" && r === "ret", "banner and menu on top, every Mom control still there, the drawer's own result passed on");
  ok(w.lit() === "moms-plan", "Mom's Day is the lit button on the top row");
  w.draw(); w.draw();
  ok(w.G.draws.length === 3 && w.G.draws.every((d) => d.framed && d.mom) && w.frame() === "units", "drawn again and again: the same");
  const f = boot({ mom: true, frame: "units" }); f.G.tabs.forEach((b) => { b.on = b.dataset.tab === "moms-plan"; });
  const [hf] = f.draw();
  ok(hf === h && f.lit() === "moms-plan", "opened from Mom's Day ▸ School ▸ Units: exactly as before");
}

console.log("\n3. the switch turned off, and on again");
{
  const w = boot({ mom: true }); w.draw(); w.off();
  const [h] = w.draw();
  ok(h === "units page" && w.frame() === null && w.lit() === "units", "switch off on the framed page: the plain page, Units lit again");
  w.draw();
  ok(w.frame() === null && w.G.draws[2].framed === false, "…and it stays plain");
  w.on();
  const [h2] = w.draw();
  ok(h2 === "[Mom's Day banner + menu]units page + Mom controls" && w.lit() === "moms-plan", "switch on again while the tab is open: the Mom's Day page, with no tab tap");
  const k = boot({ mom: false }); const [hk] = k.draw();
  ok(hk === "units page" && k.frame() === null && k.lit() === "units", "a child with the switch off: the plain page, as it always was");
}

console.log("\n4. the other cases");
{
  for (const kiosk of ["dad", "corner", "general", "play"]) {
    const w = boot({ mom: true, kiosk }); w.draw();
    ok(w.frame() === null && w.lit() === "units", "the " + kiosk + " link is left alone");
  }
  const o = boot({ mom: true, tab: "mastery" }); o.draw();
  ok(o.frame() === null, "a draw asked for while another tab is showing is not touched");
  const s = boot({ mom: true }); s.suspend(); s.draw();
  ok(s.frame() === null && s.susp() === true, "Mom mode set aside by another page's draw: left alone");
  const s2 = boot({ mom: true, frame: "units" }); s2.suspend(); s2.draw();
  ok(s2.frame() === "units", "…and a framed page is not un-framed because Mom mode is only set aside");
  const m = boot({ mom: true, tab: "units", frame: "mastery" }); m.draw();
  ok(m.frame() === "units", "a stale mark from another framed tab is replaced");
}

(async function real() {
  console.log("\n5. the real Units tab in the demo sandbox");
  const vm = require("vm");
  const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
  const FX = JSON.parse(fs.readFileSync(path.join(__dirname, "test_fixtures", "living_demo_family.json"), "utf8"));
  const clock = S.makeClock(Date.parse("2026-12-04T19:00:00-05:00")); clock.boot = clock.now;
  const sched = S.makeScheduler(clock), db = S.makeDb({}, clock, sched);
  const dev = S.bootDevice({ name: "A", dev: "devA", clock, sched, db, indexPath: path.join(__dirname, "index.html"), family: FX.family });
  const run = (e) => vm.runInContext(e, dev.ctx);
  await sched.drain();
  const w0 = db.writesSince(0).length;
  const draw = () => { const el = { innerHTML: "" }; run("renderUnits")(el); return el.innerHTML; };
  run('tab="units"; mdFrameTab=null; unitOpenId=null;');
  const kid = draw();
  ok(run("mdFrameTab") === null && kid.indexOf('id="mp-school-row"') < 0 && kid.length > 200, "switch off: the plain Units page, no Mom's Day menu");
  dev.momOn();
  const mom = draw();
  ok(run("mdFrameTab") === "units" && run('mdFrameOn("units")') === true, "switch on: the tab is now the Mom's Day page");
  ok(mom.indexOf('id="mp-school-row"') > 0 && mom.indexOf("mp-school-row") < mom.length / 2 && mom.length > kid.length, "…Mom's Day's School menu is drawn on top, and the page has more on it than the child's");
  run('mdFrameTab="units"');
  ok(draw() === mom, "…byte for byte the page Mom's Day ▸ School ▸ Units draws");
  ok(run("momHere()") === true && run("!!_momSusp") === false && db.writesSince(0).length === w0, "the Mom switch is as it was, and nothing was written to the database");
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.log("  \u2717 the sandbox part threw  \u2192 " + (e && e.stack || e)); process.exit(1); });
