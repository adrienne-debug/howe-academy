// ✎ ROUTEBUILD — start a second piece, side by side (slice 4 of PLAN_custom_paths_2026-12-02.md; her words 2026-12-02: "their custom
// path, you could have two things start at one time or simultaneously"; her answers 12/02–12/03: "No limit", the next piece "Start by
// itself", "Mom only"). Runs the WHOLE app (index.html's main script) in the demo-week sandbox: this tree, and the baseline = this tree
// minus the feature (the ROUTEBUILD block cut out, every line marked "// ✎ ROUTEBUILD" taken away). Made-up kids and the app's own
// starter paths only.
//   0 · wiring: one block, seven marked lines, nothing family-specific, the notes
//   1 · a kid with NO route: every reader byte for byte against the baseline (one source, ➡, rows for Dad and a kid, Math play / Number
//       of the Day context, the ➡ tap's own writes); Mom's row = the baseline + the one ✎ button
//   2 · starting a second piece (Mom): the route saved exactly as §5, targeted writes, a line and a ➡ per running piece, no cap
//   3 · same-deck pieces mixed one-and-one in the kid's deck order; no drill card moves; learning spots not raised
//   4 · the next piece starts by itself when ready, not before, once only (run twice; two devices at once); not-loaded data starts
//       nothing; only adds
//   5 · Dad's link sees the lines, no builder control, keeps ＋ Add; a kid sees nothing new
//   6 · ↩ Back to the typical path keeps every card; level, Number of the Day and the Shapes Path for a route kid
// run: node test_route_build.js            (add --png <dir> to save route-build-row.png, made-up kids, Google Chrome headless)
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 900) : "")); } };
const J = v => JSON.stringify(v);
const IDX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");

