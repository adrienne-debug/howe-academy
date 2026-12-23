// 🧩 NSEXTRAS — one list of extras (slice 2 of PLAN_custom_paths_2026-12-02.md §7, §10; her words 2026-12-02: "parents could make
// their own custom paths for their kid", and "Yes, start them"). The three packs beside the stage (Numbers 21–100, Quick Look, Tens
// and ones) in ONE table that every reader goes through.
// Runs the WHOLE app (index.html's main script) in the demo-week sandbox, twice: this tree, and BEFORE = this tree with every swap
// of this change undone (test_fixtures/ns_extras_before.json holds each swap's new and old text, so BEFORE is the tree as it was).
// Made-up kids and the app's own starter path only. Checks:
//  · the list's shape: each row points at its pack's own cards, deck, label, tap; the strand agrees with the one source's rule;
//  · one status / "really has" rule for every pack, equal to each pack's own status function;
//  · the kid row's ＋ Add / has lines: BYTE FOR BYTE as before for every state (no pack, offered, added, part-learned, all three);
//  · a kid with NO pack: every surface byte for byte (row, skills chips, games, Number Train, ctx.mathPlay, what's running);
//  · a kid WITH a pack: only the expected surfaces move (skills chips count pack cards the kid has; what's running lists Tens and
//    ones; ctx.mathPlay gets Quick Look and Tens and ones cards too), and each pack is seen by every reader;
//  · the hub's rule kept: pack cards are "this stage" through stage 4 and a look back from stage 5 (min(stage, 4));
//  · nothing written: no db call, no localStorage key, the drills and the unit come back unchanged.
// run: node test_ns_extras.js
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 900) : "")); } };
const J = v => JSON.stringify(v);
const IDX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const SWAPS = JSON.parse(fs.readFileSync(path.join(__dirname, "test_fixtures", "ns_extras_before.json"), "utf8"));

// ── 0 · wiring ──
console.log("── wiring ──");
const bA = IDX.indexOf("// NSEXTRAS_START"), bB = IDX.indexOf("// NSEXTRAS_END\n"), BLOCK = IDX.slice(bA, bB + "// NSEXTRAS_END\n".length);
ok("one NSEXTRAS block, right after NSROUTE_END, inside the one source (NSSOURCE)", bA > 0 && IDX.split("// NSEXTRAS_START").length === 2
  && IDX.indexOf("// NSROUTE_END\n// NSEXTRAS_START") > 0 && bA > IDX.indexOf("// NSSOURCE_START") && bB < IDX.indexOf("// NSSOURCE_END"));
