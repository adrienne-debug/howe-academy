// 📓 NBCALM + 💬 WVASK — the Notebooks page in Mom's Day opens calm, and the questions for one child's notebook (Adrienne 2026-12-28:
// "is there a way we could organize all that information in a way that it's not so overwhelming, and also almost like a setup thing just
// for the notebook … it could ask the questions and I could decide if I would like to add it or not add it as well").
//   (a) the door in index.html: one block, one line in renderNotebook, Mom only, the long page when the file can't load, the fixture
//   (b) nbpage.js: a lazy file, no Firebase or device write of its own, no dialogs, plain words
//   (c) every part of the long page is handed over and used: nothing dropped
//   (d) the one list: what is in, what is usual for the grade, the switch goes through the page's own writer
//   (e) the picture never leaves anything behind in the child's settings, and a fast tapper never gets the last question's picture
//   (f) the questions: today's answers first, nothing written before Save, Save writes only what is different, one tap back
//   (g) name, address and phone is asked once; set-up never asks pages a day or paper twice
//   run: node test_nb_calm.js
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), cp = require("child_process");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const IX = rd("index.html"), NP = rd("nbpage.js"), SU = rd("setup.js"), SW = rd("sw.js");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");

console.log("(a) the door");
const D = IX.slice(IX.indexOf("// NBCALM_START"), IX.indexOf("// NBCALM_END")), DC = code(D);
ok("one NBCALM block, dated, in her words", IX.split("// NBCALM_START").length === 2 && /2026-12-28/.test(D) && /not so overwhelming/.test(D));
const CALLS = IX.split("\n").filter((l) => /nbcDraw\(con,_fr,sel,/.test(l));
ok("one line in renderNotebook hands the page over, after the pieces are made and before the long page is drawn", CALLS.length === 1 && IX.indexOf(CALLS[0]) > IX.indexOf("function renderNotebook(con)"));
ok("no write in the door", !/db\.ref|HA_LS|localStorage/.test(DC));
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);
{ const m = /const lazyM = req\.method === 'GET' && (\/[^\n]*?\/)\.exec\(/.exec(SW); ok("nbpage.js is a lazy file with an offline copy, and sets its ready flag last", /HA_LAZY_FILES\.nbpage="nbpage\.js";/.test(D) && !!m && eval(m[1]).test("/fam/nbpage.js") && /window\._haLazy_nbpage=1; \}catch\(e\)\{\}\s*$/.test(NP)); }
{
  const mk = (o) => { const c = Object.assign({ HA_LAZY_FILES: {}, tab: "notebook", mom: true, loads: [], drawn: 0, momHere: () => c.mom, dbg: () => {}, renderNotebook: () => { c.drawn++; }, document: { getElementById: () => ({}) } }, o || {}); vm.createContext(c); vm.runInContext(D, c); return c; };
  const con = () => ({ innerHTML: "" });
  let c = mk({ nbcPage: (k, P) => "PAGE " + k + " " + P.x }), n = con();
  ok("in Mom's Day with the file here: the calm page, inside Mom's Day's own frame", c.nbcDraw(n, "FRAME", "a", () => ({ x: 7 })) === true && n.innerHTML === "FRAMEPAGE a 7");
  c.mom = false; n = con(); ok("Mom switch off: the page is drawn as before", c.nbcDraw(n, "F", "a", () => ({})) === false && n.innerHTML === "");
  c = mk({ nbcPage: () => { throw new Error("x"); } }); n = con(); ok("if the calm page trips, the long page is drawn", c.nbcDraw(n, "F", "a", () => ({})) === false);
  let bad = null; c = mk({ haLazyLoad: (f) => ({ then: (a, b) => { bad = b; } }) }); n = con();
  ok("first time: a short line while the file is fetched", c.nbcDraw(n, "F", "a", () => ({})) === true && /Opening the notebooks/.test(n.innerHTML));
  bad(); ok("the file can't be fetched: drawn again, and the long page from then on", c.drawn === 1 && c.nbcDraw(con(), "F", "a", () => ({})) === false);
}
{
  const c = { HA_LAZY_FILES: {} }; vm.createContext(c); vm.runInContext(D, c); const w = c.nbcWords, img = '<img alt="🗓️" src="data:x(1)">';
  ok("words that name a place on the long page follow it, emoji pictures and all", w("tap it on the Notebook tab (Customize ▸ " + img + " Level ▸ " + img + " Planning path). Stay") === "tap it in Mom’s Day (School ▸ Notebooks ▸ What’s in it ▸ Planning and study skills). Stay" && w("answers at the back (the Ladders card).") === "answers at the back (Daily questions)." && w("(Notebook tab ▸ Extra pages)") === "(Mom’s Day ▸ Notebooks ▸ What’s in it)" && w("nothing to change") === "nothing to change");
  const lib = { generate: () => ({ student: "(the Ladders card)", parent: "(the Ladders card)" }), combinedParent: () => "(the Ladders card)" }; c.nbcGuide(lib); c.nbcGuide(lib);
  ok("only in the grown-up's guide: the child's pages come out untouched", lib.generate().student === "(the Ladders card)" && lib.generate().parent === "(Daily questions)" && lib.combinedParent() === "(Daily questions)");
}
const FX = require("./test_fixtures/nb_calm_out.js"), OUT = FX.out(IX);
ok("the fixture takes it out, and a tree without it is returned as it is", !/NBCALM|nbcDraw/.test(OUT) && FX.out(OUT) === OUT && /^\d{4}-\d\d-\d\d[a-z]$/.test(FX.controlChain));

