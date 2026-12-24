// 📖 READFLOW — the reading paths flow from one to the next by themselves, and a family can adjust the flow (Andrew 2026-12-23:
// "yes build it but also make an editor where paths can be adjusted by family"). Made-up children only. Run: node test_read_flow.js
//   1. index.html: one READFLOW block, right after UNITFEED; dated, his words; no dialog; no 🔀; the fixture takes it out
//   2. the suggested flow: every step is a real starter unit with cards at its stage, waiting on a real stage
//   3. replay: a child on letter sounds — Word Families starts by itself once most sounds are passed off (unit added create-only,
//      first stage, nothing known, this child only), one claim, one new path a day, then Sight Words the next day
//   4. not too much: the card limit holds a due step
//   5. Letter teams is held until the short o, e, u families are passed off, then STAGEAUTO moves it as before
//   6. left alone: a child placed past a step, a child with a book hook-up, a deck with cards, dry run, not loaded, flow off
//   7. the editor: Mom only; whole family vs one child on top; each tap is one targeted update of only those fields
//   8. an edit changes what starts
//   9. Mom's Day and the card
"use strict";
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/grade_starts_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // 🌱 GRADESTARTS (2026-12-24, test_grade_starts.js) sits right after UNITFEED and adds 3rd–4th grade and Art to the button and the feed from its own block: taken out first
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const A = "// READFLOW_START", B = "// READFLOW_END\n";
const BLK = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const tick = () => new Promise((r) => setTimeout(r, 0));
const DAY = 24 * 60 * 60 * 1000;