ok("its header is dated and quotes her words; the long notes live in NOTES_notebook_hub_blocks.md § NSEXTRAS",
  /2026-12-02/.test(BLOCK.split("\n")[0]) && /custom paths for their kid/.test(BLOCK) && /NOTES_notebook_hub_blocks\.md § NSEXTRAS/.test(BLOCK)
  && fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8").indexOf("## NSEXTRAS") >= 0);
ok("no Firebase, no storage, no write of any kind in the block", !/db\.ref|\bdb\b|\.set\(|\.update\(|\.remove\(|\.transaction\(|HA_LS|localStorage|setItem|kidStage\[[^\]]*\]\s*=/.test(BLOCK));
ok("no `route`, no new setting: the block reads kidStage / enrolled only to draw the row", !/\.route\b|route:|_settings\//.test(BLOCK));
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|caleb|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
ok("no kid or family name in the block or this test", !NAMES.test(BLOCK) && !NAMES.test(fs.readFileSync(__filename, "utf8").replace(/const NAMES = [^\n]*\n/, "")));
ok("no 🔀", BLOCK.indexOf("\u{1F500}") < 0);
const HOOK = '      if(typeof nsExtrasRowHtml==="function") h+=nsExtrasRowHtml(u,k,esc,btn);';
const fA = IDX.indexOf("function _unitStageRowsHtml("), FN = IDX.slice(fA, IDX.indexOf("\n}\n", fA) + 3);
ok("the kid row draws the packs with ONE line (the loop), right after the skills chips; no pack is named in the row any more",
  FN.split(HOOK).length === 2 && /h\+=nsRowSkillsHtml\(u,k,esc\);[^\n]*\n      if\(typeof nsExtrasRowHtml/.test(FN) && !/mfpNum100RowHtml|mfpQlRowHtml|mfpToRowHtml/.test(FN));
const bodyOf = (f, end) => { const i = IDX.indexOf(f); return i < 0 ? "" : IDX.slice(i, IDX.indexOf(end, i) + end.length); };
const READERS = [bodyOf("function _nsgForms(", "\n}\n"), bodyOf("function ntrainHeld(", "return a; }"), bodyOf("function nbMpLinePack(", "\n}\n"), bodyOf("function _rsPacks(", "\n")];
ok("the readers name no pack one by one: _nsgForms, ntrainHeld, nbMpLinePack, _rsPacks go through the list",
  READERS.every(b => b && /nsExtra/.test(b) && !/_mfpNum100Cards|_mfpQlCards|_mfpToCards|mfpNum100Status|MFP_QL_DECK|MFP_TO_DECK/.test(b)), READERS.map(b => b.slice(0, 60)));

// ── the two worlds ──
let BI = IDX; const undone = [];
for (let i = SWAPS.length - 1; i >= 0; i--) { const s = SWAPS[i]; if (BI.split(s.now).length === 2) { BI = BI.replace(s.now, () => s.was); undone.push(s.step); } }
ok("BEFORE = this tree with each of the " + SWAPS.length + " swaps undone (each new text found once)", undone.length === SWAPS.length && !/NSEXTRAS|nsExtra/.test(BI.replace(/\/\/ ROUTEBUILD_START[\s\S]*?\/\/ ROUTEBUILD_END\n/, "")), undone);   // ✎ ROUTEBUILD (slice 4) reads the list behind typeof guards
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nsextras-"));
fs.writeFileSync(path.join(dir, "index.html"), BI);
function boot(indexPath) {
  const clock = S.makeClock(Date.parse("2026-12-02T15:00:00-05:00")); clock.boot = clock.now;
  const sched = S.makeScheduler(clock), db = S.makeDb({}, clock, sched);
  const dev = S.bootDevice({ name: "A", dev: "devA", clock, sched, db, indexPath, family: { familyId: "demo" } });
  return { dev, db, clock, run: e => dev.run(e) };
}
const NEW = boot(path.join(__dirname, "index.html")), OLD = boot(path.join(dir, "index.html"));

// ── the made-up family, built the app's own way in BOTH worlds (Start = _ustApply, packs = their own Plan functions, in memory) ──
// no pack: sam (stage 2), ava (stage 1), lea (stage 4, Tens and ones offered), rex (on the unit's stages but not on its roll), ben (no path)
// packs:   max (stage 2, 21–100 just added: all 80 wait behind the stage's Numbers cards) · ivy (stage 3, 21–100 all on the ladder) · zoe (stage 1, Quick Look part-learned)
//          tom (stage 4, Tens and ones part-learned) · kai (stage 5, all three) · una (Tens and ones added at 4, moved back to 3)
const ROSTER = ["sam", "ava", "lea", "rex", "ben", "max", "ivy", "zoe", "tom", "kai", "una"], NOPACK = ["sam", "ava", "lea", "rex", "ben"];
function seed(W) {
  W.run(`(function(){
    Object.keys(unitStudies).forEach(k=>delete unitStudies[k]);
    for (const k of Object.keys(masteryData)) delete masteryData[k];
    const mfp=STARTER_UNITS.math_fluency_path(), sp=STARTER_UNITS.shapes_path(); unitStudies.math_fluency_path=mfp; unitStudies.shapes_path=sp;
    [mfp,sp].forEach(u=>{ u.enrolled={}; u.kidStage={}; });
    const items=k=>{ let a=masteryData[k]; if(!Array.isArray(a)) a=masteryData[k]=(a?Object.values(a):[]); return a; };
    const enroll=(k,n)=>{ mfp.enrolled[k]=true; mfp.kidStage[k]={stage:n,knows:"",subject:"",map:"",ts:1}; };
    const start=(k,n)=>{ _ustApply(mfp,k,n,"","",""); };
    const place=(k,deck,names,status)=>{ const a=items(k); names.forEach(n=>{ n=String(n); let it=a.find(i=>i&&i.subject===deck&&String(i.prompt)===n);
      if(!it){ it={id:k+"_"+deck+"_"+n,subject:deck,type:deck.toLowerCase(),prompt:n,review_mode:"flash",drop_count:0,consecutive_correct:0,cycle:1}; a.push(it); }
      if(status==="on"){ it.status="active"; it.tier="weekly"; } else if(status==="done"){ it.status="active"; it.tier="graduated"; } else { it.status="introduction"; it.tier="daily"; } }); };
    const pack=(k,P)=>{ items(k).push(...P.items); items(k+"_custom_items").push(...P.bank); };
    const W=["one","two","three","four","five","six","seven","eight","nine","ten"];
    enroll("sam",2); start("sam",2); place("sam","Numbers",[11,12],"on"); place("sam","Numbers",[13,14,15],"learn");
    enroll("ava",1); start("ava",1); place("ava","Numbers",[1,2,3],"on");
    enroll("lea",4); start("lea",4);
    enroll("rex",2); start("rex",2); delete mfp.enrolled.rex;
    enroll("max",2); start("max",2); pack("max",mfpNum100Plan("max"));
    enroll("ivy",3); start("ivy",3); pack("ivy",mfpNum100Plan("ivy")); place("ivy","Numbers",_mfpNum100Cards().map(c=>c.name),"done");
    enroll("zoe",1); start("zoe",1); pack("zoe",mfpQlPlan("zoe")); place("zoe","Quick Look",[1],"on"); place("zoe","Quick Look",[2,3],"learn");
    enroll("tom",4); start("tom",4); pack("tom",mfpToPlan("tom")); place("tom","Tens and Ones",["1 ten and 3 ones"],"on");
    enroll("kai",5); start("kai",5); pack("kai",mfpNum100Plan("kai")); pack("kai",mfpQlPlan("kai")); pack("kai",mfpToPlan("kai"));
    place("kai","Numbers",["21","22"],"on"); place("kai","Quick Look",["1","2"],"done");
    enroll("una",4); start("una",4); pack("una",mfpToPlan("una")); mfp.kidStage.una.stage=3;
    momModeActive=true; adminPinUnlocked=true; _kioskD=function(){ return false; };
  })()`);
}
seed(NEW); seed(OLD);
ok("both worlds hold the same family (seeded the app's own way)", J(NEW.dev.get("masteryData")) === J(OLD.dev.get("masteryData")) && J(NEW.dev.get("unitStudies")) === J(OLD.dev.get("unitStudies")));
const esc = v => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const btn = (a, b, c) => "background:" + a + ";color:" + b + ";border:1px solid " + c;
const q = (W, e) => W.run("JSON.stringify(" + e + ")");
const U = "unitStudies.math_fluency_path", E = "v=>String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\"/g,'&quot;')";
const B = "(a,b,c)=>'background:'+a+';color:'+b+';border:1px solid '+c";

// ── 1 · the list ──
console.log("\n── the list ──");
const L = JSON.parse(q(NEW, "NS_EXTRAS.map(X=>({id:X.id,area:X.area,emoji:X.emoji,label:X.label,deck:X.deck,n:X.cards().length,strand:X.strand,withStage:X.withStage,from:X.from,ready:X.readyAt?X.readyAt():null,add:X.add,roll:X.roll,addFn:typeof globalThis[X.add]}))"));
ok("four rows, in the row's order: Numbers 21–100, Quick Look, Tens and ones, Numbers to 1,000 (🔢 MFP_PV1000 2026-12-22)", J(L.map(x => x.id)) === J(["num100", "quicklook", "tensones", "pv1000"]));
ok("each row's label, deck and tap are its pack's own (MFP_NUM100_LABEL / \"Numbers\" / mfpNum100Add …)", q(NEW, "[NS_EXTRAS[0].label===MFP_NUM100_LABEL,NS_EXTRAS[1].label===MFP_QL_LABEL,NS_EXTRAS[1].deck===MFP_QL_DECK,NS_EXTRAS[2].label===MFP_TO_LABEL,NS_EXTRAS[2].deck===MFP_TO_DECK,NS_EXTRAS[2].from===MFP_TO_FROM]") === J([true, true, true, true, true, true])
  && L[0].deck === "Numbers" && L.every(x => x.addFn === "function") && J(L.map(x => x.add)) === J(["mfpNum100Add", "mfpQlAdd", "mfpToAdd", "mfpPvAdd"]));
ok("each row's cards ARE its pack's own card function's (80, 20, 22, 34)", q(NEW, "[J(NS_EXTRAS[0].cards())===J(_mfpNum100Cards()),J(NS_EXTRAS[1].cards())===J(_mfpQlCards()),J(NS_EXTRAS[2].cards())===J(_mfpToCards())]".replace(/J\(/g, "JSON.stringify(")) === J([true, true, true]) && q(NEW, "JSON.stringify(NS_EXTRAS[3].cards())===JSON.stringify(_mfpPvCards())") === "true" && J(L.map(x => x.n)) === J([80, 20, 22, 34]));
ok("strands numerals / quicklook / placevalue / bignum — and the one source's rule tags EVERY card of each pack with that strand",
  J(L.map(x => x.strand)) === J(["numerals", "quicklook", "placevalue", "bignum"]) && q(NEW, "NS_EXTRAS.every(X=>X.cards().every(c=>(nsCardTags(X.area,X.deck,c)||{}).strand===X.strand))") === "true");
ok("offered from: 21–100 and Quick Look any stage (null), Tens and ones stage 4, Numbers to 1,000 stage 5; goes with: 4, 1, 4, 6", J(L.map(x => x.from)) === J([null, null, 4, 5]) && J(L.map(x => x.withStage)) === J([4, 1, 4, 6]));
ok("ready at (§7): 21–100 names the tens 30–100 and 21–29 (17 cards, in the pack's counting order); the others have none (every card)",
  J(L[0].ready) === J(["21", "22", "23", "24", "25", "26", "27", "28", "29", "30", "40", "50", "60", "70", "80", "90", "100"]) && L[1].ready === null && L[2].ready === null);
ok("nsExtras(area): the four for numbers, none for shapes; nsExtra(id) finds a row", q(NEW, "[nsExtras('number').length,nsExtras('shapes').length,nsExtra('quicklook').deck,nsExtra('nope')]") === J([4, 0, "Quick Look", null]));
ok("a copy of the code without a pack's block → the list skips it (here() false), so no reader adds it",
  q(NEW, "(()=>{ const f=NS_EXTRAS[1].here; NS_EXTRAS[1].here=()=>false; const r=[nsExtras('number').map(X=>X.id),nsExtrasRowHtml(unitStudies.math_fluency_path,'zoe',x=>x,(a,b,c)=>a).indexOf('Quick Look')]; NS_EXTRAS[1].here=f; return r; })()") === J([["num100", "tensones", "pv1000"], -1]));

// 🔢 MFP_PV1000 2026-12-22: the fourth pack (Numbers to 1,000) joined the list after this change was made. From here on this test
// checks what the list did to the three packs it was built for, so the fourth is switched off the list's own way (here() false =
// "its block is not in this copy"); test_mfp_pv1000.js checks that pack on every surface.
q(NEW, "(NS_EXTRAS[3].here=()=>false, _nsgMap=null, 1)");
// ── 2 · one status, one "really has" ──
console.log("\n── one status rule for every pack ──");
const ST = { num100: "mfpNum100Status", quicklook: "mfpQlStatus", tensones: "mfpToStatus" };
const stBad = []; ROSTER.forEach(k => Object.keys(ST).forEach(id => { if (q(NEW, "nsExtraStatus('" + k + "','" + id + "')") !== q(NEW, ST[id] + "('" + k + "')")) stBad.push(k + "/" + id); }));
ok("nsExtraStatus = each pack's own status function, for every kid × pack (" + ROSTER.length * 3 + ")", !stBad.length, stBad);
const hasBad = []; ROSTER.forEach(k => { const H = JSON.parse(q(NEW, "nsExtraHas('" + k + "','number')")), want = JSON.parse(q(NEW, "NS_EXTRAS.flatMap(X=>{ const m=new Set(nsExtraStatus('" + k + "',X).missing); return X.cards().filter(c=>!m.has(c.name)).map(c=>X.id+'/'+c.name); })"));
  if (J(H.map(c => c.extra + "/" + c.name)) !== J(want) || !H.every(c => c.strand && c.forms.length)) hasBad.push(k); });
ok("nsExtraHas = the pack cards the kid has (in the drill or the kid's list), each tagged; [] for every no-pack kid", !hasBad.length && NOPACK.every(k => q(NEW, "nsExtraHas('" + k + "','number')") === "[]"), hasBad);
ok("…max has all 80 of 21–100; zoe all 20 Quick Look; kai 80 + 20 + 22; nobody has anything on the Shapes Path", q(NEW, "['max','zoe','kai'].map(k=>nsExtraHas(k,'number').length).concat(nsExtraHas('kai','shapes').length)") === J([80, 20, 122, 0]));
ok("ready: ivy (every 21–100 card on the ladder) yes; max (just added) no; zoe (Quick Look part-learned) no; a kid without the pack no",
  q(NEW, "[nsExtraReady('ivy','num100'),nsExtraReady('max','num100'),nsExtraReady('zoe','quicklook'),nsExtraReady('sam','num100')]") === J([true, false, false, false]));
ok("ready at for 21–100 means its 17 cards, not all 80: the tens and 21–29 on the ladder, the rest still learning → ready",
  q(NEW, "(()=>{ const a=masteryData.max, keep=JSON.stringify(a); const R=new Set(NS_EXTRAS[0].readyAt()); a.forEach(i=>{ if(i.subject==='Numbers'&&R.has(i.prompt)){ i.status='active'; i.tier='weekly'; } });"
    + " NS_EXTRAS[0].readyAt().forEach(n=>{ if(!a.some(i=>i.subject==='Numbers'&&i.prompt===n)) a.push({id:'x'+n,subject:'Numbers',prompt:n,status:'active',tier:'weekly'}); }); const r=nsExtraReady('max','num100'); masteryData.max=JSON.parse(keep); return r; })()") === "true");

// ── 3 · the kid row's pack lines, byte for byte ──
console.log("\n── the kid row's ＋ Add / has lines: byte for byte ──");
const packOld = (k, who) => OLD.run("[mfpNum100RowHtml,mfpQlRowHtml,mfpToRowHtml].map(f=>f(" + U + ",'" + k + "'," + E + "," + B + ")).join('')");
const packNew = k => NEW.run("nsExtrasRowHtml(" + U + ",'" + k + "'," + E + "," + B + ")");
const STATES = {}; ROSTER.forEach(k => { STATES[k] = packOld(k); });
ok("the states covered: no pack offered (rex: 21–100 only), each pack offered, added, part-learned, all done, all three",
  /＋ Add Numbers 21–100 \(80 cards\)/.test(STATES.sam) && /＋ Add Quick Look \(20 cards\)/.test(STATES.sam) && !/Tens and ones/.test(STATES.sam)
  && /＋ Add Tens and ones \(22 cards\)/.test(STATES.lea) && STATES.ben === "" && /Numbers 21–100/.test(STATES.rex) && !/Quick Look/.test(STATES.rex)
  && /has Numbers 21–100 · 0 of 80 on the ladder</.test(STATES.max) && /has Numbers 21–100 · 2 of 80 on the ladder · learning 23</.test(STATES.kai) && /has Numbers 21–100 · 80 of 80 on the ladder</.test(STATES.ivy)
  && /has Quick Look · 1 of 20 on the ladder · learning: 3 ways to see 2, 4 ways to see 3</.test(STATES.zoe)
  && /has Tens and ones · 1 of 22 on the ladder · learning: /.test(STATES.tom) && STATES.kai.split(" has ").length === 4
  && /has Tens and ones/.test(STATES.una) && !/Add Tens and ones/.test(STATES.una), STATES);
const rowBad = []; ROSTER.forEach(k => { if (packNew(k) !== STATES[k]) rowBad.push(k); });
ok("Mom: the loop's lines = the three old row functions' lines, byte for byte, every kid (" + ROSTER.length + ")", !rowBad.length, rowBad);
const perBad = []; ROSTER.forEach(k => [["mfpNum100RowHtml", "num100"], ["mfpQlRowHtml", "quicklook"], ["mfpToRowHtml", "tensones"]].forEach(([f]) => {
  if (NEW.run(f + "(" + U + ",'" + k + "'," + E + "," + B + ")") !== OLD.run(f + "(" + U + ",'" + k + "'," + E + "," + B + ")")) perBad.push(k + "/" + f); }));
ok("each pack's own row function (kept by name, drawn from the list) = before, every kid × pack", !perBad.length, perBad);
const other = W => W.run("[mfpNum100RowHtml,mfpQlRowHtml,mfpToRowHtml].map(f=>f(unitStudies.shapes_path,'sam'," + E + "," + B + ")+f({id:'other',kidStage:{sam:{stage:4}},enrolled:{sam:true}},'sam'," + E + "," + B + ")).join('|')");
ok("other units: \"\" as before", other(NEW) === other(OLD) && other(NEW) === "||" && NEW.run("nsExtrasRowHtml(unitStudies.shapes_path,'sam'," + E + "," + B + ")") === "");
NEW.run("momModeActive=false; adminPinUnlocked=false; _kioskD=function(){ return true; }"); OLD.run("momModeActive=false; adminPinUnlocked=false; _kioskD=function(){ return true; }");
ok("Dad's own link: the same lines as before, every kid", ROSTER.every(k => packNew(k) === packOld(k)));
NEW.run("_kioskD=function(){ return false; }"); OLD.run("_kioskD=function(){ return false; }");
ok("a kid looking at the screen: nothing, as before", ROSTER.every(k => packNew(k) === "" && packOld(k) === ""));
const kidRows = W => W.run("_unitStageRowsHtml(" + U + "," + J(ROSTER) + ")");
ok("…and the whole number-path roster, seen by a kid, is before's byte for byte", kidRows(NEW) === kidRows(OLD));
NEW.run("momModeActive=true; adminPinUnlocked=true"); OLD.run("momModeActive=true; adminPinUnlocked=true");

// ── 4 · every surface, both worlds ──
console.log("\n── every surface: a kid with no pack is byte for byte; a kid with a pack moves only where expected ──");
const GAMES = JSON.parse(NEW.run("JSON.stringify(Object.keys(NS_GAME_FORMS))"));
const SURF = {
  "skills chips": k => "nsRowSkillsHtml(" + U + ",'" + k + "'," + E + ")",
  "what's running": k => "routeSeeRowHtml(" + U + ",'" + k + "'," + E + ")",
  "games (tags)": () => "(_nsgMap=null, _nsgForms(nsAreaUnit('number'),'number'))",
  "games (cards per game)": k => "(_nsgMap=null, " + J(GAMES) + ".map(g=>nsGameWith(g,()=>nsGameItems('" + k + "',masteryData['" + k + "']||[],g)).map(i=>i.subject+'/'+i.prompt)))",
  "sprints": k => "nsSprintItems('" + k + "',masteryData['" + k + "']||[]).map(i=>i.subject+'/'+i.prompt)",
  "Number Train": k => "ntrainHeld('" + k + "')",
  "ctx.mathPlay": k => "nbMathPlayCtx('" + k + "')",
  "pack lines": k => "(typeof nsExtrasRowHtml==='function'?nsExtrasRowHtml:(u,k,e,b)=>[mfpNum100RowHtml,mfpQlRowHtml,mfpToRowHtml].map(f=>f(u,k,e,b)).join(''))(" + U + ",'" + k + "'," + E + "," + B + ")"
};
const SN = {}, SO = {}, DIFF = {};
Object.keys(SURF).forEach(s => { SN[s] = {}; SO[s] = {}; DIFF[s] = []; ROSTER.forEach(k => { SN[s][k] = q(NEW, SURF[s](k)); SO[s][k] = q(OLD, SURF[s](k)); if (SN[s][k] !== SO[s][k]) DIFF[s].push(k); }); });
if (process.argv.includes("--dump")) fs.writeFileSync(process.argv[process.argv.indexOf("--dump") + 1], J({ SN, SO, DIFF, STATES }, null, 1));
ok("every surface computed for every kid in both worlds (" + Object.keys(SURF).length + " × " + ROSTER.length + ")", Object.keys(SURF).every(s => ROSTER.every(k => SN[s][k] !== undefined && SO[s][k] !== undefined)));
ok("a kid with NO pack (sam, ava, lea, rex, ben): every surface byte for byte", Object.keys(SURF).every(s => NOPACK.every(k => DIFF[s].indexOf(k) < 0)), DIFF);
ok("games (tags, cards per game), sprints, Number Train and the pack lines: byte for byte for EVERY kid",
  ["games (tags)", "games (cards per game)", "sprints", "Number Train", "pack lines"].every(s => !DIFF[s].length), DIFF);
const rowOf = (W, k, chips, rs) => W.run("(()=>{ const a=nsRowSkillsHtml, b=routeSeeRowHtml; nsRowSkillsHtml=()=>" + J(chips) + "; routeSeeRowHtml=()=>" + J(rs) + ";"
  + " try{ return _unitStageRowsHtml(" + U + ",['" + k + "']); } finally{ nsRowSkillsHtml=a; routeSeeRowHtml=b; } })()");
const wholeBad = ROSTER.filter(k => rowOf(NEW, k, JSON.parse(SO["skills chips"][k]), JSON.parse(SO["what's running"][k])) !== OLD.run("_unitStageRowsHtml(" + U + ",['" + k + "'])"));
ok("each kid's WHOLE row (Mom) = before's byte for byte once the skills chips and what's-running lines are before's: nothing else on the row moved", !wholeBad.length, wholeBad);
ok("…and the whole row is before's byte for byte for every no-pack kid as it is", NOPACK.every(k => NEW.run("_unitStageRowsHtml(" + U + ",['" + k + "'])") === OLD.run("_unitStageRowsHtml(" + U + ",['" + k + "'])")));

console.log("\n── where a kid with a pack sees something new (the expected list) ──");
ok("skills chips move only for kids holding pack cards in the drill: ivy, zoe, tom, kai, una (max's 80 only wait in the list: no drill card, no count)", J(DIFF["skills chips"]) === J(["ivy", "zoe", "tom", "kai", "una"]), DIFF["skills chips"]);
const chipTxt = (W, k) => JSON.parse((W === NEW ? SN : SO)["skills chips"][k]).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const tipN = (W, k, strand) => { const m = new RegExp('title="(\\d+) cards? in the drills[^"]*"[^>]*>' + strand).exec(JSON.parse((W === NEW ? SN : SO)["skills chips"][k])); return m ? +m[1] : 0; };
ok("…the Numerals chip counts the 21–100 cards the kid has in the drill (ivy +80 passed off, kai +3: 2 on the ladder, 1 learning)",
  tipN(NEW, "ivy", "Numerals") - tipN(OLD, "ivy", "Numerals") === 80 && tipN(NEW, "kai", "Numerals") - tipN(OLD, "kai", "Numerals") === 3,
  ["max", "ivy", "kai"].map(k => [tipN(OLD, k, "Numerals"), tipN(NEW, k, "Numerals")]));
ok("…a Quick look chip appears for zoe and kai; Tens and ones counts the pack's cards for tom, kai, una",
  /Quick look · learning/.test(chipTxt(NEW, "zoe")) && !/Quick look/.test(chipTxt(OLD, "zoe")) && /Quick look/.test(chipTxt(NEW, "kai"))
  && ["tom", "kai", "una"].every(k => tipN(NEW, k, "Tens and ones") - tipN(OLD, k, "Tens and ones") === 3), ["tom", "kai", "una"].map(k => [tipN(OLD, k, "Tens and ones"), tipN(NEW, k, "Tens and ones"), chipTxt(NEW, k)]));
ok("what's running moves only where Tens and ones runs (tom, kai, una)", J(DIFF["what's running"]) === J(["tom", "kai", "una"]), DIFF["what's running"]);
const rsLines = (W, k) => JSON.parse((W === NEW ? SN : SO)["what's running"][k]).split(/<div[^>]*>/).map(t => t.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()).filter(Boolean);
ok("…it lists ▶ Tens and ones (pack) — every other line as before (\"New cards at a time\" adds the Tens and Ones deck)", ["tom", "kai", "una"].every(k => {
  const n = rsLines(NEW, k), o = rsLines(OLD, k), add = n.filter(l => o.indexOf(l) < 0), gone = o.filter(l => n.indexOf(l) < 0);
  return add.some(l => /^▶ Tens and ones \(pack\) · \d+ of 22 on the ladder/.test(l)) && add.every(l => /^▶ Tens and ones \(pack\)|^New cards at a time: .*Tens and Ones 3$|^🧭 Running beside Stage \d:$/.test(l)) && gone.every(l => /^New cards at a time|^$/.test(l)); }),
  ["tom", "kai", "una"].map(k => rsLines(NEW, k)));
ok("ctx.mathPlay moves only for kids with Tens and ones (tom, kai, una); 21–100 alone (max, ivy) and Quick Look (zoe, held back) are byte for byte", J(DIFF["ctx.mathPlay"]) === J(["tom", "kai", "una"]), DIFF["ctx.mathPlay"]);
const mpOf = (W, k) => JSON.parse((W === NEW ? SN : SO)["ctx.mathPlay"][k]);
ok("…before's cards come first, unchanged; what's added is only Tens and Ones cards the kid has, tagged by the one source", ["tom", "kai", "una"].every(k => {
  const n = mpOf(NEW, k), o = mpOf(OLD, k), add = n.cards.slice(o.cards.length), has = JSON.parse(q(NEW, "nsExtraHas('" + k + "','number')"));
  return J(Object.assign({}, n, { cards: n.cards.slice(0, o.cards.length) })) === J(o) && add.length > 0 && add.every(c => c.deck === "Tens and Ones" && c.strand === "placevalue")
    && add.every(c => has.some(h => h.deck === c.deck && h.name === c.name) && J(c.forms) === J(has.find(h => h.deck === c.deck && h.name === c.name).forms)); }));

console.log("\n── each pack, seen by every reader ──");
const seenBy = JSON.parse(q(NEW, "(()=>{ _nsgMap=null; const m=_nsgForms(nsAreaUnit('number'),'number'), nt=ntrainHeld('kai'), mp=nbMathPlayCtx('kai'), rs=routeSeeRunning(unitStudies.math_fluency_path,'kai');"
  + " return NS_EXTRAS.filter(X=>X.here()).map(X=>({id:X.id, games:X.cards().every(c=>!!m[X.deck+'\\u0001'+c.name]), mathplay:mp.cards.filter(c=>c.deck===X.deck&&X.cards().some(p=>p.name===c.name)).length,"
  + " running:rs.pieces.some(p=>p.kind==='pack'&&p.label===X.label), row:nsExtrasRowHtml(unitStudies.math_fluency_path,'kai',x=>x,(a,b,c)=>a).indexOf(' has '+X.label)>=0,"
  + " train:X.cards().filter(c=>nt[c.name]&&X.deck==='Numbers').length })); })()"));
ok("games' tags: every card of every pack", seenBy.every(x => x.games), seenBy);
ok("the row: kai (all three) has a line for each", seenBy.every(x => x.row), seenBy);
ok("Math play: kai's ctx.mathPlay carries 21–100 (80) and Tens and ones (22); Quick Look is held back by the list (mathPlay:false) → 0", J(seenBy.map(x => x.mathplay)) === J([80, 0, 22]) && q(NEW, "NS_EXTRAS.filter(X=>X.here()).map(X=>X.mathPlay)") === J([true, false, true]), seenBy);
ok("what's running: each pack is a piece when it runs (kai: all three have cards learning or waiting)", seenBy.every(x => x.running), seenBy);
ok("Number Train: every Numbers-deck numeral pack card (21–100's 80; Quick Look and Tens and ones live in their own decks, which the train never reads)", J(seenBy.map(x => x.train)) === J([80, 0, 0]));

console.log("\n── the hub's rule kept: min(stage, 4) ──");
const mpPack = (k, deck) => mpOf(NEW, k).cards.filter(c => c.deck === deck && (deck !== "Numbers" || +c.name > 20));
ok("stage 2 (max): the 21–100 cards are stage 2, \"now\"", mpPack("max", "Numbers").length === 80 && mpPack("max", "Numbers").every(c => c.stage === 2 && c.when === "now"));
ok("stage 3 (ivy): stage 3, \"now\"; stage 4 (tom): Tens and ones stage 4, \"now\"", mpPack("ivy", "Numbers").every(c => c.stage === 3 && c.when === "now") && mpPack("tom", "Tens and Ones").length === 22 && mpPack("tom", "Tens and Ones").every(c => c.stage === 4 && c.when === "now"));
ok("stage 5 (kai): every pack card is stage 4, a look back (\"back\") — so pack numbers never crowd the stage's own asks", ["Numbers", "Tens and Ones"].every(d => mpPack("kai", d).length && mpPack("kai", d).every(c => c.stage === 4 && c.when === "back")));
ok("the rule is in the wire as the hub wrote it", /const ps=Math\.min\(Number\(stage\)\|\|1,4\)/.test(IDX.slice(IDX.indexOf("function nbMpLinePack("), IDX.indexOf("// NB_MP_LINE_WIRE_END"))));

// ── 5 · the Math play page (notebooks.js, the engine) ──
console.log("\n── the Math play page from both worlds' ctx.mathPlay ──");
const NB = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"), nbc = { window: {}, console }; vm.createContext(nbc); vm.runInContext(NB, nbc);
const HN = nbc.window.HoweNotebooks, GEN = HN.GENERATORS, preK = Object.keys(GEN).find(k => GEN[k].prek && GEN[k].prek.ownPlanner);
const DATES5 = { monday: "Nov 30", tuesday: "Dec 1", wednesday: "Dec 2", thursday: "Dec 3", friday: "Dec 4" };
const page = (M, wk) => { const d = HN.generate(preK, JSON.parse(J({ kidName: "Sam", weekNum: "week" + wk, weekDates: "Nov 30 – Dec 4, 2026", weekData: { dates: DATES5, tasks: [] }, masteryItems: [], reviewCap: 2, extraPages: {}, letterCursor: { week: 11, idx: 2, adv: 1 }, numberCursor: null, mathPlay: M }))).student;
  const i = d.indexOf('<div class="page-label">Math Play'); return i < 0 ? null : d.slice(i, d.indexOf('<div class="page-label">', i + 10) > 0 ? d.indexOf('<div class="page-label">', i + 10) : d.length); };
const pageDiff = [];
["max", "ivy", "zoe", "tom", "kai", "una"].forEach(k => { for (let w = 1; w <= 12; w++) { const a = page(mpOf(NEW, k), w), b = page(mpOf(OLD, k), w); if (a !== b) pageDiff.push(k + "/week" + w); } });
ok("the printed Math play page from the new ctx = from before's, 12 weeks × 6 pack kids (Quick Look held back; Tens and ones cards fit no ask kind yet)", !pageDiff.length && page(mpOf(NEW, "max"), 1), pageDiff);

const qlOn = k => JSON.parse(q(NEW, "(()=>{ NS_EXTRAS[1].mathPlay=true; try{ return nbMathPlayCtx('" + k + "'); } finally{ NS_EXTRAS[1].mathPlay=false; } })()"));
const heldDiff = []; for (let w = 1; w <= 12; w++) { const a = page(qlOn("zoe"), w), b = page(mpOf(OLD, "zoe"), w); if (a !== b) heldDiff.push(w); }
ok("why Quick Look is held back (found 2026-12-02, her call): let through, a stage-1 kid's page changes in " + heldDiff.length + " of 12 weeks — its 11–20 let a 0–20 line print numerals seen only as dots",
  heldDiff.length > 0 && qlOn("zoe").cards.some(c => c.deck === "Quick Look") && heldDiff.every(w => /Where does 10 go\?/.test(page(qlOn("zoe"), w).replace(/<[^>]+>/g, "")) && !/Where does 10 go\?/.test(page(mpOf(OLD, "zoe"), w).replace(/<[^>]+>/g, ""))), heldDiff);

// ── 6 · writes nothing ──
console.log("\n── writes nothing ──");
const w0 = NEW.db.log.length, ls0 = J([...NEW.dev.ctx.localStorage._map]), data0 = J([NEW.dev.get("masteryData"), NEW.dev.get("unitStudies")]);
for (let n = 0; n < 2; n++) ROSTER.forEach(k => Object.keys(SURF).forEach(s => q(NEW, SURF[s](k))));
ok("every surface drawn twice for every kid: no db call", NEW.db.log.length === w0, NEW.db.log.slice(w0));
ok("…no localStorage key written or changed", J([...NEW.dev.ctx.localStorage._map]) === ls0);
ok("…the drills and the unit (no new field on kidStage) come back unchanged", J([NEW.dev.get("masteryData"), NEW.dev.get("unitStudies")]) === data0);

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
