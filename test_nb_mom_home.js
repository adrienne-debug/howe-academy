// NBMOMHOME — the 📓 Notebook tab's Mom settings live in Mom's Day only (her rule 2026-12-24: "moms day should have all mom
// settings mom mode should never be accessed anywhere else"). The tab by itself is drawn as with the Mom switch off, with one
// line and a button into Mom's Day ▸ School ▸ Notebooks; inside Mom's Day nothing changes.   Run: node test_nb_mom_home.js
//   1. index.html: one block; dated, her words; writes nothing; the fixture takes it out; the tab's Mom cards all go by momHere()
//   2. the tab by itself, Mom switch on       3. inside Mom's Day       4. Mom switch off, other tabs, a draw that throws
//   5. the real tab, drawn by the whole app in the demo sandbox
"use strict";
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  \u2713 " + name); } else { fail++; console.log("  \u2717 " + name + (d !== undefined ? "  \u2192 " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const once = (s, a) => s.split(a).length === 2;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const A = "// NBMOMHOME_START", B = "// NBMOMHOME_END\n", BLK = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const line = (start) => { const i = HTML.indexOf(start); if (i < 0) throw new Error("missing " + start); return HTML.slice(i, HTML.indexOf("\n", i)); };
const head = (n, k) => { const i = HTML.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); return HTML.slice(i, i + (k || 420)); };
const text = (h) => String(h).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");

// The app's own Mom-mode lines (the switch's state, the set-aside pair, momHere) + this block, around a stand-in for the tab's drawer
// that draws a Mom card only when momHere() says so — which is how every Mom card on the real tab decides (checked in part 1).
function boot(o) {
  o = o || {};
  const G = { draws: [], opened: [], el: { innerHTML: "" } };
  const w = new Function("G", `
    let tab=${JSON.stringify(o.tab || "notebook")}, momModeActive=${!!o.mom}, momPinUnlocked=${!!o.mom}, adminPinUnlocked=${!!o.admin}, mastAdminPinOk=${!!o.mom};
    ${line("var mdFrameTab=null")}
    mdFrameTab=${JSON.stringify(o.frame || null)};
    ${line("var _momSusp=null;")}
    ${line("function _momSuspend(){")}
    ${line("function _momResume(){")}
    ${line("function momHere(){")}
    const document={ getElementById(id){ return id==="content"?G.el:null; } };
    function mpSchoolOpen(t){ G.opened.push(t); }
    function renderNotebook(el){ const con=el||document.getElementById("content"); G.draws.push({mom:momHere(),sus:!!_momSusp}); ${o.throws ? 'throw new Error("draw failed");' : ""}
      con.innerHTML='<div id="page">🖨 Print notebook'+(momHere()?'<div id="mom-card">Customize · Level · Look</div>':'')+'</div>'; }
    ${BLK}
    return { draw:(el)=>renderNotebook(el), mom:()=>momHere(), state:()=>[momModeActive,momPinUnlocked,adminPinUnlocked,mastAdminPinOk,!!_momSusp], plain:()=>nmhPlain(), lineHtml:()=>nmhLineHtml(),
      go:(t,f)=>{ tab=t; mdFrameTab=f||null; }, off:()=>{ momModeActive=false; momPinUnlocked=false; adminPinUnlocked=false; }, suspend:()=>_momSuspend(), resume:()=>_momResume() };`)(G);
  w.G = G; return w;
}

