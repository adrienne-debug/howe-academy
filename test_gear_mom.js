// GEARMOM — ⚙️ the gear shows only while the Mom switch is on, and Upload Curriculum only inside Mom's Day (her rule 2026-12-24:
// "moms day should have all mom settings mom mode should never be accessed anywhere else").   Run: node test_gear_mom.js
//   1. index.html: one block; dated, her words; writes nothing; the fixture takes it out
//   2. the gear: hidden with the switch off, shown with it on; a tap with the switch off opens nothing
//   3. the upload row: only inside Mom's Day; a note with "Open Mom's Day" elsewhere
//   4. every paint re-decides it (navBarsApply), and the old toggles still run underneath
"use strict";
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  \u2713 " + name); } else { fail++; console.log("  \u2717 " + name + (d !== undefined ? "  \u2192 " + JSON.stringify(d).slice(0, 600) : "")); } }
const once = (s, a) => s.split(a).length === 2;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const A = "// GEARMOM_START", B = "// GEARMOM_END\n", BLK = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);

function boot(o) {
  o = o || {};
  const mk = (id) => ({ id, style: { display: "" }, className: "", innerHTML: "", parentNode: null, kids: [],
    insertBefore(n, ref) { n.parentNode = this; this.kids.splice(this.kids.indexOf(ref), 0, n); G.byId[n.id] = n; } });
  const G = { byId: {}, bars: 0, toggles: 0, shown: [] };
  const panel = mk("admin-panel"), btn = mk("admin-btn"), row = mk("upload-row"), inp = mk("xlsx-input");
  inp.parentNode = row; row.parentNode = panel; panel.kids = [row];
  if (o.open) panel.style.display = "block";
  [panel, btn, inp].forEach((e) => { G.byId[e.id] = e; });
  if (o.noPanel) { delete G.byId["admin-panel"]; delete G.byId["xlsx-input"]; }
  const w = new Function("G", "mk", `
    let tab=${JSON.stringify(o.tab || "schedule")}, momSchedView=${!!o.momSched}, momOn=${!!o.mom};
    var mdFrameTab=${JSON.stringify(o.frame || null)};
    let susp=false; function momHere(){ return momOn&&!susp; } function momHereReal(){ return momOn; }
    const document={ getElementById(id){ return G.byId[id]||null; }, createElement(){ return mk(""); } };
    function showTab(t){ G.shown.push(t); tab=t; mdFrameTab=null; navBarsApply(); }
    function navBarsApply(){ G.bars++; return "bars"; }
    function toggleAdmin(){ G.toggles++; const p=document.getElementById("admin-panel"); p.style.display=p.style.display==="block"?"none":"block"; return "tog"; }
    ${BLK}
    return { paint:()=>navBarsApply(), tap:()=>toggleAdmin(), go:()=>gearMomGo(), inDay:()=>gearMomIn(),
      set:(k,v)=>{ if(k==="mom") momOn=v; if(k==="susp") susp=v; if(k==="tab") tab=v; if(k==="frame") mdFrameTab=v; if(k==="momSched") momSchedView=v; } };`)(G, mk);
  w.G = G; w.btn = btn; w.panel = panel; w.row = row; w.note = () => G.byId["gear-mom-note"];
  return w;
}