console.log("(b) nbpage.js");
const NC = code(NP);
ok("it parses, one block", (() => { try { new vm.Script(NP); return true; } catch (e) { return false; } })() && NP.split("// NBCALM_START").length === 2);
ok("no Firebase or device write of its own; no dialogs", !/db\.ref|\.update\(|HA_LS\.setItem|localStorage/.test(NC) && !/\balert\(|\bconfirm\(|\bprompt\(/.test(NC));
ok("a switch and a door are Mom only", /function nbcFlip\(kid,id\)\{ if\(!momHere\(\)\) return;/.test(NC) && /function nbcGo\(v,s\)\{ if\(!momHere\(\)\) return;/.test(NC) && /function nbcApply\(kid,ch\)\{ if\(!momHere\(\)/.test(NC) && /function nbcPutBack\(kid\)\{ if\(!momHere\(\)/.test(NC));
ok("a switch keeps the page where it is", /keepScroll\("#content",function\(\)\{ renderNotebook\(el\); \}\)/.test(NC));
ok("on a phone the gear moves off the rows while this page shows", /body:has\(\.nbc\) #admin-btn\{position:absolute/.test(NC));
ok("plain words: none of the long page's shop talk", !/prong margin|binding margin|Ladders|fold back|override/.test(NC));

ok("test prep reads as in while any of its questions still print, so an off switch means none do", /now:function\(\)\{ return tpState\(kid\)\.some; \}/.test(NC));

console.log("(c) nothing dropped");
{
  const keys = [...CALLS[0].matchAll(/([a-zA-Z]+):/g)].map((m) => m[1]).filter((k) => /^(wkLabel|wkPick|combined|bind|look|xp|review|dg|form|story|coloring|plan|banks)$/.test(k));
  ok("all thirteen pieces of the long page are handed over", new Set(keys).size === 13, keys);
  ok("and each one is used", ["wkLabel", "wkPick", "combined", "bind", "look", "xp", "review", "dg", "form", "story", "coloring", "plan", "banks"].every((k) => new RegExp("P\\." + k + "\\b").test(NC)), ["wkLabel", "wkPick", "combined", "bind", "look", "xp", "review", "dg", "form", "story", "coloring", "plan", "banks"].filter((k) => !new RegExp("P\\." + k + "\\b").test(NC)));
  const RN = IX.slice(IX.indexOf("function renderNotebook(con)"), IX.indexOf(CALLS[0]));
  const cards = [...new Set((RN.match(/\bnb[A-Z]\w*(?:RowHtml|CardHtml)\b/g) || []))], miss = cards.filter((f) => NC.indexOf(f) < 0 && IX.indexOf("function " + f) > 0);
  ok("every card renderNotebook calls by name is on this page, or inside a piece handed over", miss.every((f) => /^(nbAdjCardHtml|nbCopyCardHtml)$/.test(f) || RN.split("\n").some((l) => l.indexOf(f) >= 0 && /(look|review|plan|form|story|coloring|xp|dg|bind)\w*\s*=|juPlanHtml|lookParts/.test(l))), miss);
  ok("a card a later change hangs on gets a row by itself", /LP\.concat\(AP,SP\)\.filter\(function\(x\)\{ return !known\[x\.id\]; \}\)\.forEach/.test(NC));
}

// ── a pretend family: the page's own writers are stand-ins that keep a log ──
function world(o) {
  const log = [], ns = { ava: {} }, set = (k, f, v) => { log.push([k, f, v]); if (v === undefined || v === false) delete ns[k][f]; else ns[k][f] = v; };
  const c = { console, log, Date, JSON, Promise, setTimeout: (f) => { c.timers.push(f); }, timers: [], window: {}, tab: "notebook", WK: "week20", notebookSettings: ns, ROSTER: ["ava", "ben"], NB_KIDS: [{ k: "ava" }, { k: "ben" }], mom: true, grade: "1",
    momHere: () => c.mom, esc: (s) => String(s), cap: (s) => s.charAt(0).toUpperCase() + s.slice(1), utsJ: (s) => s, utsColor: () => "#123456", isPreK: () => false, renderAll: () => { c.draws++; }, renderNotebook: () => { c.draws++; }, draws: 0, gwShowToast: () => {}, toastSeen: () => {}, keepScroll: (s, f) => f(), toastUndo: (t, f) => { c.undo = f; },
    nbLevelGrade: () => ({ key: c.grade, short: c.grade + "st" }), nbTargetWk: () => "week20", haNbContext: () => ({}), nbLadderWant: () => {}, nbLadderData: () => ({}), nbLadderLib: () => null,
    nbLookOpts: () => ({ looks: [], extraPages: [{ key: "months", label: "Months", emoji: "📅" }, { key: "allAboutMe", label: "All About Me", emoji: "🙋" }] }),
    nbXpCfg: (k, x) => { const s = (ns[k].xp || {})[x]; return { on: s !== false, days: {} }; }, nbXpToggle: (k, x) => { log.push([k, "xp/" + x]); ns[k].xp = Object.assign({}, ns[k].xp, { [x]: !c.nbXpCfg(k, x).on }); },
    nbPaperMode: (k) => ns[k].lookBack || "", nbSetLookBack: (k, v) => set(k, "lookBack", v || undefined), nbPaperRowHtml: () => "",
    nbLadderLevelOf: () => ({ lv: "g1" }), nbLadderSaved: (k, x) => (ns[k].ladders || {})[x] || {}, nbLadderSetOn: (k, x, on) => { log.push([k, "lad/" + x, on]); ns[k].ladders = Object.assign({}, ns[k].ladders, { [x]: on ? { on: true } : {} }); }, nbLadderRowHtml: () => "",
    nbWrPathOn: (k) => ns[k].wr === true, nbWrPathSetOn: (k, on) => set(k, "wr", on), nbAmPathOn: (k) => ns[k].am === true, nbAmPathSetOn: (k, on) => set(k, "am", on), nbCursiveOn: (k) => ns[k].cu === true, nbCursiveSetOn: (k, on) => set(k, "cu", on),
    nbLadderCardHtml: () => "", nbAmPathCardHtml: () => "",
    memwOn: (k) => ns[k].mem === true, memwList: () => c.poems || [], memwSaved: (k) => ({ skOn: ns[k].skOn }), memwWrite: (k, f, v) => { set(k, f, v); return true; }, memwSetOn: (k, on) => set(k, "mem", on),
    ptwOf: (k) => ({ on: true, perDay: ns[k].perDay || 4 }), ptwSet: (k, f, v) => set(k, f, v), nbShortOf: () => false, svyPageChoices: () => [3, 4, 5], nbtMode: (k) => ns[k].mode || "print", nbtSetMode: (k, v) => set(k, "mode", v),
    document: { getElementById: () => null, createElement: () => { throw new Error("no page here"); } } };
  Object.assign(c, o || {}); vm.createContext(c); vm.runInContext(NP.replace(/\nlet nbc/g, "\nvar nbc"), c);
  vm.runInContext("var WV_VIEW={done:function(){ return {body:''}; }}, _wv=null, WV_F='', wvShown=0; function wvNew(){ return {}; } function wvShow(){ wvShown++; } function wvGo(s){ _wv.scr=s; } function wvClose(){ _wv.closed=1; } function wvP(t){ return t; } function wvT(t){ return t; } function wvBox(t){ return t; } function wvBtn(a,b){ return '['+a+'|'+b+']'; } function wvLink(a,b){ return '['+a+'|'+b+']'; } function svyH(a,b){ return a+' / '+b; } function wvKids(){ return ROSTER; } function nbowHas(){ return true; } function wvChips(a){ return a.join(''); } function wvChip(a,b,d){ return '<'+d+'|'+b+'>'; } function haLazyLoad(){ return Promise.resolve(); } function haLoadNotebooksLib(){ return Promise.resolve(); }", c);
  vm.runInContext(SU.slice(SU.indexOf("// WVASK_START"), SU.indexOf("// WVASK_END")).replace("const wvAskDone0", "var wvAskDone0"), c);
  return c;
}

console.log("(d) the one list");
{
  const c = world(), L = () => c.nbcItems("ava"), at = (id) => c.nbcItem("ava", id);
  ok("a 1st grader: the week's pages, the daily ones and the step by step ones, each with a name, a line and a question", ["xp-months", "xp-allAboutMe", "lookback", "lad-reading", "lad-number", "writing", "cursive", "aboutme", "memory"].every((id) => { const x = at(id); return x && x.name && x.say && /\?$/.test(x.ask); }), L().map((x) => x.id));
  ok("cursive is usually for older children, writing is not", at("cursive").usual === false && at("writing").usual === true);
  c.grade = "PreK"; ok("Pre-K: no look back box on the daily page, so it is not offered as one", !at("lookback") && at("writing").usual === false); c.grade = "1";
  c.nbcFlip("ava", "writing"); ok("a switch goes through the page's own writer, once", JSON.stringify(c.log) === '[["ava","wr",true]]', c.log);
  c.undo(); ok("Undo puts it back", c.log.length === 2 && at("writing").now() === false);
  c.log.length = 0; c.mom = false; c.nbcFlip("ava", "writing"); ok("not Mom: nothing", c.log.length === 0); c.mom = true;
  at("memory").set(true); ok("Learning by heart with no poem picked turns the memory practice on too, so a page prints", c.log.some((x) => x[1] === "skOn" && x[2] === true) && at("memory").now());
  at("memory").set(false); ok("and off takes both off", !c.notebookSettings.ava.skOn && !at("memory").now());
  c.poems = [1]; c.log.length = 0; at("memory").set(true); ok("with a poem picked, only the switch itself", c.log.length === 1 && c.log[0][1] === "mem");
}

console.log("(e) the picture");
{
  const c = world(); let seen = [];
  c.window.HoweNotebooks = { generate: (k) => { seen.push(JSON.stringify(c.notebookSettings[k])); if (seen.length === 3) throw new Error("x"); return { student: "<body>" }; } };
  const was = JSON.stringify(c.notebookSettings), it = c.nbcItem("ava", "writing");
  c.nbcBuild("ava", it, true); c.nbcBuild("ava", it, false);
  ok("built with it and without it, from a copy", seen[0] === '{"writingPath":{"on":true}}' && seen[1] === '{"writingPath":{}}' && JSON.stringify(c.notebookSettings) === was, seen);
  let threw = 0; try { c.nbcBuild("ava", it, true); } catch (e) { threw = 1; } ok("a build that trips still puts the settings back", threw === 1 && JSON.stringify(c.notebookSettings) === was);
  const fr = { dataset: { item: "memory" } }; c.document.getElementById = () => fr; c.nbcPic = () => ({ doc: "OLD" }); c.timers.length = 0; c.nbcFill("p", "ava", it); c.timers.forEach((f) => f());
  ok("a picture that comes late never lands on the next question", fr.srcdoc === undefined);
  fr.dataset.item = "writing"; c.timers.length = 0; c.nbcFill("p", "ava", it); c.timers.forEach((f) => f()); ok("and does land on its own", fr.srcdoc === "OLD");
}

const tick = () => new Promise((r) => setImmediate(r));
(async () => {
  console.log("(f) the questions");
  {
    const c = world(); c.nbcPic = () => ({ doc: "x" }); const run = (s) => vm.runInContext(s, c);
    ok("Mom only, and only a child in the family", (c.mom = false, c.wvAsk("ava") === false) && (c.mom = true, c.wvAsk("zoe") === false));
    c.wvAsk("ava"); await tick(); await tick();
    const qs = run("_wv.ask.qs"), id = qs.map((q) => q.id);
    ok("pages a day, paper or tablet, then each page that is usual or on; cursive is not asked of a 1st grader", id[0] === "pages" && id[1] === "mode" && id.indexOf("writing") > 0 && id.indexOf("cursive") < 0, id);
    ok("today's answers are the answers to start with", run("_wv.ask.qs.every(function(q){ return wvAskVal(q)===q.now; })") && qs[0].now === 4);
    ok("the question reads right both ways: Keep when it is in, Add when it is not", /^Keep /.test(qs.find((q) => q.id === "lookback").ask) && /^Add /.test(qs.find((q) => q.id === "lad-reading").ask));
    const v = run("WV_VIEW.ask()"); ok("one question on a screen, how far along, and the promise", v.step === "1 of " + qs.length && /How many pages a day/.test(v.body) && /Nothing changes until you save/.test(v.body) && (v.back.match(/wvAskSay/g) || []).length === 3);
    run("wvAskGo(_wv.ask.qs.length)"); ok("nothing different: it says so, and there is nothing to save", /Nothing changes/.test(run("WV_VIEW.ask().body")) && !/wvAskSave/.test(run("WV_VIEW.ask().go")));
    run("wvAskGo(0); wvAskSay(3);"); ok("an answer moves to the next question", run("_wv.ask.i") === 1);
    run("wvAskGo(_wv.ask.qs.findIndex(function(q){ return q.id==='writing'; })); wvAskSay(true); wvAskGo(_wv.ask.qs.findIndex(function(q){ return q.id==='xp-months'; })); wvAskSay(false); wvAskGo(99);");
    ok("nothing is written while she answers", c.log.length === 0);
    const b = run("WV_VIEW.ask().body"); ok("the last screen lists only what is different, with the old answer", /3 pages a day, was 4 pages a day/i.test(b) && /Writing/.test(b) && /Months of the year/.test(b) && !/Look back/.test(b), b);
    run("wvAskSave()"); ok("Save writes those three through their own writers, and nothing else", JSON.stringify(c.log.map((x) => x[1]).sort()) === '["perDay","wr","xp/months"]', c.log);
    ok("the page says what was saved, with one tap back", /Saved 3 changes/.test(c.nbcUndoHtml("ava")) && /nbcPutBack\('ava'\)/.test(c.nbcUndoHtml("ava")));
    c.nbcPutBack("ava"); ok("Put it back: all three as they were", c.notebookSettings.ava.perDay === 4 && !c.notebookSettings.ava.wr && c.nbcItem("ava", "xp-months").now() === true && c.nbcUndoHtml("ava") === "");
    c.log.length = 0; c.wvAsk("ava"); await tick(); await tick(); run("wvAskSay(5)"); c.mom = false; run("wvAskSave()"); ok("Save is Mom only", c.log.length === 0); c.mom = true;
    run("wvAskNo()"); ok("Don't save writes nothing", c.log.length === 0 && run("_wv.ask") === null);
    c.wvAsk("ava"); await tick(); await tick(); run("wvAskSay(5)"); c.notebookSettings.ava.lookBack = "off"; c.wvAsk("ava"); await tick(); await tick();
    ok("closed half way and opened again: her answer is kept, and today's answers are read again", run("_wv.ask.ans.pages") === 5 && run("_wv.ask.qs.filter(function(q){ return q.id==='lookback'; })[0].now") === false);
  }
  {
    const c = world(); c.nbcPic = (k, x) => x.id === "lad-number" ? null : { doc: "x" }; c.wvAsk("ava"); await tick(); await tick();
    ok("a page this child's notebook has no place for is not asked about", vm.runInContext("_wv.ask.qs", c).every((q) => q.id !== "lad-number"));
  }
  console.log("(g) asked once");
  {
    const c = world(); c.nbcPic = () => ({ doc: "x" }); const run = (s) => vm.runInContext(s, c); c.wvAsk("ava"); await tick(); await tick();
    const id = run("_wv.ask.qs").map((q) => q.id), q = run("_wv.ask.qs").find((x) => x.id === "me");
    ok("name, address and phone is one question: the whole page, one step at a time, or no", id.filter((x) => /me$|allAboutMe/.test(x)).join() === "me" && q.opts.map((o) => o[0]).join() === "page,steps,no" && q.now === "page", id);
    run("_wv.ask.ans.me='steps'; wvAskSave();"); ok("steps: the page off, the steps on", c.nbcItem("ava", "xp-allAboutMe").now() === false && c.nbcItem("ava", "aboutme").now() === true);
    c.nbcPutBack("ava"); ok("and back", c.nbcMe("ava").now() === "page");
    c.nbcFlip("ava", "aboutme"); ok("each still has its own switch on the page, so both can be on", c.nbcMe("ava").now() === "both");
    ok("both on: the question offers Both, so today's answer is there", (run("_wv=null"), run("wvAskList('ava')").find((x) => x.id === "me").opts.some((o) => o[0] === "both")));
    run("_wv={saved:{part:'notebooks',lines:[]}}"); const L = run("wvAskList('ava')").map((x) => x.id); ok("straight after set-up, pages a day and paper or tablet are not asked again", L.indexOf("pages") < 0 && L.indexOf("mode") < 0 && L.length > 4);
    ok("the end of set-up offers it child by child", /wvAsk\('ava'\)/.test(run("WV_VIEW.done().body")) && /wvAsk\('ben'\)/.test(run("WV_VIEW.done().body")));
    run("_wv.ask={kid:'ava',i:0,qs:wvAskList('ava'),ans:{}}; wvAskNo();"); ok("a child who is done is not offered again", !/wvAsk\('ava'\)/.test(run("WV_VIEW.done().body")) && run("_wv.scr") === "done");
  }
  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();