// ── 0 · wiring ──
console.log("── 0 · wiring ──");
const bA = IDX.indexOf("// ROUTEBUILD_START"), bB = IDX.indexOf("// ROUTEBUILD_END\n"), BLOCK = IDX.slice(bA, bB + "// ROUTEBUILD_END\n".length);
ok("one ROUTEBUILD block, right after ROUTESEE_END", bA > 0 && IDX.split("// ROUTEBUILD_START").length === 2 && IDX.indexOf("// ROUTESEE_END\n// ROUTEBUILD_START") > 0);
ok("its header is 6 lines or fewer, dated, quoting her words; the notes live in NOTES_notebook_hub_blocks.md § ROUTEBUILD",
  BLOCK.split("\n").findIndex(l => !/^\/\//.test(l)) <= 6 && /2026-12-02/.test(BLOCK.split("\n")[0]) && /two things start at one time or simultaneously/.test(BLOCK)
  && /No limit/.test(BLOCK) && /Start by itself/.test(BLOCK) && /Mom only/.test(BLOCK) && fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8").indexOf("## ROUTEBUILD") >= 0);
const MARK = "// ✎ ROUTEBUILD";
const LINES = IDX.split("\n").map(l => l + "\n").filter(l => l.indexOf(MARK) >= 0 && IDX.indexOf(l) < bA || l.indexOf(MARK) >= 0 && IDX.indexOf(l) > bB);
const WANT_LINES = [["_nsRoute", "rbAnswer(u,kid,ks,n)"], ["unitStageStatus", "rbNextOnTrack(u,ks,next,kid)"], ["unitStageMoveUp", "rbMoveUp(unitId,kid,tgt)"],
  ["_unitStageRowsHtml", "routeBuildRowHtml(u,k,esc,btn)"], ["routeSeeRowHtml", "rbHas(u,k)"], ["checkDrillsGraduation", "rbAfterDrill(kid)"]];
ok("six single marked lines outside the block, each once (" + WANT_LINES.map(w => w[0]).join(", ") + ")", LINES.length === 6 && WANT_LINES.every(w => LINES.filter(l => l.indexOf(w[1]) >= 0).length === 1)
  && LINES.every(l => IDX.split(l).length === 2), LINES.map(l => l.slice(0, 80)));
const fnText = (name) => { const a = IDX.indexOf("function " + name + "("); return IDX.slice(a, IDX.indexOf("\n}\n", a) + 3); };
ok("each sits where it should: in _nsRoute; in unitStageStatus after the typical next; in unitStageMoveUp after its questions; under ROUTESEE's row hook; first in routeSeeRowHtml; last in checkDrillsGraduation (which the drill's Save and the paper-drill grade call right after the scores are saved)",
  IDX.slice(IDX.indexOf("function _nsRoute("), IDX.indexOf("function nsKidRoute(")).indexOf("rbAnswer(") > 0
  && /let next=_ustStagesWithCards\(u\)\.find\(s=>s\.n>ks\.stage\)\|\|null;\n  if\(typeof rbNextOnTrack/.test(fnText("unitStageStatus"))
  && /keeps going too\.\"\)\) return; \}\n  if\(typeof rbMoveUp==="function"&&rbMoveUp\(unitId,kid,tgt\)\) return;/.test(fnText("unitStageMoveUp"))
  && /routeSeeRowHtml\(u,k,esc\);[^\n]*\n      if\(typeof routeBuildRowHtml==="function"\) h\+=routeBuildRowHtml\(u,k,esc,btn\);/.test(fnText("_unitStageRowsHtml"))
  && /function routeSeeRowHtml\(u,k,esc\)\{\n  if\(typeof rbHas==="function"&&rbHas\(u,k\)\) return "";/.test(IDX)
  && /\n  \}\);\n  try\{ if\(typeof rbAfterDrill==="function"\) rbAfterDrill\(kid\); \}catch\(e\)\{\}[^\n]*\n\}\n$/.test(fnText("checkDrillsGraduation"))
  && /masteryData\[masteryKid\]=items;[\s\S]{0,600}checkDrillsGraduation\(masteryKid,_preDrillsDone\)/.test(fnText("mastSaveResults"))
  && /masteryData\[kid\]=items;[\s\S]{0,400}checkDrillsGraduation\(kid,_pre\)/.test(IDX)
  && IDX.slice(IDX.indexOf("// PAPERDRILL_START"), IDX.indexOf("// PAPERDRILL_END")).indexOf("ROUTEBUILD") < 0);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|caleb|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
ok("no kid or family name in the block, the lines or this test", !NAMES.test(BLOCK + LINES.join("")) && !NAMES.test(fs.readFileSync(__filename, "utf8").replace(/const NAMES = [^\n]*\n/, "")));
ok("never the taken key `path`; every database path is the kid's own route, kid row, or Mastery", !/\/path"|\.path\b|path:/.test(BLOCK.replace(/^\/\/.*$/gm, ""))
  && (BLOCK.match(/db\.ref\("[^"]*"/g) || []).every(r => /^db\.ref\("(unitStudies\/"|mastery\/?"|mastery")$/.test(r)), BLOCK.match(/db\.ref\("[^"]*"/g));
ok("no whole-record .set() of a kid row; the route is claimed by a transaction; writes only when db && !_dryRun()",
  !/kidStage\/"\+kid\)\.set\(/.test(BLOCK) && /"\/route"\)\.transaction\(/.test(BLOCK) && /function _rbLive\(\)\{ return !!\(typeof db!=="undefined"&&db&&!\(typeof _dryRun==="function"&&_dryRun\(\)\)\); \}/.test(BLOCK)
  && (BLOCK.match(/\bdb\.ref\(/g) || []).length === BLOCK.split("\n").filter(l => /\bdb\.ref\(/.test(l)).reduce((n, l) => n + (l.match(/\bdb\.ref\(/g) || []).length, 0));
ok("no cap: the block never compares a count of pieces or tracks with a number, and asks no \"are you sure\" about how many",
  !/tracks\.length\s*[<>]=?\s*\d|pieces?\.length\s*[<>]=?\s*\d|are you sure|too many/i.test(BLOCK));
ok("no 🔀; no he / him / his / she / her in what a grown-up reads", BLOCK.indexOf("\u{1F500}") < 0 && !/\b(he|him|his|she|her|hers)\b/i.test((BLOCK.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n").replace(/\/\/.*$/gm, "").match(/'[^']*'|"[^"]*"/g) || []).join(" ")));

// ── the two worlds ──
let BI = require("./test_fixtures/mathwork_out.js").out(IDX).replace(BLOCK, "");   // ✏️ MATHWORK (2026-12-28) wraps some of its functions: taken out first
LINES.forEach(l => { BI = BI.replace(l, ""); });
ok("baseline = this tree minus the feature, nothing of it left", !/ROUTEBUILD|rbAnswer|rbHas|routeBuildRowHtml|rbAfterDrill|rbMoveUp|rbNextOnTrack/.test(BI)
  && BI.length === require("./test_fixtures/mathwork_out.js").out(IDX).length - BLOCK.length - LINES.reduce((n, l) => n + l.length, 0));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "routebuild-"));
fs.writeFileSync(path.join(dir, "index.html"), BI);
const clock = S.makeClock(Date.parse("2026-12-03T19:00:00-05:00")); clock.boot = clock.now;
const sched = S.makeScheduler(clock), DB = S.makeDb({}, clock, sched);   // NEW and B share one database (two devices of one family)
function boot(indexPath, name, db) { return S.bootDevice({ name, dev: "dev" + name, clock, sched, db, indexPath, family: { familyId: "demo" } }); }
const NEW = boot(path.join(__dirname, "index.html"), "A", DB), B = boot(path.join(__dirname, "index.html"), "B", DB);
const bclock = S.makeClock(clock.now); bclock.boot = bclock.now; const bsched = S.makeScheduler(bclock), BDB = S.makeDb({}, bclock, bsched);
const BASE = S.bootDevice({ name: "base", dev: "devbase", clock: bclock, sched: bsched, db: BDB, indexPath: path.join(dir, "index.html"), family: { familyId: "demo" } });
const esc = v => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const text = h => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
const tick = () => new Promise(r => setImmediate(r));

// The made-up family, built the app's own way in every world (Start = _ustApply, packs = their own Plan functions, in memory).
const ROSTER = ["sam", "ava", "max", "zoe", "ben", "lea", "kai", "ivy", "ned", "ola"];
const SEED = `(function(){
  Object.keys(unitStudies).forEach(k=>delete unitStudies[k]); for (const k of Object.keys(masteryData)) delete masteryData[k];
  const mfp=STARTER_UNITS.math_fluency_path(), sp=STARTER_UNITS.shapes_path(), lp=STARTER_UNITS.letters_path();
  unitStudies.math_fluency_path=mfp; unitStudies.shapes_path=sp; unitStudies.letters_path=lp; [mfp,sp,lp].forEach(u=>{ u.enrolled={}; u.kidStage={}; });
  const items=k=>{ let a=masteryData[k]; if(!Array.isArray(a)) a=masteryData[k]=(a?Object.values(a):[]); return a; };
  const enroll=(u,k,n)=>{ u.enrolled[k]=true; u.kidStage[k]={stage:n,knows:"",subject:"",map:"",ts:1700000000000+n}; };
  const start=(u,k,n)=>{ _ustApply(u,k,n,"","",""); };
  const place=(k,deck,names,status)=>{ const a=items(k); names.forEach(n=>{ n=String(n); let it=a.find(i=>i&&i.subject===deck&&String(i.prompt)===n);
    if(!it){ it={id:k+"_"+deck+"_"+n,subject:deck,type:deck.toLowerCase(),prompt:n,review_mode:"flash",drop_count:0,consecutive_correct:0,cycle:1}; a.push(it); }
    if(status==="on"){ it.status="active"; it.tier="weekly"; } else { it.status="introduction"; it.tier="daily"; } }); };
  const pack=(k,P)=>{ items(k).push(...P.items); items(k+"_custom_items").push(...P.bank); };
  const W=["one","two","three","four","five","six","seven","eight","nine","ten"];
  enroll(mfp,"sam",2); start(mfp,"sam",2); place("sam","Numbers",[11,12],"on");
  enroll(mfp,"zoe",1); start(mfp,"zoe",1); pack("zoe",mfpQlPlan("zoe")); enroll(sp,"zoe",1); start(sp,"zoe",1); sp.kidStage.zoe.stage=2; start(sp,"zoe",2);
  enroll(mfp,"lea",1); start(mfp,"lea",1); place("lea","Numbers",[1,2,3,4,5,6,7,8,9,10],"on"); place("lea","Counting",W,"on"); mfp.kidStage.lea.stage=2; start(mfp,"lea",2);
  enroll(mfp,"ava",2); start(mfp,"ava",2);
  enroll(mfp,"max",2); start(mfp,"max",2); masteryData.max_settings.cat_intro_max.Numbers=2; items("max").find(i=>i.subject==="Numbers"&&i.status==="introduction"&&i.prompt==="13").status="active";
  enroll(mfp,"kai",2); start(mfp,"kai",2); place("kai","Numbers",[11,12,13,14,15,16,17,18,19],"on"); place("kai","Counting",["eleven","twelve"],"on");
  enroll(mfp,"ivy",2); start(mfp,"ivy",2);
  enroll(mfp,"ned",2);
  enroll(sp,"ola",1); start(sp,"ola",1);
  momModeActive=true; adminPinUnlocked=true; _kioskD=function(){ return false; }; __asks=[]; confirm=function(m){ __asks.push(m); return true; };
  _haMastReady=true; _haUnitsReady=true;
})()`;
[NEW, B, BASE].forEach(W => W.run(SEED));
ok("every world holds the same made-up family", J(NEW.get("masteryData")) === J(BASE.get("masteryData")) && J(NEW.get("unitStudies")) === J(BASE.get("unitStudies")) && J(B.get("unitStudies")) === J(NEW.get("unitStudies")));
const U = (W, id) => W.get("unitStudies." + id);
const rows = (W, id, kids) => W.fn("_unitStageRowsHtml")(U(W, id), kids || ROSTER);
const q = (W, e) => W.run("JSON.stringify(" + e + ")");
const btn = '(bg,fg,bd)=>"b:"+bg+fg+bd';

// ── 1 · no route: byte for byte ──
console.log("\n── 1 · a kid with no route: byte for byte ──");
const VIEW = k => `(()=>{ const out={};
  ["number","shapes"].forEach(a=>{ out[a]=nsKidArea("${k}",a); const R=nsKidRoute("${k}",a); out[a+"R"]=R&&{stage:R.stage,level:R.level,w:[0,1,2,3,4,5,6,7,8,9,"2",{stage:3}].map(x=>R.when(x))};
    ["drill","notebook","games","sprint"].forEach(s=>{ out[a+s]=nsCardsFor("${k}",a,s); }); });
  ["math_fluency_path","shapes_path","letters_path"].forEach(id=>{ out[id]=unitStageStatus(unitStudies[id],"${k}"); out[id+"see"]=routeSeeRowHtml(unitStudies[id],"${k}",x=>x); });
  out.mp=typeof nbMathPlayCtx==="function"?nbMathPlayCtx("${k}"):null; out.num=typeof nbNumStageCtx==="function"?nbNumStageCtx("${k}"):null;
  out.lad=typeof nsLadLevel==="function"?nsLadLevel("${k}"):null; out.chips=typeof nsRowSkillsHtml==="function"?nsRowSkillsHtml(unitStudies.math_fluency_path,"${k}",x=>x):null;
  return out; })()`;
const NOROUTE = ["sam", "zoe", "lea", "ben", "ava", "max", "kai", "ivy", "ned", "ola"];
const viewBad = NOROUTE.filter(k => q(NEW, VIEW(k)) !== q(BASE, VIEW(k)));
ok("before any route: the one source, ➡'s next, what's running, chips, ladder level, Math play and Number of the Day — identical for all " + NOROUTE.length + " kids", !viewBad.length, viewBad);
const myLine = (W, id, k) => W.fn("routeBuildRowHtml")(U(W, id), k, esc, W.run(btn));
const BTN_RE = /<div style="margin-top:5px"><button onclick="rbOpenTap\('[a-z_]+','[a-z]+'\)" style="[^"]*">✎ Build [A-Z][a-z]+’s path<\/button><\/div>/g;
const onPath = { math_fluency_path: 8, shapes_path: 2, letters_path: 0 };
const momRowsOk = Object.keys(onPath).every(id => { const a = rows(NEW, id); return (a.match(BTN_RE) || []).length === onPath[id] && a.replace(BTN_RE, "") === rows(BASE, id); });
ok("Mom's rows = the baseline + the one ✎ button per path kid, nothing else (every unit)", momRowsOk);
ok("…the button is \"✎ Build <Kid>'s path\", only on the two path units, only for a kid on the path", text(myLine(NEW, "math_fluency_path", "sam")) === "✎ Build Sam’s path"
  && myLine(NEW, "math_fluency_path", "ben") === "" && ROSTER.every(k => myLine(NEW, "letters_path", k) === "") && text(myLine(NEW, "shapes_path", "ola")) === "✎ Build Ola’s path");
const as = (W, who) => W.run(who === "dad" ? "momModeActive=false; adminPinUnlocked=false; _kioskD=function(){ return true; }" : who === "kid" ? "momModeActive=false; adminPinUnlocked=false; _kioskD=function(){ return false; }" : "momModeActive=true; adminPinUnlocked=true; _kioskD=function(){ return false; }");
as(NEW, "dad"); as(BASE, "dad");
ok("Dad's link: every row on every unit byte for byte (no route anywhere)", ["math_fluency_path", "shapes_path", "letters_path"].every(id => rows(NEW, id) === rows(BASE, id)));
as(NEW, "kid"); as(BASE, "kid");
ok("a kid at the screen: every row byte for byte", ["math_fluency_path", "shapes_path", "letters_path"].every(id => rows(NEW, id) === rows(BASE, id)));
as(NEW, "mom"); as(BASE, "mom");
// ➡ for a kid with no route: the same writes and the same memory in both worlds
const tapMark = [DB.log.length, BDB.log.length];
[NEW, BASE].forEach(W => W.run("unitStageMoveUp('math_fluency_path','sam')"));
const wr = (L, m) => L.slice(m).map(x => x.op + " " + x.path + " " + (x.keys || []).join(","));
ok("➡ for a kid with no route: the very same writes, the same kid row and drills as the baseline", J(wr(DB.log, tapMark[0])) === J(wr(BDB.log, tapMark[1])) && wr(DB.log, tapMark[0]).length > 0
  && q(NEW, "[unitStudies.math_fluency_path.kidStage.sam,masteryData.sam,masteryData.sam_custom_items,masteryData.sam_bank_order||null]") === q(BASE, "[unitStudies.math_fluency_path.kidStage.sam,masteryData.sam,masteryData.sam_custom_items,masteryData.sam_bank_order||null]"),
  [wr(DB.log, tapMark[0]), wr(BDB.log, tapMark[1])]);
ok("…and no route was made for it (rbHas false; nothing under …/route)", NEW.run("rbHas(unitStudies.math_fluency_path,'sam')") === false && DB.get("unitStudies/math_fluency_path/kidStage/sam/route") === null);
const m1 = DB.log.length;
ok("by itself after a drill, for a kid with no route: nothing (0 started, 0 writes), even when the stage is ready", (() => {
  NEW.run("masteryData.lea.forEach(i=>{ if(i.subject==='Numbers'||i.subject==='Counting'){ i.status='active'; i.tier='weekly'; } })");
  const n = NEW.run("rbAfterDrill('lea')+rbAfterDrill('sam')+rbAfterDrill('zoe')+rbAfterDrill('ben')"); return n === 0 && DB.log.length === m1; })());

(async () => {
  // ── 2 · starting a second piece (Mom) ──
  console.log("\n── 2 · start a second piece, side by side ──");
  const route = (k, u) => JSON.parse(q(NEW, "(unitStudies." + (u || "math_fluency_path") + ".kidStage." + k + "||{}).route||null"));
  const before = JSON.parse(q(NEW, "{items:masteryData.ava,bank:masteryData.ava_custom_items,st:masteryData.ava_settings}"));
  let m = DB.log.length; NEW.run("__asks=[]; rbOpenTap('math_fluency_path','ava')");
  ok("the builder opens under the row and lists the pieces ava has no card of yet, each with ▶ Start", (() => { const t = text(myLine(NEW, "math_fluency_path", "ava"));
    return /✎ Ava’s path — start another piece now, side by side/.test(t) && /▶ Start Stage 3 · More & less 48 cards · Number Sense · new cards at a time 6 → 9/.test(t) && /▶ Start Numbers 21–100 80 cards · Numbers/.test(t)
      && /▶ Start Quick Look 20 cards · Quick Look/.test(t) && !/Start Stage 2 /.test(t) && !/Tens and ones/.test(t) && /New cards at a time now: 6 · Numbers 3 · Counting 3/.test(t) && /Load this week: /.test(t) && !/Back to the typical path/.test(t); })(),
    text(myLine(NEW, "math_fluency_path", "ava")));
  NEW.run("rbStartTap('math_fluency_path','ava','num100')"); await tick();
  const r1 = route("ava");
  ok("Start Numbers 21–100: one question first, then the route saved exactly {tracks:[[s2…s8],[num100]], started:{s2, num100}}", NEW.get("__asks").length === 1 && /side by side/.test(NEW.get("__asks")[0])
    && J(r1.tracks) === J([["s2", "s3", "s4", "s5", "s6", "s7", "s8"], ["num100"]]) && J(Object.keys(r1.started)) === J(["s2", "num100"]) && r1.started.s2 === 1700000000002 && r1.started.num100 === clock.now, r1);
  const order1 = JSON.parse(q(NEW, "masteryData.ava_bank_order"));
  ok("…the same in the database (the transaction), and nothing else on the kid row changed", J(DB.get("unitStudies/math_fluency_path/kidStage/ava/route")) === J(r1)
    && q(NEW, "Object.keys(unitStudies.math_fluency_path.kidStage.ava)") === J(["stage", "knows", "subject", "map", "ts", "route"]) && NEW.get("unitStudies.math_fluency_path.kidStage.ava.stage") === 2);
  const w2 = DB.log.slice(m);
  ok("targeted writes only: a transaction on ava's route, ONE multi-path Mastery update (ava's list), ava's Numbers deck order — no whole kid row, nobody else",
    J(w2.map(x => x.op + " " + x.path)) === J(["tx unitStudies/math_fluency_path/kidStage/ava/route", "update mastery", "set mastery/ava_bank_order/Numbers"]) && w2[1].keys.every(k => /^ava_custom_items\/\d+$/.test(k)) && w2[1].keys.length === 80, w2.map(x => x.op + " " + x.path));
  ok("only added: every card ava had is unchanged, in its place; 80 Numbers cards joined the list", (() => { const a = JSON.parse(q(NEW, "{items:masteryData.ava,bank:masteryData.ava_custom_items,st:masteryData.ava_settings}"));
    return J(a.items) === J(before.items) && J(a.bank.slice(0, before.bank.length)) === J(before.bank) && a.bank.length === before.bank.length + 80 && J(a.st) === J(before.st); })());
  m = DB.log.length; NEW.run("rbStartTap('math_fluency_path','ava','s4')"); await tick();
  const r2 = route("ava");
  ok("Start Stage 4 · Tens beside it: a third track [s4], s4 taken off track 1 (not started there), started.s4", J(r2.tracks) === J([["s2", "s3", "s5", "s6", "s7", "s8"], ["num100"], ["s4"]]) && !!r2.started.s4);
  ok("…its writes are the stage start's own, targeted (list, its deck settings), never kidStage/<kid>.set or enrolled",
    DB.log.slice(m).every(x => /^unitStudies\/math_fluency_path\/kidStage\/ava\/route$|^mastery\/ava(_custom_items|_settings\/[a-z_]+|_bank_order\/[A-Za-z ]+)?$/.test(x.path)) && !DB.log.slice(m).some(x => x.op === "set" && /kidStage\/ava$|enrolled/.test(x.path)), DB.log.slice(m).map(x => x.op + " " + x.path));
  const rowA = text(rows(NEW, "math_fluency_path", ["ava"]));
  ok("the row: the stage line keeps its ➡ (track 1's next, Stage 3); one line per other running piece; when track 1 moves on; new cards at a time",
    /Stage 2 · Numbers 11–20 .*➡ Start Stage 3: More & less/.test(rowA) && /🧭 Ava’s own path — side by side: ▶ Numbers 21–100 \(side by side\) · 0 of 80 on the ladder · 80 not started yet ▶ Stage 4 · Tens \(side by side\) · 0 of 24 on the ladder · learning 3/.test(rowA)
    && /After Stage 2: Stage 3 · More & less starts by itself when it’s ready\./.test(rowA) && /New cards at a time: 9 · Numbers 3 · Counting 3 · Number Sense 3/.test(rowA) && rowA.indexOf("🧭 Running beside") < 0, rowA);
  NEW.run("__asks=[]"); ["quicklook", "s6", "s5", "s7", "s1"].forEach(id => NEW.run("rbStartTap('math_fluency_path','ava','" + id + "')")); await tick();
  const r3 = route("ava");
  ok("no limit (her answer): five more pieces start one after another — 8 tracks, one question each, none about how many", r3.tracks.length === 8 && NEW.get("__asks").length === 5
    && NEW.get("__asks").every(a => /^Start .* now, side by side\?/.test(a) && !/sure|many|limit/i.test(a)) && ["quicklook", "s6", "s5", "s7", "s1"].every(id => !!r3.started[id]));
  ok("…each running piece has its own line on the row", ["Numbers 21–100", "Stage 4 · Tens", "Quick Look", "Stage 6 · + and − facts", "Stage 5 · Number partners", "Stage 7 · × and ÷ facts", "Stage 1 · Numbers 1–10"]
    .every(l => text(rows(NEW, "math_fluency_path", ["ava"])).indexOf("▶ " + l + " (side by side)") >= 0));
  ok("starting the same piece twice adds nothing (the claim is refused)", (() => { const n0 = DB.log.length, c0 = q(NEW, "masteryData.ava.length"); NEW.run("rbStart('math_fluency_path','ava','s4','side')");
    return q(NEW, "masteryData.ava.length") === c0 && DB.log.slice(n0).every(x => x.op === "tx"); })());
  ok("level = the highest stage started (7); the one source marks running stages now, the row's stage now, unstarted above not yet",
    q(NEW, "(()=>{ const R=nsKidRoute('ava','number'); return [R.stage,R.level,[1,2,3,4,5,6,7,8].map(n=>R.when(n))]; })()") === J([2, 7, ["now", "now", "notyet", "now", "now", "now", "now", "notyet"]]),
    q(NEW, "(()=>{ const R=nsKidRoute('ava','number'); return [R.stage,R.level,[1,2,3,4,5,6,7,8].map(n=>R.when(n))]; })()"));

  // ── 3 · same deck: mixed one-and-one ──
  console.log("\n── 3 · same deck: mixed one-and-one ──");
  const order = JSON.parse(q(NEW, "masteryData.ava_bank_order"));
  const drillOf = d => new Set(JSON.parse(q(NEW, "masteryData.ava.filter(i=>i.subject==='" + d + "').map(i=>String(i.prompt))")));
  const inDrill = drillOf("Numbers"), wait1 = order1.Numbers.filter(n => !inDrill.has(n)), waitN = order.Numbers.filter(n => !inDrill.has(n));
  ok("two pieces, one deck (Numbers): the 11–20 cards not started yet and the 21–100 pack take turns, one each (14, 21, 15, 22, … 20, 27, 28, 29 …; NUM100ORDER 2026-12-18: the pack counts on from 21)",
    J(wait1.slice(0, 16)) === J(["14", "21", "15", "22", "16", "23", "17", "24", "18", "25", "19", "26", "20", "27", "28", "29"]), wait1.slice(0, 16));
  ok("three pieces, one deck (Numbers 1–10 started too): all three take turns (14, 21, 1, 15, 22, 2 …)",
    J(waitN.slice(0, 12)) === J(["14", "21", "1", "15", "22", "2", "16", "23", "3", "17", "24", "4"]), waitN.slice(0, 12));
  ok("…no card already in the drill moved: 11, 12, 13 still first, in their order", J(order.Numbers.slice(0, 3)) === J(["11", "12", "13"]) && J(order.Numbers.filter(n => inDrill.has(n))) === J(["11", "12", "13"]));
  const cOwn = JSON.parse(q(NEW, "(()=>{ const o={}; [1,2,4].forEach(n=>_ustCards(unitStudies.math_fluency_path,n).forEach(c=>{ if(c._dk==='Counting') o[c.name]=n; })); return o; })()"));
  const cDrill = drillOf("Counting"), cWait = (order.Counting || []).filter(n => !cDrill.has(n)).map(n => cOwn[n]);
  ok("Counting (Stages 1, 2 and 4 share it) is mixed the same way; Quick Look, a deck of its own, gets no saved order",
    cWait.length > 6 && new Set(cWait.slice(0, 3)).size === 3 && J(cWait.slice(3, 6)) === J(cWait.slice(0, 3)) && !("Quick Look" in order), cWait.slice(0, 8));
  ok("learning spots NOT raised: no deck has more cards learning than its number; Numbers and Counting still 3", JSON.parse(q(NEW, "(()=>{ const st=masteryData.ava_settings, c={}; masteryData.ava.forEach(i=>{ if(i.status==='introduction') c[i.subject]=(c[i.subject]||0)+1; }); return Object.keys(c).every(d=>c[d]<=mastIntroMaxFor(d,{cat_intro_max:st.cat_intro_max,max_intro_per_cat:3}))&&c.Numbers===3&&c.Counting===3; })()")));
  m = DB.log.length; NEW.run("rbStartTap('math_fluency_path','max','num100')"); await tick();
  ok("a kid whose own Numbers number is 2 keeps 2, and no new Numbers card starts while 2 are learning", q(NEW, "[masteryData.max_settings.cat_intro_max.Numbers, masteryData.max.filter(i=>i.subject==='Numbers'&&i.status==='introduction').length]") === J([2, 2]));
  m = DB.log.length; NEW.run("rbStartTap('math_fluency_path','max','s1')"); await tick();
  ok("…starting a stage in that deck keeps it too: still 2, still 2 learning, and the stage's own number (3) is never written over it",
    q(NEW, "[masteryData.max_settings.cat_intro_max.Numbers, masteryData.max.filter(i=>i.subject==='Numbers'&&i.status==='introduction').length]") === J([2, 2])
    && !DB.log.slice(m).some(x => /cat_intro_max/.test(x.path) && (x.keys || []).indexOf("Numbers") >= 0) && DB.log.slice(m).some(x => x.path === "mastery/max_custom_items"));

  // ── 4 · the next piece starts by itself ──
  console.log("\n── 4 · the next piece starts by itself ──");
  NEW.run("rbStartTap('math_fluency_path','kai','quicklook')"); await tick();
  B.run("unitStudies.math_fluency_path.kidStage.kai.route=" + q(NEW, "unitStudies.math_fluency_path.kidStage.kai.route") + "; masteryData.kai=" + q(NEW, "masteryData.kai") + "; masteryData.kai_custom_items=" + q(NEW, "masteryData.kai_custom_items") + "; masteryData.kai_bank_order=" + q(NEW, "masteryData.kai_bank_order||null"));
  const kaiBefore = q(NEW, "masteryData.kai");
  m = DB.log.length;
  ok("not before: Stage 2 one card short of ready → after the drill nothing starts, nothing is written", NEW.run("rbAfterDrill('kai')") === 0 && DB.log.length === m);
  const ready = "_ustCards(unitStudies.math_fluency_path,2).forEach(c=>{ let it=masteryData.kai.find(i=>i&&i.subject===c._dk&&String(i.prompt)===String(c.name)); if(!it){ it={id:'kai_x_'+c.name,subject:c._dk,type:c._dk.toLowerCase(),prompt:c.name,review_mode:'flash',drop_count:0,consecutive_correct:0,cycle:1}; masteryData.kai.push(it); } it.status='active'; it.tier='weekly'; })";
  const notLoaded = [];
  [["_haMastReady=false", "the drills not arrived yet"], ["_haUnitsReady=false", "the units not arrived yet"], ["_dryRun=function(){ return true; }", "a ?dryrun=1 copy"]].forEach(([set, why]) => {
    NEW.run("__keepDry=_dryRun; " + set); NEW.run(ready); const n0 = DB.log.length, r = NEW.run("rbAfterDrill('kai')");
    NEW.run("_haMastReady=true; _haUnitsReady=true; _dryRun=__keepDry; masteryData.kai=" + kaiBefore); if (r !== 0 || DB.log.length !== n0) notLoaded.push(why); });
  ok("not-loaded data starts nothing: the drills or the units not arrived yet, or a dry-run copy → 0 started, 0 writes, even with Stage 2 ready", !notLoaded.length, notLoaded);
  ok("an empty or missing list never looks ready: ned (on the path, no cards) with a route → nothing", (() => { NEW.run("unitStudies.math_fluency_path.kidStage.ned.route={tracks:[['s2','s3']],started:{s2:1}}; delete masteryData.ned");
    const n0 = DB.log.length, r = NEW.run("rbAfterDrill('ned')"); NEW.run("masteryData.ned=[]"); const r2 = NEW.run("rbAfterDrill('ned')"); NEW.run("delete unitStudies.math_fluency_path.kidStage.ned.route"); return r === 0 && r2 === 0 && DB.log.length === n0; })());
  NEW.run(ready); B.run(ready.replace(/masteryData\.kai/g, "masteryData.kai"));
  const kaiItems0 = JSON.parse(q(NEW, "masteryData.kai")), kaiBank0 = JSON.parse(q(NEW, "masteryData.kai_custom_items"));
  m = DB.log.length;
  // two devices, the same moment: both saved a drill and both see Stage 2 ready
  const nA = NEW.run("rbAfterDrill('kai')"), nB = B.run("rbAfterDrill('kai')"); await tick(); await tick();
  const w4 = DB.log.slice(m);
  const kr = JSON.parse(J(DB.get("unitStudies/math_fluency_path/kidStage/kai")));
  ok("ready → Stage 3 starts by itself on track 1: the route says started.s3; the kid row says Stage 3 (from 2), the rest kept", !!kr.route.started.s3 && kr.stage === 3 && kr.from === 2 && J(kr.route.tracks) === J([["s2", "s3", "s4", "s5", "s6", "s7", "s8"], ["quicklook"]]));
  ok("…on two devices at the same moment: both asked, ONE claim committed, ONE device added the cards", nA === 1 && nB === 1 && w4.filter(x => x.op === "tx").length === 2 && w4.filter(x => x.op === "tx" && x.committed).length === 1
    && new Set(w4.filter(x => x.op !== "tx").map(x => x.dev)).size === 1, w4.map(x => x.dev + " " + x.op + " " + x.path + (x.op === "tx" ? " " + x.committed : "")));
  const dbKai = DB.get("mastery/kai") || {};
  const s3n = new Set(JSON.parse(q(NEW, "_ustCards(unitStudies.math_fluency_path,3).map(c=>c._dk+'|'+c.name)")));
  const s3inDb = Object.values(dbKai).filter(i => i && s3n.has(i.subject + "|" + i.prompt));
  ok("…no card twice: Stage 3's first 3 learning cards written once, its 48 in the list once", s3inDb.length === 3 && new Set(s3inDb.map(i => i.prompt)).size === 3
    && Object.values(DB.get("mastery/kai_custom_items") || {}).filter(b => b && s3n.has(b.cat + "|" + b.name)).length === 48);
  ok("…the same writes as ➡ (list, deck settings) + route.started, the kid row by targeted fields (stage, knows, subject, map, ts, from) — no .set of the row",
    w4.some(x => x.op === "update" && x.path === "unitStudies/math_fluency_path/kidStage/kai" && J(x.keys) === J(["stage", "knows", "subject", "map", "ts", "from"])) && !w4.some(x => x.op === "set" && /kidStage\/kai$/.test(x.path))
    && w4.some(x => x.path === "mastery/kai") && w4.some(x => x.path === "mastery/kai_custom_items"));
  ok("…only added: every card kai had is unchanged, in its place; the list only grew", (() => { const a = JSON.parse(q(NEW, "masteryData.kai")), b = JSON.parse(q(NEW, "masteryData.kai_custom_items"));
    return J(a.slice(0, kaiItems0.length)) === J(kaiItems0) && J(b.slice(0, kaiBank0.length)) === J(kaiBank0) && a.length === kaiItems0.length + 3 && b.length === kaiBank0.length + 48; })());
  m = DB.log.length; NEW.run("unitStudies.math_fluency_path.kidStage.kai=" + J(kr));
  ok("run again (the next drill): Stage 3 is not ready → nothing; and asking for Stage 3 again by itself is refused, nothing added",
    NEW.run("rbAfterDrill('kai')") === 0 && DB.log.length === m && (NEW.run("rbStart('math_fluency_path','kai','s3','auto',0)"), true));
  await tick();
  ok("…(the refused claim is the only thing logged)", DB.log.slice(m).every(x => x.op === "tx" && !x.committed) && q(NEW, "masteryData.kai.length") === String(kaiItems0.length + 3));
  ok("Quick Look's track: ready but nothing after it on its track → nothing starts; it is never \"on a date\" (no time in the rule)", (() => {
    NEW.run("masteryData.kai.forEach(i=>{ if(i.subject==='Quick Look'){ i.status='active'; i.tier='weekly'; } }); for(let n=1;n<=20;n++) if(!masteryData.kai.some(i=>i.subject==='Quick Look'&&String(i.prompt)===String(n))) masteryData.kai.push({id:'kq'+n,subject:'Quick Look',prompt:String(n),status:'active',tier:'weekly'})");
    const n0 = DB.log.length; return NEW.run("rbAfterDrill('kai')") === 0 && DB.log.length === n0 && !/Date\.now\(\)\s*[<>]|getDay\(|getMonth\(|new Date\(/.test(BLOCK.slice(BLOCK.indexOf("function rbAfterDrill("), BLOCK.indexOf("function _rbSpots("))); })());
  ok("the drill's graduation check (run after every drill save and paper grade) asks for it once, with that kid", (() => {
    NEW.run("__rbKeep=rbAfterDrill; __rbCalls=[]; rbAfterDrill=function(k){ __rbCalls.push(k); return 0; }; checkDrillsGraduation('kai',drillsCompletedCats('kai')); rbAfterDrill=__rbKeep");
    return q(NEW, "__rbCalls") === J(["kai"]); })());
  ok("a track's next piece that's an extra or a stage starts the same way (rbAfterDrill → rbStart \"auto\" → the transaction)", /rbStart\(unitId,kid,at\.next,"auto",ti\)/.test(BLOCK));

  // ── 5 · Dad's link and a kid ──
  console.log("\n── 5 · who sees what ──");
  const momLines = text(myLine(NEW, "math_fluency_path", "ava"));
  as(NEW, "dad");
  const dadLine = myLine(NEW, "math_fluency_path", "ava"), dadRow = rows(NEW, "math_fluency_path", ["ava", "sam"]);
  ok("Dad's link: the same path lines, read-only — no ✎, no ▶ Start, no ➡ … now, no ↩ (no builder control at all)", /🧭 Ava’s own path/.test(text(dadLine)) && momLines.indexOf(text(dadLine)) === 0
    && !/rbOpenTap|rbStartTap|rbNextTap|rbBackTap|<button/.test(dadLine) && !/✎/.test(text(dadRow)));
  ok("…and keeps \"＋ Add\" for a pack (the extras' own line, unchanged)", /＋ Add Tens and ones|＋ Add Numbers 21–100|＋ Add Quick Look/.test(text(rows(NEW, "math_fluency_path", ["sam"]))) && /mfpNum100Add|mfpQlAdd/.test(rows(NEW, "math_fluency_path", ["sam"])));
  const n5 = DB.log.length, r5 = J(route("ava"));
  NEW.run("rbStartTap('math_fluency_path','ava','s8'); rbOpenTap('math_fluency_path','ava'); rbBackTap('math_fluency_path','ava'); rbStart('math_fluency_path','ava','s8','side')"); await tick();
  ok("…a builder tap from Dad's link does nothing (Mom only): no write, the route unchanged", DB.log.length === n5 && J(route("ava")) === r5);
  as(NEW, "kid");
  ok("a kid at the screen: nothing of it (\"\" for a route kid too)", myLine(NEW, "math_fluency_path", "ava") === "" && !/🧭|✎/.test(text(rows(NEW, "math_fluency_path", ["ava", "sam"]))));
  as(NEW, "mom");

  // ── 6 · back to the typical path; level, Number of the Day, Shapes ──
  console.log("\n── 6 · back to the typical path, and the rest ──");
  NEW.run("rbStartTap('math_fluency_path','ivy','s3')"); await tick();
  ok("ivy (Stage 2) with More & less beside it: level 3, Number of the Day still one number a day (one starting numeral, Numbers only)", (() => {
    const R = JSON.parse(q(NEW, "(()=>{ const R=nsKidRoute('ivy','number'); return [R.level,R.when(3),R.when(2)]; })()")), N = JSON.parse(q(NEW, "nbNumStageCtx('ivy')"));
    return J(R) === J([3, "now", "now"]) && N && typeof N.from === "number" && N.numerals.every(n => n <= 20); })(), q(NEW, "nbNumStageCtx('ivy')"));
  ok("the Math play wire hands both running stages as \"now\" (the page reads them as today; sharing the week is slice 5, not built)", (() => {
    const M = JSON.parse(q(NEW, "nbMathPlayCtx('ivy')")); return !M || M.on === false || (M.level === 3 && M.cards.some(c => c.stage === 3 && c.when === "now") && M.cards.some(c => c.stage === 2 && c.when === "now")); })());
  const ivyCards = q(NEW, "[masteryData.ivy,masteryData.ivy_custom_items,masteryData.ivy_bank_order,masteryData.ivy_settings]"), ivyRow = JSON.parse(q(NEW, "unitStudies.math_fluency_path.kidStage.ivy"));
  NEW.run("__asks=[]; rbOpenTap('math_fluency_path','ivy')");
  ok("the open builder shows ↩ Back to the typical path once a route exists", /↩ Back to the typical path/.test(text(myLine(NEW, "math_fluency_path", "ivy"))));
  m = DB.log.length; NEW.run("rbBackTap('math_fluency_path','ivy')"); await tick();
  ok("↩ Back to the typical path: one question, then ONE targeted remove of ivy's route; every card, list, order and setting kept; the rest of the row kept",
    NEW.get("__asks").length === 1 && /Every card stays/.test(NEW.get("__asks")[0]) && J(DB.log.slice(m).map(x => x.op + " " + x.path)) === J(["remove unitStudies/math_fluency_path/kidStage/ivy/route"])
    && q(NEW, "[masteryData.ivy,masteryData.ivy_custom_items,masteryData.ivy_bank_order,masteryData.ivy_settings]") === ivyCards
    && (() => { const r = JSON.parse(q(NEW, "unitStudies.math_fluency_path.kidStage.ivy")); delete ivyRow.route; return J(r) === J(ivyRow); })());
  ok("…ivy is on the typical path again: no route, ➡ by number (Stage 3), level = the stage", NEW.run("rbHas(unitStudies.math_fluency_path,'ivy')") === false
    && q(NEW, "[unitStageStatus(unitStudies.math_fluency_path,'ivy').next.n, nsKidRoute('ivy','number').level]") === J([3, 2]));
  NEW.run("rbStartTap('shapes_path','ola','s3')"); await tick();
  ok("the Shapes Path gets the same: Solid shapes beside Basic shapes — its own line, the route on the Shapes unit's kid row only", J(route("ola", "shapes_path")) !== "null"
    && J(route("ola", "shapes_path").tracks) === J([["s1", "s2", "s4", "s5", "s6", "s7", "s8", "s9", "s10", "s11", "s12", "s13", "s14", "s15", "s16", "s17", "s18", "s19", "s20"], ["s3"]]) /* SHAPESUP (2026-12-13): stages 4 and 5 stay on the main line · SHAPESANG (2026-12-24): so does stage 6 · GEOVOL (2026-12-25): so do stages 7–10 · GEOM78 (2026-12-28): so do stages 11–20 */ && /▶ Stage 3 · Solid shapes \(side by side\)/.test(text(rows(NEW, "shapes_path", ["ola"]))) && route("ola") === null);
  ok("no route kid was touched by any of this: their views still match the baseline", ["sam", "zoe", "ben"].every(k => { const v = JSON.parse(q(NEW, VIEW(k))), b = JSON.parse(q(BASE, VIEW(k)));
    delete v.math_fluency_path; delete b.math_fluency_path; return J(v) === J(b); }));
  ok("the sandbox ran with no errors", !sched.errors.length && !bsched.errors.length, sched.errors.slice(0, 2));

  picture();
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("  FAIL- crashed: " + (e && e.stack || e)); process.exit(1); });

// ── the picture (made-up kids; --png <dir>) ──
function picture() {
  if (!process.argv.includes("--png")) return;
  const chrome = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (!fs.existsSync(chrome)) { console.log("  picture — SKIPPED (no Google Chrome at " + chrome + ")"); return; }
  const out = path.resolve(process.argv[process.argv.indexOf("--png") + 1] || ".");
  NEW.run("rbOpen={unitId:'math_fluency_path',kid:'ava'}");
  const card = (title, html) => '<div class="card"><div class="t">' + title + '</div><div style="display:flex">' + html + '</div></div>';
  const body = [card("🧮 Math Fluency Path · Mom · a kid with pieces side by side, the builder open", rows(NEW, "math_fluency_path", ["ava"])),
    card("🧮 Math Fluency Path · Mom · a kid on the typical path (one new button)", rows(NEW, "math_fluency_path", ["sam"]))].join("");
  NEW.run("rbOpen=null"); as(NEW, "dad");
  const body2 = card("🧮 Math Fluency Path · Dad's link · the same lines, read-only", rows(NEW, "math_fluency_path", ["ava"])); as(NEW, "mom");
  const html = '<!doctype html><html><head><meta charset="utf-8"><style>:root{--border:#e5e7eb;--muted:#6b7280}body{font-family:"DM Sans",Helvetica,Arial,sans-serif;background:#f5f3ef;margin:0;padding:14px;width:760px}'
    + '.card{background:#fff;border-radius:14px;padding:10px 14px 4px;margin-bottom:12px;box-shadow:0 1px 3px rgba(0,0,0,.08)}.t{font-size:12px;font-weight:800;color:#6b21a8;margin-bottom:2px}</style></head><body>' + body + body2 + '</body></html>';
  const f = path.join(dir, "route-build.html"); fs.writeFileSync(f, html);
  try { cp.execFileSync(chrome, ["--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=" + path.join(dir, "profile"), "--hide-scrollbars", "--force-device-scale-factor=2",
    "--window-size=790,2000", "--screenshot=" + path.join(out, "route-build-row.png"), "file://" + f], { stdio: "ignore", timeout: 120000 }); console.log("  saved " + path.join(out, "route-build-row.png")); }
  catch (e) { console.log("  picture — Chrome failed: " + e.message); }
}
