// 🧭 UNITFLOW — inside a family of units the next unit starts by itself, like the reading paths (Andrew 2026-12-24, piece 17 of the
// 3rd–4th readiness report: "math, language and science each get a flow like reading has"). Made-up children only.
//   1. index.html: one UNITFLOW block right after READFLOW; no dialog; its writes; Mom only; the fixture takes it out
//   2. the steps: the listed one is real; a new unit joins with its own record's words
//   3. ON unless Mom turns it off
//   4. replay: + and − facts mostly passed off → bigger adding starts by itself (create-only, first stage, this child only)
//   5. one new unit a day across the three starters; the card limit
//   6. left alone: a child past the stage, before it, with cards, already in, a step off, dry run, not loaded
//   7. the switches: whole family, one child, one step — each tap one targeted update
//   8. the card and Mom's Day; the reading path still runs
// Run: node test_unit_flow.js
"use strict";
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/muldiv_up_out.js").out(require("./test_fixtures/la_upper_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")));   // MULDIVUP (2026-12-25) gives the Multiplying & Dividing Path a step of its own (flowAfter on its record): taken out first, so this file checks the flow as it was (test_muldiv_up.js checks that record)
// 📘 LAUPPER (2026-12-25): Language Arts: Upper Steps names its own step (flowAfter on its record), which test_la_upper.js checks; taken out here so "today's steps" stay the ones this test was written for
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const cut = (a, b) => { const i = HTML.indexOf(a), j = HTML.indexOf(b, i); if (i < 0 || j < 0) throw new Error("markers " + a); return HTML.slice(i, j + b.length); };
const A = "// UNITFLOW_START", B = "// UNITFLOW_END\n";
const BLK = cut(A, B), RF = cut("// READFLOW_START", "// READFLOW_END\n"), UFAM = cut("// UNITFAM_START", "// UNITFAM_END\n");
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
    ns: o.ns || {}, fam: o.fam || null, rfam: null, survey: o.survey || null, mom: o.mom !== false, dry: !!o.dry, ready: o.ready !== false, taken: o.taken || [], listens: [], remote: {} };
  const db = o.noDb ? null : { ref(p) { return {
    update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, remove() { G.writes.push(["remove", p]); return Promise.resolve(); },
    on(ev, cb) { G.listens.push(p); if (p === "settings/unitFlow") { if (!o.famLate) cb({ val: () => G.fam }); } else cb({ val: () => G.rfam }); },
    transaction(fn) { let cur = null;
      if (/\/(unitFlow|readFlow|unitFeed)\/lastAt$/.test(p)) { cur = (o.remoteLast != null) ? o.remoteLast : (G.remote[p] || null); const v0 = fn(cur); if (v0 !== undefined) G.remote[p] = v0; G.tx.push([p, v0 === undefined ? "left" : v0]); return Promise.resolve({ committed: v0 !== undefined }); }
      else if (/\/stage$/.test(p)) { const m = p.split("/"); cur = (((G.unitStudies[m[1]] || {}).kidStage || {})[m[3]] || {}).stage; }
      else if (G.taken.some((id) => p === "unitStudies/" + id)) cur = { id: "theirs" };
      const v = fn(cur); G.tx.push([p, v === undefined ? "left" : (/^unitStudies\/[^/]+$/.test(p) ? "created" : v)]); return Promise.resolve({ committed: v !== undefined }); } }; } };
  const w = new Function("G", "db", "EXTRA", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings=G.ns; let unitStudies=G.unitStudies; let tab="notebook"; var _haMastReady=G.ready, _haUnitsReady=G.ready;
    const ROSTER=G.roster||Object.keys(masteryData).filter(k=>Array.isArray(masteryData[k]));
    function momHere(){ return G.mom; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function esc(v){ return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"); }
    function renderUnits(){} function renderNotebook(){ G.renders++; } function renderAll(){} function openUnit(){} const HA_LS={ setItem(k,v){ G.ls=G.ls||{}; G.ls[k]=v; }, getItem(){ return null; } }; const document={ getElementById:()=>G.content, activeElement:null };
    function keepScroll(sel,fn){ G.kept=sel; fn(); } function gwShowToast(m){ G.toasts.push(m); }
    function ldPin(){ return null; } function subjName(k,s){ return s; }
    function masteryFromApp(){ const out={}; Object.keys(masteryData).forEach(k=>{ if(Array.isArray(masteryData[k])) out[k]=masteryData[k]; }); return out; }
    function ugpCardHtml(kid){ return '<div id="ugp-card">GAMES</div>'; }
    if(G.survey){ var svmRowOf=function(u,id){ return "row:"+(id||u.id); }; var svySubject=function(kid,row){ G.asked=(G.asked||[]).concat([[kid,row]]); return G.survey(kid,row); }; }
    let masteryKid="jo"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    ${CMAP}
    ${GATE}
    ${block}
    ${CADD}
    if(EXTRA) EXTRA(STARTER_UNITS);
    ${UFAM}
    ${RF}
    ${BLK}
    return { STARTER_UNITS, UFL_STEPS, UFL_CAP, uflAll, uflFams, uflUnit, uflDeclStep, uflLook, uflTrig, uflNext, uflOn, uflFamOn, uflStepOff, uflAfterDrill, uflEdit, uflCardHtml, uflMomDayHtml, uflLearning, uflStageOf,
      rfListen:()=>{ rfListen(); uflListen(); }, saAfterDrill, saMomDayHtml, card:(k)=>ugpCardHtml(k), units:()=>unitStudies, fam:()=>uflFam, _ustCards, unitStageStatus };`)(G, db, o.extra || null);
  w.G = G; return w;
}
const NB = boot({ noDb: true }), S = NB.STARTER_UNITS;
// put(id, kid, stage, n, learn): the family has the unit, the child is on that stage with the first n of its cards passed off and `learn` more being learned
function fam() {
  const units = {}, mastery = {};
  const F = { units, mastery,
    put(id, kid, stage, n, learn) {
      const u = units[id] || (units[id] = S[id]()); u.enrolled = u.enrolled || {}; u.kidStage = u.kidStage || {}; u.enrolled[kid] = true; u.kidStage[kid] = { stage, knows: "", subject: "", map: "", ts: 1 };
      const items = mastery[kid] || (mastery[kid] = []);
      NB._ustCards(u, stage).forEach((c, i) => { if (i < n) items.push({ id: kid + "_" + id + "_" + c.name, subject: c._dk, prompt: c.name, status: "active", tier: "weekly" }); else if (i < n + (learn || 0)) items.push({ id: kid + "_" + id + "_" + c.name, subject: c._dk, prompt: c.name, status: "introduction", tier: "daily" }); });
      return F; },
    kid(k) { mastery[k] = mastery[k] || []; return F; } };
  return F;
}
const wr = (w) => w.G.writes, txs = (w) => w.G.tx;
const MF = "math_fluency_path", AS = "addsub_path";
const N6 = NB._ustCards(S[MF](), 6).length, MOST = Math.ceil(0.75 * N6);
const ON = null, OFF = { numbers: { on: false } };   // on is the default (nothing saved); off is saved as false

(async () => {
  console.log("\n1. index.html");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// READFLOW_END\n" + A) > 0, "one UNITFLOW block, right after READFLOW (so it runs after the reading path and the weekly feed)");
  ok(/2026-12-24/.test(BLK) && /math, language and science each get a flow like\n?\/?\/? ?reading has/.test(BLK) && HTML.indexOf("\u{1F500}") < 0, "dated, with the report's words; no 🔀 in index.html");
  const C = code(BLK);
  ok(!/alert\(|confirm\(|prompt\(/.test(C), "no dialog");
  ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(C), "no child or family named in the code");
  const refs = (C.match(/db\.ref\([^)]*\)\.[a-z]+/g) || []);
  ok(refs.length === 4 && refs.every((r) => /\.(on|transaction|update)$/.test(r)) && !/\.set\(|\.remove\(/.test(C.replace(/HA_LS\.setItem\(/g, "")), "its writes: two create-only claims (transactions) and the switches' targeted update; one listener; never a whole-node set", refs);
  ok(/function uflEdit\(kid,what,fam,key\)\{\s*if\(!momHere\(\)/.test(C) && /function uflCardHtml\(kid\)\{\s*if\(!momHere\(\)/.test(C), "the card and every tap are Mom only");
  ok(/!_dryRun\(\)\) db\.ref\(root\)\.update\(paths\)/.test(C) && /_dryRun\(\)\)\) return false;/.test(C), "writes go through db only when db && !_dryRun()");
  ok(/keepScroll\("#ufl-card"/.test(C), "the card redraws in place (keepScroll)");
  { const FX = require("./test_fixtures/unit_flow_out.js"), OUT = FX.out(HTML);
    ok(!/UNITFLOW|ufl[A-Z]|UFL_/.test(OUT) && OUT.length === HTML.length - BLK.length - FX.H.length && once(HTML, FX.H) && FX.out(OUT) === OUT && /^\d{4}-\d{2}-\d{2}[a-z]?$/.test(FX.controlChain), "the fixture takes the block and its one hook line out, and nothing else"); }

  console.log("\n2. the steps");
  { const w = boot({ noDb: true }), all = w.uflAll();
    ok(J(Object.keys(all)) === J(["numbers"]) && J(all.numbers.map((s) => [s.unit, w.uflStageOf(s), w.uflUnit(s.after.unit).id, s.after.stage, s.after.level])) === J([[AS, 1, MF, 6, "most"]]), "today: Bigger Adding & Subtracting, at its first stage, once the + and − facts are mostly passed off", all);
    ok(w._ustCards(w.uflUnit(AS).src, 1).length > 0 && /facts/.test(w.uflUnit(MF).src.stages.find((s) => s.n === 6).label), "both ends are real stages with cards");
    ok(J(w.uflFams().map((f) => f[0])) === J(["numbers"]), "only a family with a step shows");
    const mk = (id, x) => () => Object.assign({ id, starter: id, title: id, stages: [{ n: 1, label: "One" }, { n: 2, label: "Two" }], decks: [{ key: "D " + id, cards: [{ name: "a", stage: 1, family: "f", order: 1 }, { name: "b", stage: 2, family: "g", order: 2 }] }] }, x);
    const w2 = boot({ noDb: true, extra: (SU) => {
      SU.times_path = mk("times_path", { family: "numbers", flowAfter: { unit: MF, stage: 7, level: "half" } });
      SU.grammar2_path = mk("grammar2_path", { family: "language", flowAfter: { unit: "la_first_path", stage: 8, level: "nope" }, flowStage: 2 });
      SU.plain_path = mk("plain_path", { family: "numbers" });                                              // names a family, no step
      SU.lost_path = mk("lost_path", { flowAfter: { unit: MF, stage: 6 } });                                 // a step but no family
      SU.read2_path = mk("read2_path", { family: "reading", flowAfter: { unit: "letters_path", stage: 3 } }); // reading has its own flow
      SU.self_path = mk("self_path", { family: "science", flowAfter: { unit: "self_path", stage: 1 } });     // waits on itself
      SU.ghost_path = mk("ghost_path", { family: "science", flowAfter: { unit: "nowhere", stage: 1 } }); } });
    const a2 = w2.uflAll();
    ok(J(a2.numbers.map((s) => s.unit)) === J([AS, "times_path"]) && J(a2.numbers[1].after) === J({ unit: MF, stage: 7, level: "half" }) && w2.uflStageOf(a2.numbers[1]) === 1, "a NEW unit joins the math flow with family + flowAfter on its own record, after the listed step", a2.numbers);
    ok(a2.language && a2.language[0].unit === "grammar2_path" && a2.language[0].after.level === "done" && w2.uflStageOf(a2.language[0]) === 2, "flowStage picks the starting stage; a level that is not one means all passed off");
    ok(!JSON.stringify(a2).match(/plain_path|lost_path|read2_path|self_path/), "no step: a unit with no flowAfter, no family, the reading family, or one that waits on itself");
    ok(J(w2.uflFams().map((f) => f[0])) === J(["language", "numbers"]), "families show in family order; a step that waits on a unit not in the app is not shown", w2.uflFams()); }

  console.log("\n3. on unless Mom turns it off");
  { const f = fam().put(MF, "jo", 6, N6, 0); let w = boot({ units: f.units, mastery: f.mastery });
    w.rfListen(); w.rfListen();
    ok(w.G.listens.filter((p) => p === "settings/unitFlow").length === 1, "the family's switches are listened to once", w.G.listens);
    ok(w.uflFamOn("numbers") === true && w.uflOn("jo", "numbers") === true && !!w.uflNext("jo", Date.now()), "nothing saved: the math path is on, and the step is due");
    w = boot({ units: f.units, mastery: f.mastery, fam: OFF }); w.rfListen();
    ok(w.uflOn("jo", "numbers") === false && w.uflNext("jo", Date.now()) === null && w.uflAfterDrill("jo") === false, "the family turned the math path off: nothing is due");
    w.saAfterDrill("jo"); await tick(); await tick();
    ok(!txs(w).some((t) => /unitFlow/.test(t[0])) && !w.units()[AS], "a drill save starts nothing and claims nothing");
    ok(w.uflFamOn("science") === true && boot({ noDb: true, }).uflFamOn("numbers") === true, "one family off leaves the others on"); }

  console.log("\n4. replay: the math path on");
  { let f = fam().put(MF, "jo", 6, MOST - 1, 2), w = boot({ units: f.units, mastery: f.mastery, fam: ON });
    w.rfListen();
    ok(w.uflOn("jo", "numbers") && w.uflLook("jo", "numbers", w.uflAll().numbers[0]).kind === "wait" && w.uflAfterDrill("jo") === false && !wr(w).length, (MOST - 1) + " of " + N6 + " facts passed off: waiting, nothing written");
    f = fam().put(MF, "jo", 6, MOST, 2).kid("bo"); w = boot({ units: f.units, mastery: f.mastery, fam: ON });
    w.rfListen(); const t0 = Date.now(), n = w.uflNext("jo", t0);
    ok(n && n.fam === "numbers" && n.step.unit === AS && n.hold === "", MOST + " of " + N6 + ": Bigger Adding & Subtracting is due", n);
    w.saAfterDrill("jo"); await tick(); await tick(); await tick();
    const T = txs(w).filter((t) => !/\/stage$/.test(t[0]));
    ok(T.length === 2 && T[0][0] === "notebookSettings/jo/unitFlow/lastAt" && typeof T[0][1] === "number" && J(T[1]) === J(["unitStudies/" + AS, "created"]), "one claim on the child's lastAt, then the unit is added create-only", T);
    const U = w.units()[AS], ks = U && U.kidStage && U.kidStage.jo;
    ok(ks && ks.stage === 1 && ks.knows === "" && ks.autoAt === ks.ts && ks.flow === true && U.enrolled.jo === true && !U.enrolled.bo, "the child starts at stage 1, nothing known, marked as started by itself; no other child", ks);
    const paths = wr(w).map((x) => x[1]);
    ok(paths.length > 0 && paths.every((p) => /^mastery\/jo(_|\/|$)/.test(p) || new RegExp("^unitStudies/" + AS + "/(kidStage|enrolled)/jo$").test(p)), "every write is this child's cards and settings, or this child's row on the unit", paths);
    const got = f.mastery.jo.filter((i) => i.subject === "Add and Subtract");
    ok(got.length >= 1 && got.length <= 3 && got.every((i) => i.status === "introduction"), "the first bigger-adding cards join the drills as new cards", got.map((i) => i.prompt));
    const mfKs = w.units()[MF].kidStage.jo;
    ok(mfKs.stage === 6 && f.mastery.jo.filter((i) => i.subject !== "Add and Subtract").length === MOST + 2, "the child's place and cards on the math facts are untouched");
    ok(w.uflLook("jo", "numbers", w.uflAll().numbers[0]).kind === "in" && w.uflNext("jo", Date.now()) === null, "now the child is on it, so the step is done");
    ok(/<b>Jo<\/b> \u00B7 Bigger Adding &amp; Subtracting Path: [^<]* started by itself\./.test(w.saMomDayHtml()), "Mom's Day says it started by itself", w.saMomDayHtml());
    // the family already has the unit, added from another device
    const f2 = fam().put(MF, "jo", 6, N6, 0), w2 = boot({ units: f2.units, mastery: f2.mastery, fam: ON, taken: [AS] });
    w2.rfListen(); w2.saAfterDrill("jo"); await tick(); await tick(); await tick();
    ok(w2.units()[MF].kidStage.jo.stage === 7 && w2.units()[MF].kidStage.jo.from === 6, "(every fact passed off, so the same drill save also moved the child up to the × and ÷ facts — the step still counts as met)");
    ok(txs(w2).some((t) => J(t) === J(["unitStudies/" + AS, "left"])) && !w2.units()[AS], "a unit another device added while this one was not looking is never overwritten", txs(w2));
    // two devices: the other one claimed today already
    const f3 = fam().put(MF, "jo", 6, N6, 0), w3 = boot({ units: f3.units, mastery: f3.mastery, fam: ON, remoteLast: Date.now() });
    w3.rfListen(); w3.G.ns.jo = {}; w3.uflAfterDrill("jo"); await tick(); await tick();
    ok(txs(w3).some((t) => t[1] === "left") && !w3.units()[AS], "a second device the same day: the claim is left, nothing starts"); }

  console.log("\n5. one new unit a day; the card limit");
  { for (const k of ["readFlow", "unitFeed", "unitFlow"]) {
      const f = fam().put(MF, "jo", 6, N6, 0), w = boot({ units: f.units, mastery: f.mastery, fam: ON, ns: { jo: { [k]: { lastAt: Date.now() } } } });
      w.rfListen(); const n = w.uflNext("jo", Date.now());
      ok(n && n.hold === "day" && w.uflAfterDrill("jo") === false && !txs(w).length, "a unit started today by " + k + ": this one waits for tomorrow", n);
      w.G.ns.jo[k].lastAt = Date.now() - DAY;
      ok(w.uflNext("jo", Date.now()).hold === "", "…and is free the next day"); }
    const f = fam().put(MF, "jo", 6, MOST, NB.UFL_CAP), w = boot({ units: f.units, mastery: f.mastery, fam: ON });
    w.rfListen(); const n = w.uflNext("jo", Date.now());
    ok(N6 - MOST >= NB.UFL_CAP ? (n && n.hold === "cap" && n.learning === NB.UFL_CAP && w.uflAfterDrill("jo") === false) : true, NB.UFL_CAP + " math cards still being learned: it waits", n);
    ok(/is ready to start\. It waits while \d+ cards of that family are still being learned/.test(w.uflMomDayHtml()) || N6 - MOST < NB.UFL_CAP, "Mom's Day says why it waits", w.uflMomDayHtml()); }

  console.log("\n6. left alone");
  { const step = (w) => w.uflAll().numbers[0];
    let f = fam().put(MF, "jo", 7, 3, 2), w = boot({ units: f.units, mastery: f.mastery, fam: ON }); w.rfListen();
    ok(w.uflLook("jo", "numbers", step(w)).kind === "past" && w.uflNext("jo", Date.now()) === null && w.uflAfterDrill("jo") === false, "a child already on the × and ÷ facts (past the stage) is NOT handed the younger unit");
    f.units[MF].kidStage.jo.from = 6;
    ok(w.uflLook("jo", "numbers", step(w)).kind === "due", "…but a child who has just moved up from the + and − facts here (finished them) still gets it");
    f = fam().put(MF, "jo", 5, 3, 2); w = boot({ units: f.units, mastery: f.mastery, fam: ON }); w.rfListen();
    ok(w.uflLook("jo", "numbers", step(w)).kind === "wait" && w.uflLook("jo", "numbers", step(w)).t.before === true && w.uflNext("jo", Date.now()) === null, "a child not yet at the + and − facts waits");
    f = fam().kid("jo"); w = boot({ units: f.units, mastery: f.mastery, fam: ON }); w.rfListen();
    ok(w.uflLook("jo", "numbers", step(w)).kind === "out" && w.uflNext("jo", Date.now()) === null, "a child not on the math facts at all: nothing");
    f = fam().put(MF, "jo", 6, N6, 0); f.mastery.jo.push({ id: "x", subject: "Add and Subtract", prompt: "mine", status: "active" }); w = boot({ units: f.units, mastery: f.mastery, fam: ON }); w.rfListen();
    ok(w.uflLook("jo", "numbers", step(w)).kind === "has" && w.uflAfterDrill("jo") === false, "a child who already has a card in that deck is left alone");
    f = fam().put(MF, "jo", 6, N6, 0).put(AS, "jo", 3, 1, 1); w = boot({ units: f.units, mastery: f.mastery, fam: ON }); w.rfListen();
    ok(w.uflLook("jo", "numbers", step(w)).kind === "in" && w.uflLook("jo", "numbers", step(w)).stage === 3 && w.uflAfterDrill("jo") === false && w.units()[AS].kidStage.jo.stage === 3, "a child already on the unit keeps their place");
    f = fam().put(MF, "jo", 6, N6, 0); w = boot({ units: f.units, mastery: f.mastery, fam: { numbers: { on: true, off: { [AS]: true } } } }); w.rfListen();
    ok(w.uflLook("jo", "numbers", step(w)).kind === "off" && w.uflAfterDrill("jo") === false, "a step the family switched off");
    for (const ans of ["own", "skip"]) {
      f = fam().put(MF, "jo", 6, N6, 0).kid("bo"); f.put(MF, "bo", 6, N6, 0); w = boot({ units: f.units, mastery: f.mastery, survey: (kid, row) => (kid === "jo" && row === "row:" + AS) ? ans : "ours" }); w.rfListen();
      const L = w.uflLook("jo", "numbers", step(w));
      ok(L.kind === "survey" && L.why === ans && w.uflNext("jo", Date.now()) === null && w.uflAfterDrill("jo") === false && !txs(w).length && !!w.uflNext("bo", Date.now()), "the setup survey says \"" + ans + "\" for this unit's subject for this child: nothing starts, though the path is on; a child whose answer is \"ours\" still gets it", L);
      ok(new RegExp(ans === "skip" ? "Your set-up answers say to skip this subject" : "Your set-up answers say you use your own for this subject").test(w.uflCardHtml("jo")) && J(w.G.asked[0]) === J(["jo", "row:" + AS]), "…and the card says why; the survey is asked about the unit that would start, for that child"); }
    f = fam().put(MF, "jo", 6, N6, 0); w = boot({ units: f.units, mastery: f.mastery, survey: () => null }); w.rfListen();
    ok(!!w.uflNext("jo", Date.now()), "a survey with no answer for the subject holds nothing");
    w = boot({ units: f.units, mastery: f.mastery, survey: () => { throw new Error("x"); } }); w.rfListen();
    ok(!!w.uflNext("jo", Date.now()), "a survey that fails holds nothing");
    f = fam().put(MF, "jo", 6, N6, 0).put(AS, "jo", 2, 1, 1); w = boot({ units: f.units, mastery: f.mastery, survey: () => "own" }); w.rfListen();
    ok(w.uflLook("jo", "numbers", step(w)).kind === "in" && w.units()[AS].kidStage.jo.stage === 2, "a child already on the unit keeps it whatever the survey says (nothing is taken away)");
    f = fam().put(MF, "jo", 6, N6, 0); w = boot({ units: f.units, mastery: f.mastery, fam: ON, dry: true }); w.rfListen();
    ok(w.uflNext("jo", Date.now()) && w.uflAfterDrill("jo") === false && !txs(w).length, "?dryrun=1: due is shown, nothing is claimed or started");
    w = boot({ units: f.units, mastery: f.mastery, fam: ON, ready: false }); w.rfListen();
    ok(w.uflAfterDrill("jo") === false && !txs(w).length, "before the units and drills have loaded: nothing");
    w = boot({ units: f.units, mastery: f.mastery, fam: ON, famLate: true }); w.rfListen();
    ok(w.uflAfterDrill("jo") === false && !txs(w).length, "before the family's switches have arrived: nothing");
    w = boot({ units: f.units, mastery: f.mastery, fam: ON, noDb: true });
    ok(w.uflAfterDrill("jo") === false, "no database: nothing");
    ok(w.uflAfterDrill("") === false && w.uflAfterDrill("a/b") === false, "a bad child id: nothing"); }

  console.log("\n7. the switches");
  { const f = fam().put(MF, "jo", 6, N6, 0).kid("bo"); f.put(MF, "bo", 6, N6, 0);
    let w = boot({ units: f.units, mastery: f.mastery }); w.rfListen();
    w.uflEdit("jo", "fam", "numbers");
    ok(J(wr(w)) === J([["update", "settings/unitFlow", { "numbers/on": false }]]) && !w.uflFamOn("numbers") && !w.uflOn("jo", "numbers") && !w.uflOn("bo", "numbers") && w.G.kept === "#ufl-card", "the whole family's switch off: ONE update of one field; every child follows it; the card redraws in place", wr(w));
    w.uflEdit("bo", "kid", "numbers");
    ok(J(wr(w)[1]) === J(["update", "notebookSettings/bo/unitFlow", { "numbers/on": true }]) && w.uflOn("bo", "numbers") && !w.uflOn("jo", "numbers") && w.uflNext("bo", Date.now()) && !w.uflNext("jo", Date.now()), "one child on while the family is off: only that child's own field, and it runs for that child only", wr(w)[1]);
    w.uflEdit("bo", "kid", "numbers");
    ok(J(wr(w)[2]) === J(["update", "notebookSettings/bo/unitFlow", { "numbers/on": null }]) && !w.uflOn("bo", "numbers"), "back off = the same as the family, so the child's own field is taken away, not kept", wr(w)[2]);
    w.uflEdit("jo", "fam", "numbers");
    ok(J(wr(w)[3]) === J(["update", "settings/unitFlow", { "numbers/on": null }]) && w.uflOn("jo", "numbers") && w.uflOn("bo", "numbers"), "the family's switch on again takes the field away (on is the default)");
    w.uflEdit("jo", "kid", "numbers");
    ok(J(wr(w)[4]) === J(["update", "notebookSettings/jo/unitFlow", { "numbers/on": false }]) && !w.uflOn("jo", "numbers") && w.uflOn("bo", "numbers") && !w.uflNext("jo", Date.now()) && w.uflNext("bo", Date.now()), "one child off while the family is on: only that child stops");
    w.uflEdit("bo", "step", "numbers", AS);
    ok(J(wr(w)[5]) === J(["update", "settings/unitFlow", { ["numbers/off/" + AS]: true }]) && w.uflStepOff("numbers", AS) && !w.uflNext("bo", Date.now()), "one step off for the family");
    w.uflEdit("bo", "step", "numbers", AS);
    ok(J(wr(w)[6]) === J(["update", "settings/unitFlow", { ["numbers/off/" + AS]: null }]) && w.uflNext("bo", Date.now()), "…and on again");
    const n0 = wr(w).length;
    w.uflEdit("jo", "fam", "nope"); w.uflEdit("jo", "fam", "science"); w.uflEdit("jo", "step", "numbers", "ghost"); w.uflEdit("a/b", "fam", "numbers"); w.uflEdit("jo", "what", "numbers");
    ok(wr(w).length === n0, "a family that is not one, a family with no step, a step that is not one, a bad child id, an unknown tap: nothing written");
    ok(!wr(w).some((x) => x[0] !== "update") && wr(w).every((x) => Object.keys(x[2]).length === 1), "every tap was one targeted update of one field");
    w = boot({ units: f.units, mastery: f.mastery, mom: false }); w.rfListen(); w.uflEdit("jo", "fam", "numbers");
    ok(!wr(w).length && w.uflCardHtml("jo") === "", "a kid: no card, and a tap writes nothing");
    w = boot({ units: f.units, mastery: f.mastery, dry: true }); w.rfListen(); w.uflEdit("jo", "fam", "numbers");
    ok(!wr(w).length && !w.uflFamOn("numbers") && /Dry run\. Nothing is saved\./.test(w.uflCardHtml("jo")), "?dryrun=1: the screen changes, nothing is written, and the card says so"); }

  console.log("\n8. the card, Mom's Day, and the reading path");
  { const f = fam().put(MF, "jo", 6, MOST, 2), w = boot({ units: f.units, mastery: f.mastery }); w.rfListen();
    let h = w.uflCardHtml("jo");
    ok(/id="ufl-card"/.test(h) && /\u{1F9ED} Unit paths/u.test(h) && /Numbers and operations/.test(h) && /Each family of units is on unless you turn it off here/.test(h), "the card: its name, the family, and that a path is on unless turned off");
    ok(/Bigger Adding &amp; Subtracting/.test(h) && /Starts at Adding &amp; taking away tens when Math Fluency \u00B7 \+ and \u2212 facts is mostly passed off\./.test(h) && /Ready\. It starts after the next drill/.test(h), "the step in plain words, and that it is ready", h.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").slice(0, 700));
    ok((h.match(/uflEdit\('jo','fam','numbers'\)/g) || []).length === 1 && (h.match(/uflEdit\('jo','kid','numbers'\)/g) || []).length === 1 && (h.match(/uflEdit\('jo','step','numbers','addsub_path'\)/g) || []).length === 1, "three switches: the whole family, this child, the step");
    ok(/<b>Jo<\/b> \u00B7 Bigger Adding &amp; Subtracting starts after the next drill\./.test(w.uflMomDayHtml()) && /id="ufl-note"/.test(w.saMomDayHtml()), "Mom's Day ▸ Heads-up says what starts next", w.uflMomDayHtml());
    w.uflEdit("jo", "fam", "numbers"); h = w.uflCardHtml("jo");
    ok(/The path is off, so nothing starts by itself/.test(h) && w.uflMomDayHtml() === "", "turned off: the card says nothing starts by itself, and Mom's Day says nothing");
    w.uflEdit("jo", "fam", "numbers");
    const c = w.card("jo");
    ok(c.indexOf('id="ugp-card"') >= 0 && c.indexOf('id="ufl-card"') > c.indexOf('id="ugp-card"'), "on the Notebook tab the card sits under the cards that were there");
    const f2 = fam().put(MF, "jo", 6, MOST - 2, 2), w2 = boot({ units: f2.units, mastery: f2.mastery, fam: ON }); w2.rfListen();
    ok(/starts soon \(2 more cards of \+ and \u2212 facts to pass off\)/.test(w2.uflMomDayHtml()), "…and what starts soon", w2.uflMomDayHtml());
    // the reading path still takes its turn first
    const NL = NB._ustCards(S.letters_path(), 3).length, f3 = fam().put("letters_path", "jo", 3, NL, 0).put(MF, "jo", 6, N6, 0), w3 = boot({ units: f3.units, mastery: f3.mastery, fam: ON });
    w3.rfListen(); w3.saAfterDrill("jo"); await tick(); await tick(); await tick();
    const T = txs(w3).map((t) => t[0]);
    ok(T.indexOf("notebookSettings/jo/readFlow/lastAt") >= 0 && T.indexOf("notebookSettings/jo/unitFlow/lastAt") < 0 && w3.units().word_families_path && !w3.units()[AS], "both due on one drill save: the reading path goes first and this one waits for tomorrow (one new unit a day)", T); }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