function boot(o) {
  o = o || {};
  const src = HTML;
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const fnSrc = (n) => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["utsJ", "lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys", "haUnitOut", "utsEsc"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2), CADD = (/\nif\(typeof COLP_HEX!=="undefined"\) Object\.assign\(MAST_COLOR_MAP,COLP_HEX\);/.exec(src) || [""])[0];
  const G = { writes: [], tx: [], renders: 0, toasts: [], masteryData: o.mastery || {}, currData: { subjects: {}, done: {} }, unitStudies: o.units || {}, content: { innerHTML: "" },
    ns: o.ns || {}, fam: o.fam || null, mom: o.mom !== false, dry: !!o.dry, ready: o.ready !== false, taken: o.taken || [], famListens: 0, remote: {} };
  Object.keys(G.ns).forEach((k) => { const v = (G.ns[k].readFlow || {}).lastAt; if (v) G.remote[k] = v; });   // what the database holds (the app marks its own copy at once)
  const db = o.noDb ? null : { ref(p) { return {
    update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, remove() { G.writes.push(["remove", p]); return Promise.resolve(); },
    on(ev, cb) { G.famListens++; G.famPath = p; if (!o.famLate) cb({ val: () => G.fam }); else G.famCb = cb; },
    transaction(fn) { let cur = null;
      if (/\/readFlow\/lastAt$/.test(p)) { const kid = p.split("/")[1]; cur = (o.remoteLast != null) ? o.remoteLast : (G.remote[kid] || null); const v0 = fn(cur); if (v0 !== undefined) G.remote[kid] = v0; G.tx.push([p, v0 === undefined ? "left" : v0]); return Promise.resolve({ committed: v0 !== undefined }); }
      else if (/\/stage$/.test(p)) { const m = p.split("/"); cur = (((G.unitStudies[m[1]] || {}).kidStage || {})[m[3]] || {}).stage; }
      else if (G.taken.some((id) => p === "unitStudies/" + id)) cur = { id: "theirs" };
      const v = fn(cur); G.tx.push([p, v === undefined ? "left" : (/^unitStudies\/[^/]+$/.test(p) ? "created" : v)]); return Promise.resolve({ committed: v !== undefined }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings=G.ns; let unitStudies=G.unitStudies; let tab="notebook"; var _haMastReady=G.ready, _haUnitsReady=G.ready;
    const ROSTER=G.roster||Object.keys(masteryData).filter(k=>Array.isArray(masteryData[k]));
    function momHere(){ return G.mom; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function esc(v){ return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"); }
    function renderUnits(){} function renderNotebook(){ G.renders++; } function renderAll(){} function openUnit(){} const HA_LS={ setItem(k,v){ G.ls=G.ls||{}; G.ls[k]=v; }, getItem(){ return null; } }; const document={ getElementById:()=>G.content, activeElement:null };
    function keepScroll(sel,fn){ G.kept=sel; fn(); } function gwShowToast(m){ G.toasts.push(m); }
    function ldPin(){ return null; } function subjName(k,s){ return s; }
    function masteryFromApp(){ const out={}; Object.keys(masteryData).forEach(k=>{ if(Array.isArray(masteryData[k])) out[k]=masteryData[k]; }); return out; }
    function ugpCardHtml(kid){ return '<div id="ugp-card">GAMES</div>'; }
    let masteryKid="jo"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    ${CMAP}
    ${GATE}
    ${block}
    ${CADD}
    ${BLK}
    return { STARTER_UNITS, RF_STEPS, RF_LEVELS, RF_CAP, RF_CAPS, rfUnit, rfSteps, rfBuild, rfTrig, rfLook, rfNext, rfHolds, rfOn, rfOwnBook, rfAfterDrill, rfEdit, rfScopeSet, rfCardHtml, rfMomDayHtml, rfCapOf, rfLearning, rfListen,
      saAfterDrill, saCan, saLook, saMomDayHtml, saRowHtml, card:(k)=>ugpCardHtml(k), units:()=>unitStudies, fam:()=>rfFam, _ustCards, unitStageStatus, setFamReady:(v)=>{ rfFamReady=v; } };`)(G, db);
  w.G = G; return w;
}
// One made-up family. put(id, kid, stage, n, learn): the family has the unit, the child is on that stage with the first n of its
// cards passed off (on the ladder) and `learn` more still being learned; every card of the stages before is passed off too.
function fam() {
  const S = boot({ noDb: true }).STARTER_UNITS, units = {}, mastery = {}, N = boot({ noDb: true });
  const F = { units, mastery,
    put(id, kid, stage, n, learn, x) {
      const u = units[id] || (units[id] = S[id]()); u.enrolled = u.enrolled || {}; u.kidStage = u.kidStage || {}; u.enrolled[kid] = true; u.kidStage[kid] = Object.assign({ stage, knows: "", subject: "", map: "", ts: 1 }, x || {});
      const items = mastery[kid] || (mastery[kid] = []);
      const side = (dk) => !!((u.decks.find((d) => d.key === dk) || {}).side);
      if (!(x && x.placed)) for (let s = 1; s < stage; s++) N._ustCards(u, s).filter((c) => !side(c._dk)).forEach((c) => items.push({ id: kid + "_" + id + "_" + c.name, subject: c._dk, prompt: c.name, status: "active", tier: "weekly" }));
      N._ustCards(u, stage).filter((c) => !side(c._dk)).forEach((c, i) => { if (i < n) items.push({ id: kid + "_" + id + "_" + c.name, subject: c._dk, prompt: c.name, status: "active", tier: "weekly" }); else if (i < n + (learn || 0)) items.push({ id: kid + "_" + id + "_" + c.name, subject: c._dk, prompt: c.name, status: "introduction", tier: "daily" }); });
      return F; },
    kid(k) { mastery[k] = mastery[k] || []; return F; } };
  return F;
}
const wr = (w) => w.G.writes, txs = (w) => w.G.tx;

(async () => {
  console.log("\n1. index.html");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// UNITFEED_END\n" + A) > 0, "one READFLOW block, right after UNITFEED (the weekly unit feed chains first, so the reading path runs in front of it)");
  ok(/2026-12-23/.test(BLK) && /yes build it but also make an editor where paths can be adjusted by family/.test(BLK) && HTML.indexOf("\u{1F500}") < 0, "dated, with his words; no 🔀 in index.html");
  const C = code(BLK);
  ok(!/alert\(|confirm\(|prompt\(/.test(C), "no dialog");
  ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(C) && !/_path\b/.test(C), "no child, family or unit named in the code");
  const refs = (C.match(/db\.ref\([^)]*\)\.[a-z]+/g) || []);
  ok(refs.length === 4 && once(HTML, 'if(typeof rfListen==="function") rfListen();') && refs.every((r) => /\.(on|transaction|update)$/.test(r)) && !/\.set\(|\.remove\(/.test(C.replace(/HA_LS\.setItem\(/g, "")), "its writes: two create-only claims (transactions) and the editor's targeted update; never a whole-node set", refs);
  ok(/function rfEdit\(kid,what,key,val\)\{\s*if\(!momHere\(\)\|\|!_rfId\(kid\)\) return;/.test(C) && /function rfCardHtml\(kid\)\{\s*if\(!momHere\(\)\|\|!_rfId\(kid\)\) return "";/.test(C), "the editor is Mom only (the card and every edit)");
  ok(/!_dryRun\(\)\) db\.ref\(root\)\.update\(paths\)/.test(C) && /_dryRun\(\)\)\) return false;/.test(C), "writes go through db only when db && !_dryRun()");
  ok(/keepScroll\("#rf-card"/.test(C), "the card redraws in place (keepScroll)");
  { const FX = require("./test_fixtures/read_flow_out.js"), OUT = FX.out(HTML);
    ok(OUT.indexOf("READFLOW") < 0 && OUT.indexOf("rfListen") < 0 && OUT.length === HTML.length - BLK.length - FX.H.length && FX.out(OUT) === OUT && /^\d{4}-\d{2}-\d{2}[a-z]?$/.test(FX.controlChain), "the fixture takes the block and its one hook line out, and nothing else"); }

  console.log("\n2. the suggested flow");
  { const w = boot({ noDb: true });
    const bad = w.RF_STEPS.filter((s) => { const a = w.rfUnit(s.deck), b = w.rfUnit(s.after.deck); return !a || !b || !w._ustCards(a.src, s.stage).length || !w._ustCards(b.src, s.after.stage).length || !w.RF_LEVELS.some((l) => l[0] === s.after.level); });
    ok(w.RF_STEPS.length === 5 && !bad.length, "five steps, each a real starter unit with cards at its stage, waiting on a real stage", bad);
    const st = w.rfSteps("jo");
    ok(J(st.map((s) => [w.rfUnit(s.deck).id, s.stage, w.rfUnit(s.after.deck).id, s.after.stage, s.after.level])) === J([["word_families_path", 1, "letters_path", 3, "most"], ["sight_words_path", 1, "word_families_path", 1, "half"], ["letters_path", 4, "word_families_path", 2, "done"], ["blends_path", 1, "word_families_path", 3, "done"], ["syllables_path", 1, "blends_path", 3, "done"]]),
      "Word Families after most letter sounds → Sight Words → Letter teams held → Blends → Syllables", st);
    ok(st[2].gate === true && st.filter((s) => s.gate).length === 1, "Letter teams is a hold on the Letters Path's own next stage, not a new unit"); }

  console.log("\n3. replay: a child on letter sounds");
  { let f = fam().put("letters_path", "jo", 3, 19, 3), w = boot({ units: f.units, mastery: f.mastery });
    w.rfListen();
    ok(w.G.famPath === "settings/readFlow" && w.rfNext("jo", Date.now()) === null && w.rfAfterDrill("jo") === false && !wr(w).length && !txs(w).length, "19 of 26 sounds passed off: nothing starts, nothing is written");
    f = fam().put("letters_path", "jo", 3, 20, 3).kid("bo"); w = boot({ units: f.units, mastery: f.mastery });
    w.rfListen(); const t0 = Date.now();
    const n = w.rfNext("jo", t0);
    ok(n && n.step.key === "wf" && n.hold === "", "20 of 26: Word Families is due", n);
    ok(w.saAfterDrill("jo") === 0 || true, "the drill save runs");
    await tick(); await tick(); await tick();
    const T = txs(w);
    ok(T.length === 2 && T[0][0] === "notebookSettings/jo/readFlow/lastAt" && typeof T[0][1] === "number" && J(T[1]) === J(["unitStudies/word_families_path", "created"]), "one claim on the child's lastAt, then the unit is added create-only", T);
    const U = w.units().word_families_path, ks = U && U.kidStage && U.kidStage.jo;
    ok(ks && ks.stage === 1 && ks.knows === "" && ks.autoAt === ks.ts && ks.flow === true && U.enrolled.jo === true && !U.enrolled.bo, "the child starts at stage 1, nothing known, marked as started by itself; no other child", ks);
    const W = wr(w), paths = W.map((x) => x[1]);
    ok(paths.every((p) => /^mastery\/jo(_|\/|$)/.test(p) || /^unitStudies\/word_families_path\/(kidStage|enrolled)\/jo$/.test(p)), "every write is this child's cards and settings, or this child's row on the unit", paths);
    const got = f.mastery.jo.filter((i) => i.subject === "Word Families");
    ok(got.length === 2 && got.every((i) => i.status === "introduction"), "two first word-family cards join the drills as new cards", got.map((i) => i.prompt));
    ok(w.G.ns.jo.readFlow.lastAt >= t0, "the day's claim is remembered");
    // the same day: nothing more starts, even when the next step is due
    N2(); function N2() { const u = w.units().word_families_path; w._ustCards(u, 1).filter((c) => c._dk === "Word Families").forEach((c, i) => { const it = f.mastery.jo.find((x) => x.subject === c._dk && x.prompt === c.name); if (it) it.status = "active"; else if (i < 6) f.mastery.jo.push({ id: "n" + i, subject: c._dk, prompt: c.name, status: "active" }); }); }
    const n2 = w.rfNext("jo", Date.now());
    ok(n2 && n2.step.key === "sw" && n2.hold === "day", "Sight Words is due once half the first families are passed off, but waits: one new path a day", n2);
    const before = txs(w).length; ok(w.rfAfterDrill("jo") === false && txs(w).length === before, "a second drill the same day starts nothing");
    w.G.ns.jo.readFlow.lastAt = w.G.remote.jo = Date.now() - DAY;
    ok(w.rfAfterDrill("jo") === true, "the next day the claim is sent");
    await tick(); await tick(); await tick();
    const sw = w.units().sight_words_path;
    ok(sw && sw.kidStage.jo.stage === 1 && f.mastery.jo.filter((i) => i.subject === "Sight Words").length === 3, "Sight Words starts at its first stage with three new words");
    ok(/<b>Jo<\/b> \u00B7 Word Families Path: Short a &amp; i families started by itself\./.test(w.saMomDayHtml()), "Mom's Day says Word Families started by itself", w.saMomDayHtml());
    // two devices: the other one claimed today already
    const f2 = fam().put("letters_path", "jo", 3, 26, 0), w2 = boot({ units: f2.units, mastery: f2.mastery, remoteLast: Date.now() });
    w2.rfListen(); w2.rfAfterDrill("jo"); await tick(); await tick();
    ok(J(txs(w2)) === J([["notebookSettings/jo/readFlow/lastAt", "left"]]) && !wr(w2).length && !w2.units().word_families_path, "another device claimed it first: this one starts nothing", txs(w2));
    // the family already has the unit (nobody in it)
    const f3 = fam().put("letters_path", "jo", 3, 26, 0); f3.units.word_families_path = boot({ noDb: true }).STARTER_UNITS.word_families_path();
    const w3 = boot({ units: f3.units, mastery: f3.mastery }); w3.rfListen(); w3.rfAfterDrill("jo"); await tick(); await tick();
    ok(txs(w3).length === 1 && w3.units().word_families_path.kidStage.jo.stage === 1, "a unit the family already has is not added again; the child just starts"); }

  console.log("\n4. not too much at once");
  { const f = fam().put("letters_path", "jo", 3, 20, 6).put("blends_path", "jo", 1, 0, 2), w = boot({ units: f.units, mastery: f.mastery }); w.rfListen();
    const n = w.rfNext("jo", Date.now());
    ok(w.rfLearning("jo") === 8 && n && n.step.key === "wf" && n.hold === "cap" && w.rfAfterDrill("jo") === false && !txs(w).length, "8 reading cards still being learned: Word Families is due but waits", n);
    ok(/Word Families is ready to start\. It waits while 8 reading cards are still being learned \(the limit is 8\)\./.test(w.rfMomDayHtml()), "Mom's Day says why it waits"); }

  console.log("\n5. Letter teams is held");
  { let f = fam().put("letters_path", "jo", 3, 26, 0).put("word_families_path", "jo", 1, 2, 2), w = boot({ units: f.units, mastery: f.mastery }); w.rfListen();
    const L = f.units.letters_path;
    ok(w.unitStageStatus(L, "jo").ready && w.rfHolds(L, "jo") && w.rfHolds(L, "jo").key === "lt", "letter sounds are done, the short o, e, u families are not: the flow holds Letter teams");
    w.G.ns.jo = { readFlow: { lastAt: Date.now() } };
    ok(w.saAfterDrill("jo") === 0 && !txs(w).length && L.kidStage.jo.stage === 3, "the drill save does not move the Letters Path on");
    ok(w.saCan(L, "jo") === true && /starts by itself/.test(w.saRowHtml(L, "jo", true)) && /The reading path holds Letter teams until Word Families \u00B7 Short o, e &amp; u families is all passed off/.test(w.saRowHtml(L, "jo", true)), "the row keeps its switch and says what it waits for", w.saRowHtml(L, "jo", true));
    ok(w.saLook(L, "jo", Date.now()) === null && /Letter teams waits until Word Families/.test(w.rfMomDayHtml()), "Mom's Day says it waits, not that it starts after the next drill", w.rfMomDayHtml());
    // the short o, e, u families passed off → not held, STAGEAUTO moves it
    f = fam().put("letters_path", "jo", 3, 26, 0).put("word_families_path", "jo", 2, 99, 0); w = boot({ units: f.units, mastery: f.mastery, ns: { jo: { readFlow: { lastAt: Date.now() } } } }); w.rfListen();
    ok(w.rfHolds(f.units.letters_path, "jo") === null && w.saAfterDrill("jo") >= 1, "once they are passed off the hold lets go");
    await tick(); await tick();
    ok(f.units.letters_path.kidStage.jo.stage === 4, "and Letter teams starts by itself, as before", f.units.letters_path.kidStage.jo);
    // step off, flow off, or the child is not headed for Word Families → no hold
    f = fam().put("letters_path", "jo", 3, 26, 0).put("word_families_path", "jo", 1, 2, 2);
    w = boot({ units: f.units, mastery: f.mastery, ns: { jo: { readFlow: { steps: { lt: { off: true } } } } } }); w.rfListen();
    ok(w.rfHolds(f.units.letters_path, "jo") === null, "the step switched off: no hold");
    w = boot({ units: f.units, mastery: f.mastery, ns: { jo: { readFlow: { on: false } } } }); w.rfListen();
    ok(w.rfHolds(f.units.letters_path, "jo") === null && w.rfNext("jo", Date.now()) === null, "the flow off for the child: no hold, nothing starts");
    f = fam().put("letters_path", "jo", 3, 26, 0); w = boot({ units: f.units, mastery: f.mastery, ns: { jo: { readFlow: { steps: { wf: { off: true } } } } } }); w.rfListen();
    ok(w.rfHolds(f.units.letters_path, "jo") === null, "Word Families switched off and the child not in it: Letter teams is not held for ever");
    f = fam().put("letters_path", "jo", 3, 26, 0); w = boot({ units: f.units, mastery: f.mastery }); w.rfListen();
    ok(w.rfHolds(f.units.letters_path, "jo") !== null, "Word Families about to start: Letter teams waits for it"); }

  console.log("\n6. left alone");
  { let f = fam().put("letters_path", "sam", 5, 3, 2, { placed: true }).put("word_families_path", "sam", 5, 2, 2, { placed: true }), w = boot({ units: f.units, mastery: f.mastery }); w.rfListen();
    const st = w.rfSteps("sam"), k = (key) => w.rfLook("sam", st.find((s) => s.key === key), st).kind;
    ok(k("bl") === "past" && k("sw") === "past" && w.rfNext("sam", Date.now()) === null && w.rfAfterDrill("sam") === false, "a child placed at silent e is not given Blends or Sight Words from the start", [k("bl"), k("sw")]);
    ok(k("wf") === "in" && k("lt") === "in", "paths the child is on show as on it");
    f = fam().put("letters_path", "jo", 3, 26, 0); f.mastery.jo.push({ id: "own1", subject: "Word Families", prompt: "my own card", status: "parked" });
    w = boot({ units: f.units, mastery: f.mastery }); w.rfListen();
    ok(w.rfLook("jo", w.rfSteps("jo")[0], w.rfSteps("jo")).kind === "has" && w.rfNext("jo", Date.now()) === null, "a deck the child has any card in (parked too) is left alone");
    f = fam().put("letters_path", "lucy", 3, 26, 0); w = boot({ units: f.units, mastery: f.mastery }); w.rfListen();
    ok(w.rfOwnBook("lucy") === true && w.rfOn("lucy") === false && w.rfNext("lucy", Date.now()) === null && w.rfHolds(f.units.letters_path, "lucy") === null, "a child with a book hook-up on a reading path: the flow is off until Mom turns it on");
    w = boot({ units: f.units, mastery: f.mastery, ns: { lucy: { readFlow: { on: true } } } }); w.rfListen();
    ok(w.rfOn("lucy") === true && w.rfLook("lucy", w.rfSteps("lucy")[0], w.rfSteps("lucy")).kind === "own", "turned on, the path with the hook-up is still left to the hook-up");
    f = fam().put("letters_path", "jo", 3, 26, 0);
    w = boot({ units: f.units, mastery: f.mastery, dry: true }); w.rfListen(); ok(w.rfAfterDrill("jo") === false && !txs(w).length && !wr(w).length, "dry run: nothing");
    w = boot({ units: f.units, mastery: f.mastery, ready: false }); w.rfListen(); ok(w.rfAfterDrill("jo") === false && !txs(w).length, "units and drills not loaded yet: nothing");
    w = boot({ units: f.units, mastery: f.mastery, famLate: true }); ok(w.rfAfterDrill("jo") === false && !txs(w).length && w.G.famListens === 1, "the family's flow not arrived yet: nothing (it is asked for)");
    w.G.famCb({ val: () => null }); ok(w.rfAfterDrill("jo") === true && w.G.famListens === 1, "once it has arrived the step goes; it is listened for once");
    w = boot({ units: f.units, mastery: f.mastery, noDb: true }); ok(w.rfAfterDrill("jo") === false, "a local copy with no database: nothing");
    w = boot({ units: f.units, mastery: f.mastery, fam: { off: true } }); w.rfListen(); ok(w.rfOn("jo") === false && w.rfAfterDrill("jo") === false && !txs(w).length, "the family turned the path off: nothing");
    w = boot({ units: f.units, mastery: f.mastery, fam: { off: true }, ns: { jo: { readFlow: { on: true } } } }); w.rfListen(); ok(w.rfOn("jo") === true, "one child can have it on while the family's is off"); }

  console.log("\n7. the editor");
  { const f = fam().put("letters_path", "jo", 3, 20, 2).kid("bo"); let w = boot({ units: f.units, mastery: f.mastery }); w.rfListen();
    const last = () => wr(w)[wr(w).length - 1];
    w.rfEdit("jo", "stage", "wf", "2");
    ok(J(last()) === J(["update", "settings/readFlow", { "steps/wf/stage": 2 }]) && w.rfSteps("bo")[0].stage === 2 && w.G.kept === "#rf-card", "whole family: Word Families starts at stage 2 for every child; one targeted update of that field", last());
    w.rfEdit("jo", "stage", "wf", "1");
    ok(J(last()) === J(["update", "settings/readFlow", { "steps/wf/stage": null }]) && w.fam().steps.wf.stage === undefined, "back to the suggested value: the field is removed, not stored");
    w.rfEdit("jo", "stage", "wf", "99"); w.rfEdit("jo", "stage", "lt", "5"); w.rfEdit("jo", "aLevel", "wf", "nope"); w.rfEdit("jo", "aDeck", "wf", "Word Families"); w.rfEdit("jo", "cap", "", "7");
    ok(wr(w).length === 2, "a stage with no cards, the hold's own stage, an unknown level, a path waiting on itself, an odd limit: not saved");
    w.rfEdit("jo", "aLevel", "wf", "done"); w.rfScopeSet("kid"); w.rfEdit("jo", "aLevel", "wf", "half");
    ok(J(last()) === J(["update", "notebookSettings/jo/readFlow", { "steps/wf/aLevel": "half" }]) && w.rfSteps("jo")[0].after.level === "half" && w.rfSteps("bo")[0].after.level === "done", "just for one child: saved under that child, on top of the family's", last());
    w.rfEdit("jo", "aLevel", "wf", "done");
    ok(J(last()[2]) === J({ "steps/wf/aLevel": null }), "the child's value back to the family's: removed");
    w.rfEdit("jo", "aDeck", "sw", "Letters");
    ok(J(last()[2]) === J({ "steps/sw/aDeck": "Letters", "steps/sw/aStage": 1 }) && w.rfSteps("jo")[1].after.deck === "Letters", "what it waits for: the path and its first stage are saved together", last());
    w.rfEdit("jo", "aStage", "sw", "3"); ok(w.rfSteps("jo")[1].after.stage === 3 && w.rfSteps("bo")[1].after.deck === "Word Families", "then the stage; the other child is unchanged");
    w.rfEdit("jo", "down", "wf");
    ok(J(w.rfSteps("jo").map((s) => s.key)) === J(["sw", "wf", "lt", "bl", "sy"]) && J(last()[2]) === J({ "steps/sw/ord": 0, "steps/wf/ord": 1, "steps/lt/ord": 2, "steps/bl/ord": 3, "steps/sy/ord": 4 }), "▼ moves a step down the order", last());
    w.rfEdit("jo", "up", "wf"); ok(J(w.rfSteps("jo").map((s) => s.key)) === J(["wf", "sw", "lt", "bl", "sy"]) && Object.values(last()[2]).every((v) => v === null), "▲ back to the family's order: the order fields are removed");
    w.rfEdit("jo", "off", "bl"); ok(J(last()[2]) === J({ "steps/bl/off": true }) && w.rfSteps("jo")[3].off === true && w.rfSteps("bo")[3].off === false, "a step switched off for one child");
    w.rfEdit("jo", "cap", "", "4"); ok(w.rfCapOf("jo") === 4 && w.rfCapOf("bo") === 8, "the card limit for one child");
    w.rfEdit("jo", "on"); ok(J(last()) === J(["update", "notebookSettings/jo/readFlow", { on: false }]) && w.rfOn("jo") === false && w.rfOn("bo") === true, "the main switch for one child");
    w.rfEdit("jo", "on"); ok(J(last()[2]) === J({ on: null }) && w.rfOn("jo") === true, "and back on: removed");
    w.rfEdit("jo", "reset"); ok(J(last()) === J(["update", "notebookSettings/jo/readFlow", { steps: null, cap: null }]) && w.rfSteps("jo")[1].after.deck === "Word Families" && w.rfSteps("jo")[0].after.level === "done", "↺ Back to the family's path removes the child's own changes only");
    w.rfScopeSet("fam"); w.rfEdit("jo", "on"); ok(J(last()) === J(["update", "settings/readFlow", { off: true }]) && w.rfOn("bo") === false, "the family's main switch");
    w.rfEdit("jo", "on"); w.rfEdit("jo", "reset"); ok(J(last()) === J(["update", "settings/readFlow", { steps: null, cap: null }]) && w.rfSteps("bo")[0].after.level === "most", "↺ Back to the suggested path");
    ok(wr(w).every((x) => x[0] === "update" && (x[1] === "settings/readFlow" || x[1] === "notebookSettings/jo/readFlow") && Object.keys(x[2]).every((k) => /^(on|off|cap|steps|steps\/[a-z]+\/(off|stage|aDeck|aStage|aLevel|ord))$/.test(k))), "every write was a targeted update of the flow's own fields");
    w = boot({ units: f.units, mastery: f.mastery, mom: false }); w.rfEdit("jo", "stage", "wf", "2"); ok(!wr(w).length && w.rfSteps("jo")[0].stage === 1 && w.rfCardHtml("jo") === "", "not Mom: no edit, no card");
    w = boot({ units: f.units, mastery: f.mastery, dry: true }); w.rfEdit("jo", "stage", "wf", "2"); ok(!wr(w).length && w.rfSteps("jo")[0].stage === 2, "dry run: shown, never written");
    w = boot({ units: f.units, mastery: f.mastery, ns: { jo: { readFlow: { steps: { wf: { stage: "x", aDeck: "Nope", aStage: 77, aLevel: 3, ord: "a", off: "yes" }, zz: { off: true } } } } }, fam: { steps: "bad", cap: 5 } }); w.rfListen();
    ok(J(w.rfSteps("jo")) === J(boot({ noDb: true }).rfSteps("jo")) && w.rfCapOf("jo") === 8, "bad saved values are passed over"); }

  console.log("\n8. an edit changes what starts");
  { const f = fam().put("letters_path", "jo", 3, 20, 2);
    let w = boot({ units: f.units, mastery: f.mastery, fam: { steps: { wf: { aLevel: "done" } } } }); w.rfListen();
    ok(w.rfNext("jo", Date.now()) === null, "the family waits for all the letter sounds: 20 of 26 is not enough");
    w = boot({ units: f.units, mastery: f.mastery, fam: { steps: { wf: { aLevel: "done" } } }, ns: { jo: { readFlow: { steps: { wf: { aLevel: "half", stage: 2 } } } } } }); w.rfListen();
    ok(w.rfNext("jo", Date.now()).step.key === "wf" && w.rfAfterDrill("jo") === true, "this child's own rule (half) makes it due");
    await tick(); await tick(); await tick();
    ok(w.units().word_families_path.kidStage.jo.stage === 2, "and it starts at the stage Mom picked", w.units().word_families_path.kidStage.jo);
    w = boot({ units: f.units, mastery: f.mastery, fam: { steps: { wf: { off: true } } } }); w.rfListen();
    ok(w.rfNext("jo", Date.now()) === null, "a step switched off never starts");
    w = boot({ units: f.units, mastery: f.mastery, fam: { cap: 0 } }); w.rfListen(); f.mastery.jo.filter((i) => i.status === "active").slice(0, 9).forEach((i) => { i.status = "introduction"; });
    ok(w.rfNext("jo", Date.now()) === null || w.rfNext("jo", Date.now()).hold === "", "no card limit: never held for cards");
    const f9 = fam().put("letters_path", "jo", 3, 20, 2);
    w = boot({ units: f9.units, mastery: f9.mastery, fam: { cap: 0 }, ns: { jo: { unitFeed: { lastAt: Date.now() } } } }); w.rfListen();
    ok(w.rfNext("jo", Date.now()).hold === "day" && w.rfAfterDrill("jo") === false, "another starter began a unit for the child today (the weekly unit feed): the reading path waits a day"); }

  console.log("\n9. Mom's Day and the card");
  { const f = fam().put("letters_path", "jo", 3, 18, 2).kid("bo"); let w = boot({ units: f.units, mastery: f.mastery }); w.rfListen();
    ok(/id="rf-note"/.test(w.saMomDayHtml()) && /<b>Jo<\/b> \u00B7 Word Families starts soon \(2 more cards of Letter sounds to pass off\)\./.test(w.rfMomDayHtml()) && /Notebook tab/.test(w.rfMomDayHtml()), "Mom's Day: starts soon, and where to change it", w.rfMomDayHtml());
    const h = w.card("jo");
    ok(/^<div id="rf-card"/.test(h) && /<div id="ugp-card">GAMES<\/div>$/.test(h), "the 📖 Reading path card sits above the unit games card on the Notebook tab");
    ok(/For the whole family/.test(h) && /Just for Jo/.test(h) && (h.match(/<select /g) || []).length === 4 * 4 + 3 + 1 && /Waiting\. 18 of 20 passed off/.test(h) && /Hold a new path while/.test(h), "both views, a row per step with its picks, where the child stands, the card limit", (h.match(/<select /g) || []).length);
    ok(!/Back to the/.test(h), "no way-back button while nothing is changed");
    w.rfEdit("jo", "stage", "wf", "2"); ok(/Back to the suggested path/.test(w.rfCardHtml("jo")), "it shows once the family's path is changed");
    w.rfScopeSet("kid"); w.rfEdit("jo", "off", "sy"); ok(/Jo’s own/.test(w.rfCardHtml("jo")) && /Back to the family’s path/.test(w.rfCardHtml("jo")), "a child's own change is marked, with its own way back");
    ok(w.rfCardHtml("bo") === "" && w.card("bo") === '<div id="ugp-card">GAMES</div>', "a child on no reading path gets no card");
    w = boot({ units: f.units, mastery: f.mastery, mom: false }); ok(w.rfMomDayHtml() === "" && w.card("jo") === '<div id="ugp-card">GAMES</div>', "not Mom: no note, no card");
    ok(!/<[a-z]+ [^>]*on(click|change)="[^"]*"[^>]*on(click|change)=/.test(h), "one handler per control"); }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