console.log("\n1. index.html");
{
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// GEARFIRSTTAP_END\n" + A) > 0, "one GEARMOM block, right after the gear's first-tap fix");
  const SAID = BLK.replace(/\n\/\/ /g, " ");
  ok(/2026-12-24/.test(SAID) && /moms day should have all mom settings mom mode should never be accessed anywhere else/.test(SAID) && /can be taken access off and not shown/.test(SAID) && HTML.indexOf("\u{1F500}") < 0, "dated, with her rule and her go; no 🔀 in index.html");
  const C = code(BLK);
  ok(!/db\.ref|\bdb\b|\.set\(|\.update\(|\.remove\(|setItem|localStorage|HA_LS|haMomOff|haMomOn|momModeActive|adminPinUnlocked|setTimeout|setInterval/.test(C), "writes nothing, stores nothing, never touches the Mom switch");
  ok(!/alert\(|confirm\(|prompt\(/.test(C) && !/overflow(-y)?:\s*(auto|scroll)/.test(C) && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|dewalt|burris|howe)\b/i.test(C), "no dialog, no scrolling box, no child or family named");
  ok(/<button id="admin-btn" onclick="toggleAdmin\(\)">/.test(HTML) && /<input type="file" id="xlsx-input" accept="\.xlsx,\.xls"\/>\s*\n\s*<button class="btn-p" onclick="uploadCurriculum\(\)">Upload Curriculum<\/button>\s*\n\s*<button class="btn-s" onclick="downloadCurrTemplate\(\)">Download Template<\/button>/.test(HTML), "the gear and the upload row are the page's own, found by the ids the block reads");
  ok(/^function navBarsApply\(\)\{/m.test(HTML) && /\n  navBarsApply\(\);   \/\/ NAVBARS:/.test(HTML), "every paint goes through navBarsApply (the app's own line)");
  ok(/if\(!momHere\(\)\)\{msg\.textContent="Enter Mom PIN first/.test(HTML), "Upload Curriculum's own Mom check is still there underneath");
  const FX = require("./test_fixtures/gear_mom_out.js"), OUT = FX.out(HTML);
  ok(!/GEARMOM|gearMom|gear-mom/.test(OUT) && FX.out(OUT) === OUT && OUT.length === HTML.length - BLK.length && /^\d{4}-\d{2}-\d{2}[a-z]?$/.test(FX.controlChain), "the fixture takes the block out and nothing else; nothing outside names it; it is in the control chain");
  const ids = fs.readdirSync(path.join(__dirname, "test_fixtures")).filter((f) => /_out\.js$/.test(f)).map((f) => { try { return require("./test_fixtures/" + f).controlChain; } catch (e) { return null; } });
  ok(ids.filter((x) => x === FX.controlChain).length === 1, "its control-chain id is its own", FX.controlChain);
}

console.log("\n2. the gear");
{
  const k = boot({ mom: false }); k.paint();
  ok(k.btn.style.display === "none", "Mom switch off: the gear is not shown");
  ok(k.tap() === undefined && k.G.toggles === 0 && k.panel.style.display !== "block", "…and a tap that still reaches it opens nothing");
  const m = boot({ mom: true }); m.paint();
  ok(m.btn.style.display === "", "Mom switch on: the gear shows (the style sheet's kiosk rules still decide on a kiosk link)");
  ok(m.tap() === "tog" && m.G.toggles === 1 && m.panel.style.display === "block", "…and a tap opens the panel through the old toggle");
  ok(m.tap() === "tog" && m.panel.style.display === "none", "…and closes it again");
  const o = boot({ mom: true, open: true }); o.set("mom", false); o.paint();
  ok(o.panel.style.display === "none" && o.btn.style.display === "none", "the switch turned off with the panel open: the panel closes and the gear goes");
  o.set("mom", true); o.paint();
  ok(o.btn.style.display === "" && o.panel.style.display === "none", "switch on again: the gear is back, the panel stays closed");
}

{
  const s = boot({ mom: true }); s.set("susp", true); s.paint();
  ok(s.btn.style.display === "" && s.tap() === "tog", "Mom mode only set aside while the plain Schedule draws: the gear stays and still opens");
}

console.log("\n3. the upload row");
{
  const s = boot({ mom: true, tab: "schedule" }); s.paint();
  ok(s.row.style.display === "none" && s.note() && s.note().style.display === "" && /Upload Curriculum is in Mom\u2019s Day/.test(s.note().innerHTML) && /onclick="gearMomGo\(\)"/.test(s.note().innerHTML), "on the plain Schedule: the upload row is hidden, one line and an Open Mom's Day button stand in");
  ok(s.panel.kids.indexOf(s.note()) === s.panel.kids.indexOf(s.row) - 1, "the note sits where the row is");
  s.paint(); s.paint();
  ok(s.panel.kids.length === 2, "painted again and again: still one note");
  for (const [name, o] of [["Mom's Day", { tab: "moms-plan" }], ["Mom's Day ▸ Schedule", { tab: "schedule", momSched: true }], ["a page Mom's Day frames", { tab: "mastery", frame: "mastery" }]]) {
    const w = boot(Object.assign({ mom: true }, o)); w.paint();
    ok(w.inDay() === true && w.row.style.display === "" && w.note().style.display === "none", "inside " + name + ": the upload row shows, no note");
  }
  const st = boot({ mom: true, tab: "units", frame: "mastery" }); st.paint();
  ok(st.inDay() === false && st.row.style.display === "none", "a stale frame mark for another tab does not count as Mom's Day");
  const g = boot({ mom: true, tab: "schedule", open: true }); g.paint(); g.go();
  ok(g.G.shown.join() === "moms-plan" && g.panel.style.display === "none" && g.row.style.display === "" && g.note().style.display === "none", "Open Mom's Day: the panel closes, Mom's Day opens, and there the row shows");
  const kd = boot({ mom: false, tab: "moms-plan" }); kd.paint();
  ok(kd.inDay() === false && kd.row.style.display === "none", "with the switch off nothing counts as inside Mom's Day");
}

console.log("\n4. the hooks");
{
  const w = boot({ mom: true });
  ok(w.paint() === "bars" && w.G.bars === 1, "navBarsApply still runs and its result is passed on");
  const n = boot({ mom: true, noPanel: true });
  let threw = false; try { n.paint(); n.tap; } catch (e) { threw = true; }
  ok(!threw && n.btn.style.display === "", "a page with no panel (a test page) is left alone without an error");
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
