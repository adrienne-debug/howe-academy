// 🧭 ROUTESEE — see what's running (slice 1 of PLAN_custom_paths_2026-12-02.md §10; her words 2026-12-02: "their custom path,
// you could have two things start at one time or simultaneously", and "Yes, start them" to slices 1 and 3).
// Runs the WHOLE app (index.html's main script) in the demo-week sandbox, twice: this tree, and the baseline = this tree minus the
// feature (the ROUTESEE block cut out, its one hook line taken away). Made-up kids and the app's own starter paths only.
//  · a kid mid-stage only; a kid moved up early with the old stage unfinished; a kid with Numbers 21–100 and Quick Look running
//    (the 21–100 cards waiting behind the stage's Numbers cards, a Quick Look deck limit of 2); a kid on both paths; a kid on no
//    path; a kid who moved up when ready; another unit's rows (the same early-➡ situation on the Letters Path);
//  · Mom and Dad's own link see the same lines; a kid looking at the screen sees the baseline's rows exactly;
//  · nothing written: no db call, no localStorage key, the unit and the drills come back unchanged;
//  · byte for byte the baseline wherever nothing runs beside the stage; elsewhere the baseline + the block, under the stage line.
// run: node test_route_see.js            (add --png <dir> to save route-see-running.png, made-up kids, Google Chrome headless)
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 900) : "")); } };
const J = v => JSON.stringify(v);
const IDX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const HOOK = '      if(typeof routeSeeRowHtml==="function") h+=routeSeeRowHtml(u,k,esc);   // 🧭 ROUTESEE: what runs beside the stage, read-only ("" when nothing does)\n';

// ── 0 · wiring ──
console.log("── wiring ──");
const bA = IDX.indexOf("// ROUTESEE_START"), bB = IDX.indexOf("// ROUTESEE_END\n"), BLOCK = IDX.slice(bA, bB + "// ROUTESEE_END\n".length);
ok("one ROUTESEE block, right after RACEBOARDBTN_END (outside NSSOURCE)", bA > 0 && IDX.split("// ROUTESEE_START").length === 2
  && IDX.indexOf("// RACEBOARDBTN_END\n// ROUTESEE_START") > 0 && (bA > IDX.indexOf("// NSSOURCE_END") || bB < IDX.indexOf("// NSSOURCE_START")));