console.log("\n1. index.html");
{
  ok(once(HTML, A) && once(HTML, B), "one NBMOMHOME block");
  const SAID = BLK.replace(/\n\/\/ /g, " ");
  ok(/2026-12-24/.test(SAID) && /moms day should have all mom settings mom mode should never be accessed anywhere else/.test(SAID) && /can be taken access off and not shown/.test(SAID) && HTML.indexOf("\u{1F500}") < 0, "dated, with her rule and her go; no 🔀 in index.html");
  const C = code(BLK);
  ok(!/db\.ref|\.set\(|\.update\(|\.remove\(|setItem|localStorage|haMomOff|haMomOn|momModeActive|adminPinUnlocked|setTimeout|setInterval/.test(C), "writes nothing, stores nothing, and never touches the Mom switch itself");
  ok(/try\{ if\(plain\) _momSuspend\(\); nmhRender0\(el\); \} finally\{ if\(plain\) _momResume\(\); \}/.test(C), "Mom mode is set aside only for the draw, and put back even if the draw throws");
  ok(!/alert\(|confirm\(|prompt\(/.test(C) && !/overflow(-y)?:\s*(auto|scroll)/.test(C) && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|dewalt|burris|howe)\b/i.test(C), "no dialog, no scrolling box, no child or family named");
  const cards = ["nbCustomCardHtml", "nbAdjCardHtml", "ugpCardHtml", "nbtTabHtml", "nbWbCardHTML", "nbCqCardHTML", "nbQbCardHTML", "nbCvCardHTML", "nbSetupRowHtml", "nbLevelCardHtml", "nbLadderCardHtml", "nbsTestsBtnHtml"];
  const loose = cards.filter((n) => !/momHere\(\)/.test(head(n)));
  ok(loose.length === 0, "the tab's Mom cards each decide by momHere(): " + cards.length + " checked, so a draw with Mom mode set aside leaves them out", loose);
  const RN = HTML.slice(HTML.indexOf("function renderNotebook(el){"), HTML.indexOf("\nfunction renderActivities("));
  ok((RN.match(/momHere\(\)/g) || []).length >= 8 && /haNbPdf\(\\'/.test(RN) && !/momHere\(\)[^\n]{0,40}haNbPdf\(/.test(RN), "…and so do the tab's own Mom parts; 🖨 Print is not behind Mom mode");
  ok(/function mdFrameOn\(t\)\{ try\{ return !!t&&tab===t&&mdFrameTab===t&&momHere\(\); \}/.test(HTML) && /function mpSchoolOpen\(t\)\{[\s\S]{0,700}mdFrameOpen\(t\);/.test(HTML), "Mom's Day ▸ School ▸ Notebooks is the tab framed (mdFrameTab), opened by mpSchoolOpen");
  const H1 = require("./test_fixtures/units_mom_home_out.js").out(HTML);   // UNITSMOMHOME (2026-12-26, the next block, with its own test) names this one in its note: taken out first
  const FX = require("./test_fixtures/nb_mom_home_out.js"), OUT = FX.out(H1);
  ok(!/NBMOMHOME|nmh[A-Z]/.test(OUT) && FX.out(OUT) === OUT && OUT.length === H1.length - BLK.length && /^\d{4}-\d{2}-\d{2}[a-z]?$/.test(FX.controlChain), "the fixture takes the block out and nothing else; nothing outside names it; it is in the control chain");
}

console.log("\n2. the tab by itself, Mom switch on");
{
  const w = boot({ mom: true }), G = w.G, before = JSON.stringify(w.state());
  ok(w.plain() === true, "this is the case the block is for");
  w.draw();
  ok(G.draws.length === 1 && G.draws[0].mom === false && G.draws[0].sus === true, "the tab is drawn with Mom mode set aside");
  ok(JSON.stringify(w.state()) === before && w.mom() === true, "…and Mom mode is exactly as it was straight after (the switch stays on)", w.state());
  ok(!/mom-card/.test(G.el.innerHTML) && /🖨 Print notebook/.test(G.el.innerHTML), "no Mom card; printing is still there");
  const t = text(G.el.innerHTML);
  ok(G.el.innerHTML.indexOf('<div id="nmh-line"') === 0 && /Notebook settings are in Mom’s Day now: level, look, extra pages and the rest\. Printing still works here\. Open in Mom’s Day/.test(t), "one line on top says where the settings went", t);
  ok((G.el.innerHTML.match(/onclick="mpSchoolOpen\('notebook'\)"/g) || []).length === 1, "…with one button that opens the page inside Mom's Day");
  w.draw(); w.draw(G.el);
  ok((G.el.innerHTML.match(/id="nmh-line"/g) || []).length === 1 && G.draws.every((d) => d.mom === false), "drawn again and again: still one line, never a Mom card");
  const a = boot({ admin: true }); a.draw();
  ok(a.G.draws[0].mom === false && a.mom() === true && /nmh-line/.test(a.G.el.innerHTML), "the older Admin code counts as Mom here too");
  ok(!/undefined|null|NaN|nmh[A-Z]|mdFrame/.test(t), "no code names on screen");
}

console.log("\n3. inside Mom's Day");
{
  const w = boot({ mom: true, frame: "notebook" }), G = w.G;
  ok(w.plain() === false, "framed by Mom's Day: the block stands down");
  w.draw();
  ok(G.draws[0].mom === true && G.draws[0].sus === false && /mom-card/.test(G.el.innerHTML) && !/nmh-line/.test(G.el.innerHTML), "every Mom card is drawn, and there is no line");
  ok(G.el.innerHTML === '<div id="page">🖨 Print notebookCustomize · Level · Look</div>'.replace("notebookC", 'notebook<div id="mom-card">C').replace("Look</div>", "Look</div></div>"), "the page is byte for byte what the tab's own drawer made");
  w.go("notebook", null); w.draw();
  ok(G.draws[1].mom === false && /nmh-line/.test(G.el.innerHTML), "back on the tab by itself: set aside again");
  w.go("notebook", "notebook"); w.draw();
  ok(G.draws[2].mom === true && !/nmh-line/.test(G.el.innerHTML), "…and into Mom's Day again: all there");
}

console.log("\n4. the other cases");
{
  const k = boot({ mom: false }); k.draw();
  ok(k.plain() === false && k.G.draws[0].sus === false && k.G.el.innerHTML === '<div id="page">🖨 Print notebook</div>', "Mom switch off: the tab is exactly as before, no line");
  const s = boot({ mom: true }); s.suspend(); s.draw();
  ok(s.G.draws[0].mom === false && !/nmh-line/.test(s.G.el.innerHTML) && s.state()[4] === true, "Mom mode already set aside by another page's draw: left alone, and not put back early");
  s.resume();
  ok(s.mom() === true, "…that page's own resume still works");
  const o = boot({ mom: true, tab: "mastery" }); o.draw();
  ok(o.plain() === false && o.G.draws[0].mom === true, "a draw asked for while another tab is showing is not touched");
  const t = boot({ mom: true, throws: true }); let threw = false;
  try { t.draw(); } catch (e) { threw = /draw failed/.test(String(e)); }
  ok(threw && t.mom() === true && t.state()[4] === false, "a draw that throws still gets Mom mode back", t.state());
}


// 5. the whole app in the demo sandbox (made-up family, pretend database): the real Notebook tab, drawn by the app itself
(async function real() {
  console.log("\n5. the real Notebook tab in the demo sandbox");
  const vm = require("vm");
  const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
  const FX = JSON.parse(fs.readFileSync(path.join(__dirname, "test_fixtures", "living_demo_family.json"), "utf8"));
  const ROSTER = [{ id: "sam", name: "Sam", color: "#1e3a5f", badge: "#eee", schoolAge: true, grade: "2" }, { id: "ava", name: "Ava", color: "#2d5a3d", badge: "#eee", schoolAge: true, grade: "4" }];
  const clock = S.makeClock(Date.parse("2026-12-04T19:00:00-05:00")); clock.boot = clock.now;
  const sched = S.makeScheduler(clock), db = S.makeDb({}, clock, sched);
  const dev = S.bootDevice({ name: "A", dev: "devA", clock, sched, db, indexPath: path.join(__dirname, "index.html"), family: Object.assign({}, FX.family, { roster: ROSTER }) });
  const run = (e) => vm.runInContext(e, dev.ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"), dev.ctx);
  await sched.drain();
  const writes0 = db.writesSince(0).length;
  const draw = (frame) => { run('tab="notebook"; mdFrameTab=' + JSON.stringify(frame) + '; nbSelectedKid="sam";'); const el = { innerHTML: "" }; run("renderNotebook")(el); return el.innerHTML; };
  const kidView = draw(null);                       // Mom switch off
  dev.momOn();
  const plain = draw(null), framed = draw("notebook");
  ok(run("momHere()") === true && run("!!_momSusp") === false, "after the draws the Mom switch is on and nothing is left set aside");
  ok(/nbCustomOpen|Customize/.test(framed) && /haNbPdf\('sam','student'\)/.test(framed) && framed.indexOf('id="nmh-line"') < 0, "inside Mom's Day: the Customize card and 🖨 Print, no line");
  ok(framed.length - kidView.length > 1500, "…which is a good deal more than the tab shows with the Mom switch off", [framed.length, kidView.length]);
  ok(plain.indexOf('<div id="nmh-line"') === 0 && /onclick="mpSchoolOpen\('notebook'\)"/.test(plain), "the tab by itself, Mom switch on: the line and its button on top");
  ok(plain.slice(plain.indexOf("</div></div>") + 12) === kidView, "…and under it the page is byte for byte the page with the Mom switch off", [plain.length, kidView.length]);
  ok(/haNbPdf\('sam','student'\)/.test(plain) && !/nbCustomOpen\(/.test(plain), "🖨 Print is there; the Customize card is not");
  ok(typeof writes0 === "number" && db.writesSince(0).length === writes0, "drawing either way wrote nothing to the database");
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.log("  \u2717 the sandbox part threw  \u2192 " + (e && e.stack || e)); process.exit(1); });