ok("its header is 6 lines or fewer, dated, quoting her words; the long notes live in NOTES_notebook_hub_blocks.md § ROUTESEE",
  BLOCK.split("\n").findIndex(l => !/^\/\//.test(l)) <= 6 && /2026-12-02/.test(BLOCK.split("\n")[0]) && /two things start at one time or simultaneously/.test(BLOCK)
  && fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8").indexOf("## ROUTESEE") >= 0);
const fA = IDX.indexOf("function _unitStageRowsHtml("), fB = IDX.indexOf("\n}\n", fA) + 3, FN = IDX.slice(fA, fB);
ok("the hook is ONE whole line in _unitStageRowsHtml, right under the stage line and above \"Which book?\"",
  IDX.split(HOOK).length === 2 && (FN.indexOf("      h+='</div>';\n" + HOOK + "      h+=_umbHtml(") > 0 || /      h\+='<\/div>';\n      if\(typeof routeSeeRowHtml[^\n]*\n      if\(typeof routeBuildRowHtml[^\n]*\/\/ ✎ ROUTEBUILD[^\n]*\n      h\+=_umbHtml\(/.test(FN)));   // ✎ ROUTEBUILD (slice 4): its one row hook follows this one
ok("the number check's line is still the row's last line", /h\+=numCheckRowHtml\(u,k,esc,btn\);[^\n]*\n    h\+='<\/div>';\n  \}\);/.test(FN));
ok("routeSeeRowHtml / routeSeeRunning are named only in the block and the hook", IDX.split("routeSeeRowHtml").length - 1 === 3 && IDX.split("routeSeeRunning").length - 1 === BLOCK.split("routeSeeRunning").length - 1);
const NSS = IDX.slice(IDX.indexOf("// NSSOURCE_START"), IDX.indexOf("// NSSOURCE_END"));
ok("the one source is only read, never changed: NSSOURCE names nothing of this feature", !/routeSee|ROUTESEE|_rsPacks|RS_AREAS/.test(NSS));
ok("no Firebase, no storage, no write of any kind in the block", !/db\.ref|\bdb\b|\.set\(|\.update\(|\.remove\(|\.transaction\(|HA_LS|localStorage|setItem|_ustWrite|kidStage\[[^\]]*\]\s*=/.test(BLOCK));
ok("no `route` saved or read (slice 4 is not built): the block never names kidStage", !/kidStage|\.route\b|route:/.test(BLOCK));
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|caleb|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
ok("no kid or family name in the block, the hook or this test", !NAMES.test(BLOCK + HOOK) && !NAMES.test(fs.readFileSync(__filename, "utf8").replace(/const NAMES = [^\n]*\n/, "")));
ok("no 🔀; no he / him / his / she / her in what a grown-up reads", BLOCK.indexOf("\u{1F500}") < 0 && !/\b(he|him|his|she|her|hers)\b/i.test((BLOCK.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n").match(/'[^']*'|"[^"]*"/g) || []).join(" ")));

// ── the two worlds ──
const BI = IDX.replace(BLOCK, "").replace(HOOK, "");
ok("baseline = this tree minus the feature: nothing of it left", !/routeSee|ROUTESEE|_rsPacks|RS_AREAS|🧭 Running/.test(BI) && BI.length === IDX.length - BLOCK.length - HOOK.length);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "routesee-"));
fs.writeFileSync(path.join(dir, "index.html"), BI);
function boot(indexPath) {
  const clock = S.makeClock(Date.parse("2026-12-02T15:00:00-05:00")); clock.boot = clock.now;
  const sched = S.makeScheduler(clock), db = S.makeDb({}, clock, sched);
  const dev = S.bootDevice({ name: "A", dev: "devA", clock, sched, db, indexPath, family: { familyId: "demo" } });
  return { dev, db, clock, run: e => dev.run(e) };
}
const NEW = boot(path.join(__dirname, "index.html")), BASE = boot(path.join(dir, "index.html"));
const esc = v => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const text = h => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();

// ── the made-up family, built the app's own way in BOTH worlds (Start = _ustApply, packs = their own Plan functions, in memory) ──
const ROSTER = ["sam", "ava", "max", "zoe", "ben", "lea"];
function seed(W) {
  W.run(`(function(){
    Object.keys(unitStudies).forEach(k=>delete unitStudies[k]);
    for (const k of Object.keys(masteryData)) delete masteryData[k];
    const mfp=STARTER_UNITS.math_fluency_path(), sp=STARTER_UNITS.shapes_path(), lp=STARTER_UNITS.letters_path();
    unitStudies.math_fluency_path=mfp; unitStudies.shapes_path=sp; unitStudies.letters_path=lp;
    [mfp,sp,lp].forEach(u=>{ u.enrolled={}; u.kidStage={}; });
    const items=k=>{ let a=masteryData[k]; if(!Array.isArray(a)) a=masteryData[k]=(a?Object.values(a):[]); return a; };
    const enroll=(u,k,n)=>{ u.enrolled[k]=true; u.kidStage[k]={stage:n,knows:"",subject:"",map:"",ts:1}; };
    const start=(u,k,n)=>{ _ustApply(u,k,n,"","",""); };
    // put a card in a status: on the ladder ("active" weekly) or learning ("introduction")
    const place=(k,deck,names,status)=>{ const a=items(k); names.forEach(n=>{ n=String(n); let it=a.find(i=>i&&i.subject===deck&&String(i.prompt)===n);
      if(!it){ it={id:k+"_"+deck+"_"+n,subject:deck,type:deck.toLowerCase(),prompt:n,review_mode:"flash",drop_count:0,consecutive_correct:0,cycle:1}; a.push(it); }
      if(status==="on"){ it.status="active"; it.tier="weekly"; } else { it.status="introduction"; it.tier="daily"; } }); };
    const pack=(k,P)=>{ items(k).push(...P.items); items(k+"_custom_items").push(...P.bank); };
    const W=["one","two","three","four","five","six","seven","eight","nine","ten"];
    // sam — mid-stage only: started at Numbers 11–20, 11 and 12 on the ladder
    enroll(mfp,"sam",2); start(mfp,"sam",2); place("sam","Numbers",[11,12],"on"); place("sam","Numbers",[13,14,15],"learn");
    // ava — ➡ tapped early: Numbers 1–10 half done (1–5 on the ladder, 6–8 learning), then Numbers 11–20 started
    enroll(mfp,"ava",1); start(mfp,"ava",1); place("ava","Numbers",[1,2,3,4,5],"on"); place("ava","Counting",W.slice(0,5),"on");
    place("ava","Numbers",[6,7,8],"learn"); place("ava","Counting",W.slice(5,8),"learn"); mfp.kidStage.ava.stage=2; mfp.kidStage.ava.from=1; start(mfp,"ava",2);
    // the same early ➡ on the Letters Path (another unit: its rows stay the baseline's)
    enroll(lp,"ava",1); start(lp,"ava",1); lp.kidStage.ava.stage=2; start(lp,"ava",2);
    // max — Numbers 11–20 + both packs; a Quick Look deck limit of 2 (cat_intro_max); the 21–100 cards wait behind 11–20 (same deck)
    enroll(mfp,"max",2); start(mfp,"max",2); masteryData.max_settings.cat_intro_max["Quick Look"]=2;
    pack("max",mfpNum100Plan("max")); pack("max",mfpQlPlan("max")); place("max","Quick Look",[1],"on"); place("max","Quick Look",[2,3],"learn");
    // zoe — on both paths: Numbers 1–10 with Quick Look beside it; Shapes ➡ early (Basic shapes still going)
    enroll(mfp,"zoe",1); start(mfp,"zoe",1); pack("zoe",mfpQlPlan("zoe"));
    enroll(sp,"zoe",1); start(sp,"zoe",1); const b=sp.decks[0].cards.filter(c=>c.stage===1).map(c=>c.name);
    place("zoe","Shapes",[b[0]],"on"); place("zoe","Shapes",[b[1],b[2]],"learn"); sp.kidStage.zoe.stage=2; start(sp,"zoe",2);
    // ben — on no path (the roster's "+ Ben" button)
    // lea — moved up when ready: every Numbers 1–10 card on the ladder, then Numbers 11–20; Quick Look all on the ladder
    enroll(mfp,"lea",1); start(mfp,"lea",1); place("lea","Numbers",[1,2,3,4,5,6,7,8,9,10],"on"); place("lea","Counting",W,"on");
    mfp.kidStage.lea.stage=2; start(mfp,"lea",2); pack("lea",mfpQlPlan("lea")); place("lea","Quick Look",Array.from({length:20},(_,i)=>i+1),"on");
    momModeActive=true; adminPinUnlocked=true; _kioskD=function(){ return false; };
  })()`);
}
seed(NEW); seed(BASE);
ok("both worlds hold the same family (seeded the app's own way)", J(NEW.dev.get("masteryData")) === J(BASE.dev.get("masteryData")) && J(NEW.dev.get("unitStudies")) === J(BASE.dev.get("unitStudies")));
const U = (W, id) => W.dev.get("unitStudies." + id);
const rows = (W, id, kids) => W.dev.fn("_unitStageRowsHtml")(U(W, id), kids || ROSTER);
const lines = (id, k) => NEW.dev.fn("routeSeeRowHtml")(U(NEW, id), k, esc);
const says = (id, k) => lines(id, k).split(/<div[^>]*>/).map(text).filter(Boolean);

// ── 1 · what each line says ──
console.log("\n── what the lines say (Mom) ──");
const WANT = {
  "math_fluency_path/ava": ["🧭 Running beside Stage 2:", "▶ Stage 1 · Numbers 1–10 (still going) · 10 of 20 on the ladder · learning 6", "New cards at a time: 6 · Numbers 3 · Counting 3"],
  "math_fluency_path/max": ["🧭 Running beside Stage 2:", "▶ Numbers 21–100 (pack) · 0 of 80 on the ladder · waiting behind Numbers 11–20 (same Numbers deck)",
    "▶ Quick Look (pack) · 1 of 20 on the ladder · learning 2", "New cards at a time: 8 · Numbers 3 · Counting 3 · Quick Look 2"],
  "math_fluency_path/zoe": ["🧭 Running beside Stage 1:", "▶ Quick Look (pack) · 0 of 20 on the ladder · learning 3", "New cards at a time: 9 · Numbers 3 · Counting 3 · Quick Look 3"],
  "shapes_path/zoe": ["🧭 Running beside Stage 2:", "▶ Stage 1 · Basic shapes (still going) · 1 of 4 on the ladder · learning 2", "New cards at a time: 2 · Shapes 2"]
};
for (const key of Object.keys(WANT)) { const [id, k] = key.split("/"); ok(key + " → " + WANT[key].join(" ⏎ "), J(says(id, k)) === J(WANT[key]), says(id, k)); }
ok("sam (mid-stage only), ben (no path), lea (moved up when ready, Quick Look all on the ladder) → nothing", ["sam", "ben", "lea"].every(k => lines("math_fluency_path", k) === ""));
ok("the kids on one path only show nothing on the Shapes Path", ["sam", "ava", "max", "ben", "lea"].every(k => lines("shapes_path", k) === ""));
ok("another unit (the Letters Path, the same early ➡ for ava) → nothing", ROSTER.every(k => NEW.dev.fn("routeSeeRowHtml")(U(NEW, "letters_path"), k, esc) === ""));
const R = NEW.run("JSON.stringify(routeSeeRunning(unitStudies.math_fluency_path,'max'))");
ok("what runs is read from the kid's own cards: max's current stage learning 3 Numbers + 3 Counting, 14 waiting; the 21–100 pack 80 waiting",
  /"kind":"stage","label":"Stage 2 · Numbers 11–20","total":20,"on":0,"learn":6,"wait":14/.test(R) && /"kind":"pack","label":"Numbers 21–100","total":80,"on":0,"learn":0,"wait":80/.test(R), R);
ok("a stage below where a kid started has no cards, so it never shows as running (max started at Stage 2)", !/"kind":"old"/.test(R));
ok("a parked card counts as neither learning nor on the ladder", (() => { NEW.run("masteryData.ava.find(i=>i.subject==='Numbers'&&i.prompt==='6').status='parked'");
  const t = says("math_fluency_path", "ava")[1]; NEW.run("masteryData.ava.find(i=>i.subject==='Numbers'&&i.prompt==='6').status='introduction'"); return t === "▶ Stage 1 · Numbers 1–10 (still going) · 10 of 20 on the ladder · learning 5"; })());
ok("a family's copy under another id (added from the starter) gets the same lines", (() => {
  NEW.run("unitStudies.u_copy=unitStudies.math_fluency_path; unitStudies.u_copy=JSON.parse(JSON.stringify(unitStudies.math_fluency_path)); unitStudies.u_copy.id='u_copy'; __keep=unitStudies.math_fluency_path; delete unitStudies.math_fluency_path");
  const t = NEW.dev.fn("routeSeeRowHtml")(U(NEW, "u_copy"), "max", esc);
  NEW.run("unitStudies.math_fluency_path=__keep; delete unitStudies.u_copy"); return J(t.split(/<div[^>]*>/).map(text).filter(Boolean)) === J(WANT["math_fluency_path/max"]); })());
ok("no internal word on screen (no ids, no \"introduction\", no \"stage\" keys)", ["ava", "max", "zoe"].every(k => !/introduction|_dk|kidStage|undefined|NaN/.test(lines("math_fluency_path", k))));

// ── 2 · who sees it ──
console.log("\n── who sees it ──");
const mom = ROSTER.map(k => lines("math_fluency_path", k)).concat(lines("shapes_path", "zoe"));
NEW.run("momModeActive=false; adminPinUnlocked=false; _kioskD=function(){ return true; }");
ok("Dad's own link sees exactly what Mom sees", J(ROSTER.map(k => lines("math_fluency_path", k)).concat(lines("shapes_path", "zoe"))) === J(mom));
NEW.run("_kioskD=function(){ return false; }"); BASE.run("momModeActive=false; adminPinUnlocked=false; _kioskD=function(){ return false; }");
ok("a kid looking at the screen sees nothing new: every row on every unit is the baseline's, byte for byte",
  ["math_fluency_path", "shapes_path", "letters_path"].every(id => rows(NEW, id) === rows(BASE, id)) && ROSTER.every(k => lines("math_fluency_path", k) === ""));
NEW.run("momModeActive=true; adminPinUnlocked=true"); BASE.run("momModeActive=true; adminPinUnlocked=true");

// ── 3 · the rows: byte for byte where nothing runs beside the stage ──
console.log("\n── the kid rows (Mom) ──");
const one = (id, k) => [rows(NEW, id, [k]), rows(BASE, id, [k])];
const same = [];
["sam", "ben", "lea"].forEach(k => { const [a, b] = one("math_fluency_path", k); if (a === b) same.push("mfp/" + k); });
["sam", "ava", "max", "ben", "lea"].forEach(k => { const [a, b] = one("shapes_path", k); if (a === b) same.push("sp/" + k); });
ROSTER.forEach(k => { const [a, b] = one("letters_path", k); if (a === b) same.push("lp/" + k); });
ok("byte for byte the baseline: the number path for sam, ben, lea; the Shapes Path for everyone but zoe; the Letters Path for everyone (" + same.length + " of 14)", same.length === 14, same);
const placed = [];
for (const key of Object.keys(WANT)) { const [id, k] = key.split("/"), [a, b] = one(id, k), blk = lines(id, k);
  const i = a.indexOf(blk), cut = a.slice(0, i) + a.slice(i + blk.length);
  if (blk && i > 0 && a.split(blk).length === 2 && cut === b && /<\/button><\/div>$|<\/span><\/div>$/.test(a.slice(0, i)) && /➡ Start Stage \d/.test(a.slice(0, i)) && a.slice(0, i).split("<div").length - 1 === 3) placed.push(key); }
ok("everywhere else: the baseline + the block and nothing more, sitting right under the stage line (" + placed.length + " of 4)", placed.length === 4, placed);
ok("whole rosters: number path = baseline + ava's, max's and zoe's blocks; Shapes Path = baseline + zoe's", (() => {
  let a = rows(NEW, "math_fluency_path"); ["ava", "max", "zoe"].forEach(k => { a = a.replace(lines("math_fluency_path", k), ""); });
  return a === rows(BASE, "math_fluency_path") && rows(NEW, "shapes_path").replace(lines("shapes_path", "zoe"), "") === rows(BASE, "shapes_path"); })());
ok("a kid on both paths: one block on each path's row, each about its own path", rows(NEW, "math_fluency_path", ["zoe"]).split("🧭 Running").length === 2 && rows(NEW, "shapes_path", ["zoe"]).split("🧭 Running").length === 2
  && !/Shapes/.test(lines("math_fluency_path", "zoe")) && !/Numbers|Quick Look/.test(lines("shapes_path", "zoe")));

// ── 4 · writes nothing ──
console.log("\n── writes nothing ──");
const w0 = NEW.db.log.length, ls0 = J([...NEW.dev.ctx.localStorage._map]), data0 = J([NEW.dev.get("masteryData"), NEW.dev.get("unitStudies")]);
for (let n = 0; n < 3; n++) { ["math_fluency_path", "shapes_path", "letters_path"].forEach(id => rows(NEW, id)); ROSTER.forEach(k => { lines("math_fluency_path", k); NEW.run("routeSeeRunning(unitStudies.math_fluency_path,'" + k + "')"); }); }
ok("drawing every row three times: no db call", NEW.db.log.length === w0, NEW.db.log.slice(w0));
ok("…no localStorage key written or changed", J([...NEW.dev.ctx.localStorage._map]) === ls0);
ok("…the unit (no route, no new field on kidStage) and the drills come back unchanged", J([NEW.dev.get("masteryData"), NEW.dev.get("unitStudies")]) === data0
  && Object.values(U(NEW, "math_fluency_path").kidStage).every(ks => !("route" in ks)));

// ── the picture (made-up kids; --png <dir>) ──
function picture() {
  if (!process.argv.includes("--png")) return;
  const chrome = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (!fs.existsSync(chrome)) { console.log("  picture — SKIPPED (no Google Chrome at " + chrome + ")"); return; }
  const out = path.resolve(process.argv[process.argv.indexOf("--png") + 1] || ".");
  const card = (title, html) => '<div class="card"><div class="t">' + title + '</div><div style="display:flex">' + html + '</div></div>';
  const body = [
    card("🧮 Math Fluency Path · a kid moved up early (Numbers 1–10 still going)", rows(NEW, "math_fluency_path", ["ava"])),
    card("🧮 Math Fluency Path · Numbers 21–100 and Quick Look running", rows(NEW, "math_fluency_path", ["max"])),
    card("A kid on both paths · 🧮 Math Fluency Path", rows(NEW, "math_fluency_path", ["zoe"])),
    card("A kid on both paths · 🔷 Shapes Path", rows(NEW, "shapes_path", ["zoe"])),
    card("🧮 Math Fluency Path · mid-stage only — the row as before (nothing new)", rows(NEW, "math_fluency_path", ["sam"]))
  ].join("");
  const html = '<!doctype html><html><head><meta charset="utf-8"><style>:root{--border:#e5e7eb;--muted:#6b7280}body{font-family:"DM Sans",Helvetica,Arial,sans-serif;background:#f5f3ef;margin:0;padding:14px;width:720px}'
    + '.card{background:#fff;border-radius:14px;padding:10px 14px 4px;margin-bottom:12px;box-shadow:0 1px 3px rgba(0,0,0,.08)}.t{font-size:12px;font-weight:800;color:#6b21a8;margin-bottom:2px}</style></head><body>' + body + '</body></html>';
  const f = path.join(dir, "route-see.html"); fs.writeFileSync(f, html);
  try { cp.execFileSync(chrome, ["--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=" + path.join(dir, "profile"), "--hide-scrollbars", "--force-device-scale-factor=2",
    "--window-size=750,1640", "--screenshot=" + path.join(out, "route-see-running.png"), "file://" + f], { stdio: "ignore", timeout: 120000 }); console.log("  saved " + path.join(out, "route-see-running.png")); }
  catch (e) { console.log("  picture — Chrome failed: " + e.message); }
}
picture();
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
