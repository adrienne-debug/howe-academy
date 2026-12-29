/*
 * 💊 MEDS — Medicines, slice 6 of PLAN_health_category_2026-11-17.md: enter, the times table, Taken, the record (index.html's MEDS
 * block + five tagged insertions, meds.js (lazy), sw.js's offline list), fitted to slice 1's Health page (HEALTHDOOR + health.js,
 * merged 2026-12-05): one Health row with 💊 after ⚖️ Weigh-In, and the 💊 card in a person's Health page. Her answers 2026-11-18: who taps Taken for a kid is her
 * choice per medicine (a parent only unless she switches the kid on); "every N hours" counts from when the last one was really taken.
 * The safety rule: the app keeps only what a parent types; it never suggests a medicine, an amount or a time; a kid never adds or
 * changes one.
 *
 * The WHOLE app runs in the vm sandbox (test_fixtures/demo_week_sandbox.js) on the made-up family (kid_a … kid_d), with up to four
 * devices on ONE in-memory database: Mom's (the Mom switch on), a kid's own device (kcKid, no Mom switch), another kid's, and Dad's
 * own device (?kiosk=dad). A CONTROL world runs this same tree with MEDS taken out (test_fixtures/meds_out.js), and the stripped tree
 * is checked byte for byte against the merge base. Every medicine here is a made-up placeholder ("Placeholder A") with made-up
 * hours; no real medicine, amount or family name appears.
 * Then the same checks run again against planted faults (meds.js or index.html changed one way each); every fault must be caught.
 *   run: node test_medicines.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const P = require(path.join(__dirname, "perf_budget_measure.js"));
const MO = require(path.join(__dirname, "test_fixtures", "meds_out.js")), D5 = require(path.join(__dirname, "test_fixtures", "dad_five_out.js"));   // D5: MEDDAD (2026-12-28), the door on Dad's page, is newer and taken out first
const WPO = require(path.join(__dirname, "test_fixtures", "wellpriv_out.js")).out;   // WELLPRIV (2026-12-05): its comment names wellness/meds; taken out before the no-trace check
const FX = JSON.parse(fs.readFileSync(path.join(__dirname, "test_fixtures", "living_demo_family.json"), "utf8"));
const INDEX = path.join(__dirname, "index.html");
const SRC = fs.readFileSync(INDEX, "utf8");
const MEDS = fs.readFileSync(path.join(__dirname, "meds.js"), "utf8");
const SW = fs.readFileSync(path.join(__dirname, "sw.js"), "utf8");
const HJS = require(path.join(__dirname, "test_fixtures", "health_todo_out.js")).out(fs.readFileSync(path.join(__dirname, "health.js"), "utf8"));   // slice 1's Health page (lazy), run into the sandbox as the app would fetch it · HEALTHTODO (slice 2b, 2026-12-07): a newer slice's 📝📅 cards share the slot row; taken out (test_health_todo.js checks them)
const SELF = fs.readFileSync(__filename, "utf8");
const count = (s, x) => s.split(x).length - 1;
const hm = (iso, h, m) => { const d = new Date(iso + "T12:00:00"); d.setHours(h, m, 0, 0); return d.getTime(); };
const D1 = "2026-11-10", D2 = "2026-11-11", D3 = "2026-11-12";

function checker(quiet) {
  const r = { pass: 0, fail: 0, failed: [] };
  r.ok = (n, c, x) => { if (c) { r.pass++; if (!quiet) console.log("  ok  - " + n); } else { r.fail++; r.failed.push(n); if (!quiet) console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 700) + ")" : "")); } };
  return r;
}
const blockOf = s => { const a = s.indexOf("// MEDS_START"), b = s.indexOf("// MEDS_END\n"); return (a >= 0 && b > a) ? s.slice(a, b + 12) : ""; };
const codeOnly = s => P.scanJs(s).cm;   // comments blanked

// ── the merge base (the tree this branch grew from) ──
let BASE_IDX = "", BASE_SW = "";
try { const mb = cp.execSync("git merge-base HEAD origin/main", { cwd: __dirname, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  BASE_IDX = cp.execSync("git show " + mb + ":index.html", { cwd: __dirname, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] });
  BASE_SW = cp.execSync("git show " + mb + ":sw.js", { cwd: __dirname, encoding: "utf8", maxBuffer: 1 << 24, stdio: ["ignore", "pipe", "ignore"] }); } catch (e) { BASE_IDX = ""; }

// ══ static checks on the source text ══
function staticChecks(T, mjs, idx, sw) {
  const BLOCK = blockOf(idx), MB = blockOf(mjs);
  T.ok("the MEDS block is in index.html once, citing her words and 2026-11-17 / 2026-11-18 / 2026-12-05",
    BLOCK.length > 800 && count(idx, "// MEDS_START") === 1 && count(idx, "// MEDS_END") === 1 && /2026-11-17/.test(BLOCK) && /2026-11-18/.test(BLOCK) && /2026-12-05/.test(BLOCK) && BLOCK.indexOf("medicine reminders") > 0);
  T.ok("meds.js carries its own MEDS block citing her answers, and ends with its ready flag",
    MB.length > 4000 && /2026-11-18/.test(MB) && MB.indexOf("You choose per medicine") > 0 && MB.indexOf("this kid can tap it") > 0 && /window\._haLazy_meds=true;[^\n]*\n$/.test(mjs));
  const stripped = MO.out(D5.out(idx));
  T.ok("taken out (meds_out.js), the tree has no trace: no MEDS, no med* hook, no meds path", !/\bMEDS\b|\/\*MEDS/.test(WPO(stripped)) && !/\bmed(RowChips|CardHTML|Page)\b|renderMPMeds|wellness\/med|"meds"|'meds'/.test(WPO(stripped)));
  if (BASE_IDX && BASE_IDX.indexOf("// MEDS_START") < 0) {   // only while MEDS is a branch: once merged (#670, 2026-12-07) the merge base holds MEDS itself, as test_med_remind.js does for MEDREMIND
    T.ok("…and is the merge base's index.html byte for byte", stripped === BASE_IDX);
    T.ok("…and sw.js taken out is the merge base's sw.js byte for byte", MO.outSw(sw) === BASE_SW);
  }
  const grow = Buffer.byteLength(D5.out(idx)) - Buffer.byteLength(stripped);
  T.ok("index.html grows under 4 KB for Medicines, plus under 5 KB for their reminders (MEDREMIND, slice 7, with MEDKID) (" + grow + " bytes; the rest is in meds.js, loaded only on a parent's device)", grow > 0 && grow < 4096 + 5120, grow);
  // the three insertions: whole tagged pieces that write nothing
  const ins = idx.match(/\/\*MEDS\*\/(?:(?!\/\*MEDS)[\s\S])*?\/\*MEDS_\*\//g) || [];
  T.ok("five tagged insertions in index.html (the Health tab lit, the Medicines row, the page, 💊 on slice 1's row, meds.js for a person's page), writing nothing",
    ins.length === 5 && ins.every(x => !/\bdb\b|HA_LS|\.set\(|\.update\(|\.remove\(|\.push\(/.test(x)) && ins.every(x => /typeof (medRowHTML|renderMPMeds|medChipHTML|medEnsure)==="function"|active==='meds'/.test(x)), ins.length);
  T.ok("the block names the lazy file, files the page under the ❤️ Health area, and adds no listener and no write",
    /HA_LAZY_FILES\.meds="meds\.js";/.test(BLOCK) && /AREA_VIEWS\.meds=\["health"\];/.test(BLOCK) && /SS_OTHER_VIEWS\.push\("meds"\);/.test(BLOCK) && !/\.on\(|\.once\(|\.set\(|\.update\(|\.remove\(|\bdb\./.test(codeOnly(BLOCK)));
  // meds.js's saves
  const code = codeOnly(mjs);
  const sites = code.match(/db\.ref\([^;]*?\)\.(set|update|remove|transaction|push)\(/g) || [];
  const EXPECT = ['db.ref("wellness/medLog/"+id+"/"+key).set(', 'db.ref("wellness/medLog/"+id+"/"+key).remove(', 'db.ref("wellness/medLog/"+id+"/"+key).update(',
    'db.ref("wellness/meds/"+F.id).update(', 'db.ref("wellness/meds/"+id).set(', 'db.ref("wellness/meds/"+id+"/stopped").set(', 'db.ref("wellness/meds/"+id+"/stopped").remove(', 'db.ref("wellness/medKid").update(', 'db.ref("wellness/medDad").update('];   // the last two: MEDKID (2026-12-24), the short list a kid's tablet reads, and MEDDAD (2026-12-28), the one Dad's link reads
  T.ok("meds.js saves at exactly 9 places, each a targeted path under wellness/meds/<id> or wellness/medLog/<id>/<key>",
    sites.length === 9 && EXPECT.every(e => count(code, e) === 1), sites);
  T.ok("…each behind medLive() (db && !_dryRun()) on its own line, and MEDKID's behind the same check at its top", count(code, "if(medLive()) db.ref(") === 7 && /if\(!medOn\|\|!medKidSaw\.meds\|\|!medKidSaw\.list\|\|!medLive\(\)\) return;/.test(code) && /function medLive\(\)\{ return !!\(typeof db!=="undefined"&&db\)&&!\(typeof _dryRun==="function"&&_dryRun\(\)\); \}/.test(code));
  T.ok("no transaction or push anywhere; never a whole node (wellness, wellness/meds, wellness/medLog)",
    !/db\.ref\([^;]*?\)\.(transaction|push)\(/.test(code) && !/db\.ref\("wellness(\/meds|\/medLog)?"\)\.(set|update|remove)/.test(code));
  const ons = code.match(/\.on\(/g) || [];
  T.ok("a parent's listeners are in medListen, once per page (meds, medLog, MEDKID's and MEDDAD's short lists), behind a parent check; the only other is MEDKID's, one marked medicine at a time", ons.length === 5 && /function medListen\(\)\{\s*if\(medOn\|\|[^\n]*\n\s*if\(!\(\(typeof momHereReal==="function"&&momHereReal\(\)\)\|\|medParent\(\)\)\) return;[^\n]*\n[^\n]*\n\s*db\.ref\("wellness\/meds"\)\.on\("value"[^\n]*\n\s*db\.ref\("wellness\/medLog"\)\.on\("value"/.test(code));
  // the safety rule, in the text
  T.ok("every box starts empty: medBlank has no value but the person", /function medBlank\(who\)\{ return \{id:null,who:who,what:"",how:"",every:"",gap:"",after:"",times:\[""\],long:"",days:"",end:"",note:"",kidTap:false,err:""\}; \}/.test(mjs));
  T.ok("no example anywhere: no placeholder text, no pick-lists (<select>/<option>), no number lists in meds.js",
    !/placeholder/i.test(code) && !/<select|<option|datalist/i.test(code) && !/\[\s*\d+(\.\d+)?\s*(,\s*\d+(\.\d+)?\s*)+\]/.test(code));
  const DOSE = /\d\s*(mg|mcg|ml|tablets?|pills?|capsules?|drops?|puffs?|units?|tsp|tbsp|teaspoons?|cc)\b/i;
  T.ok("no amount anywhere in the feature or this test (no number with a dose word)", !DOSE.test(mjs) && !DOSE.test(BLOCK) && !DOSE.test(SELF.replace(/const DOSE = [^\n]*\n/, "")));
  const screen = code + "\n" + codeOnly(BLOCK);
  T.ok("on-screen words: no em dash", screen.indexOf("—") < 0 && screen.indexOf("\\u2014") < 0 && screen.indexOf("&mdash;") < 0);
  T.ok("no regex lookbehind, no ?. / ??", !/\(\?<[=!]/.test(mjs + BLOCK) && !/\?\.[A-Za-z_$(\[]|\?\?/.test(screen));
  { const m = /const lazyM = req\.method === 'GET' && (\/[^\n]*?\/)\.exec\(/.exec(sw); const re = m ? eval(m[1]) : null;
    T.ok("sw.js keeps meds.js offline (and not a look-alike)", !!re && re.test("/fam/meds.js") && !re.test("/fam/xmeds.js")); }
  { const m = /Object\.assign\(window,\{([^}]*)\}\);/.exec(mjs); const names = m ? m[1].split(",").map(s => s.trim()) : [];
    T.ok("every name meds.js puts on window starts with med (test_window_names keeps the rest)", names.length >= 15 && names.every(n => /^med[A-Z]/.test(n)) && names.indexOf("medCardHTML") >= 0); }
  T.ok("medCardHTML(person) is the one entry for a person's page", /^function medCardHTML\(person\)\{/m.test(mjs));
}

// ══ the sandbox worlds ══
const tmpFiles = [];
function tmpIndex(text, tag) { const p = path.join(os.tmpdir(), "meds_" + tag + "_" + process.pid + "_" + tmpFiles.length + ".html"); fs.writeFileSync(p, text); tmpFiles.push(p); return p; }
async function world(idxPath) {
  const clock = S.makeClock(hm(D1, 7, 0)); clock.boot = clock.now;
  const sched = S.makeScheduler(clock);
  const db = S.makeDb(JSON.parse(JSON.stringify(FX.db)), clock, sched);
  const flush = async ms => { await sched.run(clock.now + (ms == null ? 1500 : ms)); };
  const dev = (name, id) => { const X = S.bootDevice({ name, dev: id, db, clock, sched, family: FX.family, indexPath: idxPath });
    X.run('__HARNESS_NO_RENDER=true; tab="kids"; var __toasts=[], __conf=[], __confAns=true; gwShowToast=function(s){ __toasts.push(String(s)); }; confirm=function(s){ __conf.push(String(s)); return __confAns; };');
    return X; };
  const W = { db, clock, sched, flush, dev };
  W.at = async (iso, h, m) => { await sched.run(hm(iso, h, m)); };   // every timer due by then runs; the clock stops exactly there
  W.mark = () => db.log.length;
  W.since = m => db.log.slice(m).filter(l => !/^wellness\/(medKid|medDad)(\/|$)/.test(l.path)).map(l => ({ op: l.op, path: l.path, dev: l.dev, keys: l.keys }));
  return W;
}
const J = JSON.stringify;
const medsOf = W => W.db.get("wellness/meds") || {};
const logOf = (W, id) => W.db.get("wellness/medLog/" + id) || {};
// connDiary/<day>/<device> is the app's own per-device boot diary (CONNDIARY), written on a timer by every device in BOTH worlds and
// keyed by a random device id: it is left out of the comparisons below, and nothing else is.
const DIARY = /^connDiary\//;
const outside = W => { const t = JSON.parse(J(W.db.tree.root)); if (t.wellness) { delete t.wellness.meds; delete t.wellness.medLog; delete t.wellness.medKid; delete t.wellness.medDad; } if (t.wellness && !Object.keys(t.wellness).length) delete t.wellness; delete t.connDiary; return J(t); };
const TARGET = /^wellness\/(meds\/m[a-z0-9]+(\/stopped)?|medLog\/m[a-z0-9]+\/t[a-z0-9]+)$/;

async function scenario(T, mjs, idxPath, controlPath, full) {
  const W = await world(idxPath);
  const A = W.dev("mom", "dev_mom"), K = W.dev("kid", "dev_kid"), K2 = W.dev("kid2", "dev_kid2"), Dd = W.dev("dad", "dev_dad");
  A.momOn(); K.run('haMomOff(); kcKid="kid_b"'); K2.run('haMomOff(); kcKid="kid_a"'); Dd.run('haMomOff(); HA_LS.setItem("ha_kiosk","dad")');
  await W.flush(3000);
  T.ok("(set-up) Mom's device is a parent; the kid devices are not; Dad's device is (?kiosk=dad)", A.run("momHere()") === true && K.run("!momHere()&&!_kioskD()") && Dd.run("_kioskD()&&!momHere()"));

  // ── 1 · the way in: ❤️ Health ▸ 💊 Medicines, behind Mom's Day's own door ──
  { const row = A.run("mpGroupRow('weigh')"), rowM = A.run("mpGroupRow('meds')"), nav = A.run("mpSubnav('meds')");
    const lbl = h => (h.match(/>([^<>]+)<\/button>/g) || []).map(x => x.slice(1, -9));
    const lit = h => (h.match(/border:1\.5px solid #2B7A78[^>]*>([^<>]+)<\/button>/g) || []).map(x => x.replace(/^[^>]*>/, "").slice(0, -9));
    T.ok("ONE Health row (slice 1's): 📋 Today · each kid · Mom · Dad · ⚖️ Weigh-In · 💊 Medicines, Weigh-In lit on its page",
      count(row, 'id="mp-health-row"') === 1 && J(lbl(row)) === J(["📋 Today", "Kid A", "Kid B", "Kid C", "Kid D", "Mom", "Dad", "⚖️ Weigh-In", "💊 Medicines"]) && J(lit(row)) === J(["⚖️ Weigh-In"]) && count(row, "mpGoto('meds')") === 1, [lbl(row), lit(row)]);
    T.ok("the Medicines page draws that same row once, 💊 lit; its people chips pick whose medicines (medPick), 📋 Today and ⚖️ Weigh-In go where they always go",
      count(rowM, 'id="mp-health-row"') === 1 && J(lbl(rowM)) === J(lbl(row)) && J(lit(rowM)) === J(["💊 Medicines"]) && ["kid_a", "kid_b", "kid_c", "kid_d", "mom", "dad"].every(w => rowM.indexOf("medPick('" + w + "')") > 0) && rowM.indexOf("hpgGo('today')") > 0 && count(rowM, "hpgGo(") === 1 && rowM.indexOf("mpGoto('weigh')") > 0, [lbl(rowM), lit(rowM)]);
    T.ok("on a person's Health page the row shows 💊 too, not lit", (() => { const h = A.run('(function(){ tab="moms-plan"; mpSubView="health"; hpgWho="kid_b"; var r=mpGroupRow("weigh"); tab="kids"; mpSubView="plan"; hpgWho="today"; return r; })()'); return J(lbl(h)) === J(lbl(row)) && J(lit(h)) === J(["Kid B"]); })());
    T.ok("no jump row on the Medicines page (it is not a Today page)", A.run('(function(){ tab="moms-plan"; mpSubView="meds"; var r=ssJumpOn(); tab="kids"; mpSubView="plan"; return r; })()') === false);
    T.ok("on the Medicines page the ❤️ Health tab is the lit one", /background:#2B7A78[^>]*>❤️ Health/.test(nav) && nav.indexOf("💊 Medicines") > 0);
    T.ok("the page goes with the ❤️ Health area", A.run('JSON.stringify(AREA_VIEWS.meds)') === '["health"]');
    const el = '(function(){ var el={innerHTML:""}; tab="moms-plan"; mpSubView="meds"; renderMomsPlanView(el); tab="kids"; return el.innerHTML; })()';
    const before = A.run(el);
    T.ok("before meds.js is here: the page says Opening… and asks for meds.js (one load)", before.indexOf("Opening…") > 0 && A.run("!!_haLazyP.meds") && before.indexOf("data-med-card") < 0);
    const kidPage = K.run(el);
    T.ok("a kid device (no Mom switch) gets Mom's Day's 🔒 door, not the page", kidPage.indexOf('id="mg-pin"') > 0 && kidPage.indexOf("Medicines you type in") < 0);
  }
  [A, K, K2, Dd].forEach(X => { X.run(mjs); });   // meds.js arrives (the sandbox has no <script> loader)
  await W.flush(1500);
  T.ok("MEDDAD: on Dad's link the file alone reads no list; the Medicines page asks for it", !W.db.listeners.some(l => l.dev === "dev_dad" && /^wellness\/med/.test(l.path)));
  Dd.run('medCardHTML("dad")'); await W.flush(1500);
  T.ok("(set-up) meds.js ran on every device", [A, K, K2, Dd].every(X => X.run('typeof medCardHTML==="function"&&window._haLazy_meds===true')));
  T.ok("loading meds.js starts reading meds, medLog and the two short lists on Mom's device, and on Dad's once his page asks; on a kid's it reads nothing", J(W.db.listeners.filter(l => /^wellness\/med/.test(l.path)).map(l => l.dev + " " + l.path).sort()) === J(["dev_dad", "dev_mom"].reduce((a, d) => a.concat(["medDad", "medKid", "medLog", "meds"].map(p => d + " wellness/" + p)), [])));
  K.run('mrLineHTML("kid_b")'); K2.run('mrLineHTML("kid_a")'); await W.flush(500);   // MEDKID: a kid's page drawn once starts that kid's short list
  { const page = A.run('(function(){ var el={innerHTML:""}; tab="moms-plan"; mpSubView="meds"; renderMomsPlanView(el); tab="kids"; return el.innerHTML; })()');
    T.ok("Mom: the page is the Health row (no second row of people) and one person's 💊 card with ＋ Add a medicine (the first person in the row)",
      count(page, 'id="mp-health-row"') === 1 && page.indexOf("data-med-who") < 0 && page.indexOf('data-med-card="kid_a"') > 0 && page.indexOf('data-med-add="kid_a"') > 0 && /border:1\.5px solid #2B7A78[^>]*>Kid A<\/button>/.test(page) && page.indexOf("It never suggests a medicine, an amount or a time.") > 0);
    A.run("medPick('mom')"); const pm = A.run('(function(){ var el={innerHTML:""}; tab="moms-plan"; mpSubView="meds"; renderMomsPlanView(el); tab="kids"; return el.innerHTML; })()');
    T.ok("…tapping Mom in the row shows Mom's card, Mom's chip lit", pm.indexOf('data-med-card="mom"') > 0 && /border:1\.5px solid #2B7A78[^>]*>Mom<\/button>/.test(pm)); }
  const L0 = W.db.listeners.length;
  A.run("medCardHTML('kid_a')"); A.run("medCardHTML('kid_b')"); await W.flush(500);
  T.ok("drawing again adds no listener (medListen runs once per device)", W.db.listeners.length === L0);
  const OUT0 = outside(W), M0 = W.mark();

  // ── 2 · a kid can never add or change a medicine ──
  { const m = W.mark();
    const r = K.run('[medAdd("kid_b"), medF===null, (medF={id:null,who:"kid_b",what:"Placeholder K",how:"needed",every:"",times:[""],long:"open",days:"",end:"",note:"",kidTap:true,err:""}, medSave()), (medF||{}).what]');
    K.run("medF=null"); await W.flush(1000);
    T.ok("kid device: ＋ Add does nothing, and even a filled-in form will not save", J(r) === J([false, true, false, "Placeholder K"]) && W.since(m).length === 0 && Object.keys(medsOf(W)).length === 0, r);
    T.ok("kid device: the card for their own page is empty (no Add button, nothing to see)", K.run("medCardHTML('kid_b')") === ""); }

  // ── 3 · entering: every box starts empty; the parent's words only ──
  A.run('medAdd("kid_b")');
  { const f = A.run("medFormHTML()");
    T.ok("the form starts empty: no value typed in, no box ticked, no example", A.run('JSON.stringify(medF)') === J({ id: null, who: "kid_b", what: "", how: "", every: "", gap: "", after: "", times: [""], long: "", days: "", end: "", note: "", kidTap: false, err: "" }) &&
      !/ checked/.test(f) && !/placeholder/i.test(f) && !/value="[^"]+"/.test(f.replace(/name="medf-after" value="m[a-z0-9]+"/g, "").replace(/value="(every|times|after|needed|days|date|open)"/g, "")));   // MEDREMIND: + "after", and the list's own medicines
    T.ok("for a kid it has the switch \"can tap Taken\", off; the words say a parent taps otherwise", f.indexOf('data-medf="kidTap"') > 0 && f.indexOf("Kid B can tap Taken") > 0 && f.indexOf("Off: only a parent taps Taken.") > 0);
    A.run("medFCancel(); medAdd('mom')");
    T.ok("for Mom (a grown-up) there is no kid switch", A.run("medFormHTML()").indexOf('data-medf="kidTap"') < 0);
    A.run("medFCancel()"); }
  { const m = W.mark(); A.run('medAdd("kid_b")');
    const errs = A.run(`(function(){ var o=[];
      medSave(); o.push(medF.err);
      medFSet("what","  Placeholder B  "); medSave(); o.push(medF.err);
      medFSet("how","every"); medSave(); o.push(medF.err);
      medFSet("every","abc"); medSave(); o.push(medF.err);
      medFSet("every","0"); medSave(); o.push(medF.err);
      medFSet("every","3"); medSave(); o.push(medF.err);
      medFSet("long","date"); medFSet("end","2026-11-01"); medSave(); o.push(medF.err);
      medFSet("long","days"); medFSet("days","x"); medSave(); o.push(medF.err);
      return o; })()`);
    T.ok("each missing or wrong box says so plainly and saves nothing",
      J(errs) === J(["Type what it is.", "Pick when.", "Type the hours.", "Type the hours.", "Type the hours.", "Pick for how long.", "The last day is before the start.", "Type the days."]) && W.since(m).length === 0, errs);
    A.run('medFSet("long","open"); medSave()'); await W.flush(1000);
    const ms = medsOf(W), ids = Object.keys(ms), w = W.since(m);
    T.ok("saved: ONE set of wellness/meds/<new id>", w.length === 1 && w[0].op === "set" && TARGET.test(w[0].path) && ids.length === 1, w);
    T.ok("…holding exactly what was typed (trimmed), the start day, who added it, and no kid switch (off by default)",
      ids.length === 1 && J(Object.keys(ms[ids[0]]).sort()) === J(["by", "every", "how", "long", "start", "ts", "what", "who"]) && ms[ids[0]].what === "Placeholder B" && ms[ids[0]].every === 3 && ms[ids[0]].how === "every" && ms[ids[0]].long === "open" && ms[ids[0]].who === "kid_b" && ms[ids[0]].by === "mom" && ms[ids[0]].start === D1, ms); }
  const IB = Object.keys(medsOf(W))[0];

  // ── 4 · the per-medicine kid switch ──
  { const m = W.mark();
    const forced = (X, sw) => X.run(`(function(){ medData.meds["mforced"]={who:"kid_b",what:"Placeholder F",how:"needed",long:"open",start:"${D1}"${sw?",kidTap:true":""}}; var r=medTake("mforced"); delete medData.meds.mforced; delete medData.log.mforced; return r; })()`);
    T.ok("even if an unmarked medicine were on the kid's device it could not be tapped, nor a marked one on another kid's", forced(K, false) === false && forced(K2, true) === false); await W.flush(500);
    T.ok("switch off: the kid's own device cannot tap Taken, and sees no card", K.run(`medTake("${IB}")`) === false && K.run("medCardHTML('kid_b')") === "" && W.since(m).length === 0);
    T.ok("…a parent can", A.run(`medCardHTML('kid_b')`).indexOf(`data-med-take="${IB}"`) > 0);
    A.run(`medEdit("${IB}"); medFSet("kidTap",true); medSave()`); await W.flush(1000);
    const w = W.since(m);
    T.ok("switched on: ONE update of that medicine's own fields, kidTap true, start and who unchanged",
      w.length === 1 && w[0].op === "update" && w[0].path === "wellness/meds/" + IB && w[0].keys.indexOf("kidTap") >= 0 && w[0].keys.indexOf("who") < 0 && w[0].keys.indexOf("start") < 0 && medsOf(W)[IB].kidTap === true && medsOf(W)[IB].start === D1, w);
    const kc = K.run("medCardHTML('kid_b')");
    T.ok("the kid's own device now shows the medicine with ✓ Taken, and no Add, Edit, Stop, Undo, time fix or record",
      kc.indexOf(`data-med-take="${IB}"`) > 0 && !/data-med-add|medEdit|medStop|medUndo|medFixTime|data-med-record/.test(kc));
    T.ok("another kid's device sees nothing and cannot tap it", K2.run("medCardHTML('kid_b')") === "" && K2.run(`medTake("${IB}")`) === false);
    T.ok("the kid still cannot change it (Edit, Stop)", K.run(`[medEdit("${IB}"),medStop("${IB}")]`).join() === "false,false" && medsOf(W)[IB].stopped === undefined); }

  // ── 5 · every N hours, counted from when the last one was really taken ──
  await W.at(D1, 8, 0);
  { const c = A.run("medCardHTML('kid_b')");
    T.ok("before the first one: no time is made up; the first Taken starts the count", A.run(`medNextDue("${IB}")`) === null && c.indexOf("Not taken yet. The first Taken starts the count.") > 0); }
  { const m = W.mark(); const r = K.run(`medTake("${IB}")`); await W.flush(1000); const w = W.since(m), L = logOf(W, IB), k = Object.keys(L);
    T.ok("the kid taps ✓ Taken at 8:00: ONE set of wellness/medLog/<id>/<key> = {at, by: the kid, ts}",
      r === true && w.length === 1 && w[0].op === "set" && TARGET.test(w[0].path) && k.length === 1 && J(L[k[0]]) === J({ at: hm(D1, 8, 0), by: "kid_b", ts: hm(D1, 8, 0) }), [w, L]);
    T.ok("next due 11:00 (3 hours after it was taken)", A.run(`medNextDue("${IB}")`) === hm(D1, 11, 0) && A.run("medCardHTML('kid_b')").indexOf("Next: due 11:00 AM") > 0); }
  { const m = W.mark(); const r = A.run(`medTake("${IB}")`); await W.flush(500);
    T.ok("a second tap within the minute is not recorded twice", r === false && W.since(m).length === 0); }
  await W.at(D1, 9, 30);
  { const m = W.mark(); A.run("__conf=[]; __confAns=false"); const r = A.run(`medTake("${IB}")`); await W.flush(500);
    T.ok("an early tap (9:30, before 11:00) asks first: \"Earlier than the time you set. Record anyway?\" No → nothing saved",
      r === false && J(A.run("__conf")) === J(["Earlier than the time you set. Record anyway?"]) && W.since(m).length === 0); A.run("__confAns=true; __conf=[]"); }
  await W.at(D1, 12, 10);
  { const m = W.mark(); const r = A.run(`medTake("${IB}")`); await W.flush(1000);
    T.ok("late (12:10, due was 11:00): no question, recorded by Mom", r === true && A.run("__conf.length") === 0 && W.since(m).length === 1);
    T.ok("next due 3:10 PM: counted from the late dose, not from 11:00 + 3", A.run(`medNextDue("${IB}")`) === hm(D1, 15, 10) && A.run("medCardHTML('kid_b')").indexOf("Next: due 3:10 PM") > 0); }
  { const key = Object.keys(logOf(W, IB)).find(k => logOf(W, IB)[k].at === hm(D1, 12, 10));
    const m = W.mark(); const r = A.run(`medFixTime("${IB}","${key}","11:40")`); await W.flush(1000); const w = W.since(m);
    T.ok("Mom fixes when it was really taken (11:40): ONE update of that entry {at, fix}", r === true && w.length === 1 && w[0].op === "update" && w[0].path === "wellness/medLog/" + IB + "/" + key && J(w[0].keys.sort()) === J(["at", "fix"]) && logOf(W, IB)[key].at === hm(D1, 11, 40));
    T.ok("…and the next one moves with it (2:40 PM)", A.run(`medNextDue("${IB}")`) === hm(D1, 14, 40));
    T.ok("a time that has not come yet is refused", A.run(`medFixTime("${IB}","${key}","23:00")`) === false && logOf(W, IB)[key].at === hm(D1, 11, 40));
    T.ok("the kid cannot fix a time or undo", K.run(`[medFixTime("${IB}","${key}","10:00"),medUndo("${IB}","${key}")]`).join() === "false,false" && !!logOf(W, IB)[key]);
    const m2 = W.mark(); const u = A.run(`medUndo("${IB}","${key}")`); await W.flush(1000); const w2 = W.since(m2);
    T.ok("↩ Undo (a parent): ONE remove of that entry; the count goes back to the 8:00 dose (11:00)", u === true && w2.length === 1 && w2[0].op === "remove" && w2[0].path === "wellness/medLog/" + IB + "/" + key && A.run(`medNextDue("${IB}")`) === hm(D1, 11, 0)); }

  // ── 6 · set times, and only when needed ──
  A.run('medAdd("kid_a"); medFSet("what","Placeholder C"); medFSet("how","times"); medFTime(0,"20:00"); medFTimeAdd(); medFTime(1,"07:30"); medFSet("long","days"); medFSet("days","2"); medSave()'); await W.flush(1000);
  const IC = Object.keys(medsOf(W)).find(id => medsOf(W)[id].what === "Placeholder C");
  T.ok("set times: saved sorted, with its last day (2 days = today and tomorrow)", !!IC && J(medsOf(W)[IC].times) === J(["07:30", "20:00"]) && medsOf(W)[IC].days === 2 && medsOf(W)[IC].end === D2, IC && medsOf(W)[IC]);
  { const m = W.mark();
    T.ok("a set-times medicine is ticked against one of its times only (none, or one not set, is refused)", A.run(`[medTake("${IC}"),medTake("${IC}","09:00")].join()`) === "false,false" && W.since(m).length === 0);
    const r = A.run(`medTake("${IC}","07:30")`); await W.flush(1000); const L = logOf(W, IC), k = Object.keys(L);
    T.ok("12:10: 7:30 ticked late, no question; the entry says which time it answers", r === true && k.length === 1 && L[k[0]].slot === "07:30" && Math.abs(L[k[0]].at - hm(D1, 12, 10)) < 60000 && A.run("__conf.length") === 0);
    await W.flush(70000);
    T.ok("the same time cannot be ticked twice (a minute later too)", A.run(`medTake("${IC}","07:30")`) === false && Object.keys(logOf(W, IC)).length === 1 && A.run("__toasts.indexOf(\"Already ticked.\")>=0"));
    T.ok("next due 8:00 PM, marked on its row", A.run(`medNextDue("${IC}")`) === hm(D1, 20, 0) && /data-med-slot="20:00"[^>]*><span style="font-weight:800">8:00 PM<\/span><span[^>]*>due<\/span>/.test(A.run("medCardHTML('kid_a')")));
    A.run("__conf=[]; __confAns=false"); const e = A.run(`medTake("${IC}","20:00")`); A.run("__confAns=true");
    T.ok("8:00 PM tapped at noon asks first", e === false && A.run("__conf.length") === 1); A.run("__conf=[]"); }
  A.run('medAdd("mom"); medFSet("what","Placeholder D"); medFSet("how","needed"); medFSet("long","open"); medFSet("note","Placeholder note"); medFSet("kidTap",true); medSave()'); await W.flush(1000);
  const ID = Object.keys(medsOf(W)).find(id => medsOf(W)[id].what === "Placeholder D");
  T.ok("Mom's own medicine: the kid switch is never stored for a grown-up", !!ID && medsOf(W)[ID].kidTap === undefined && medsOf(W)[ID].note === "Placeholder note");
  { const r = A.run(`medTake("${ID}")`); await W.flush(70000); const r2 = A.run(`medTake("${ID}")`); await W.flush(1000);
    T.ok("only when needed: Taken any time, never a question, never a due time", r === true && r2 === true && A.run("__conf.length") === 0 && A.run(`medNextDue("${ID}")`) === null && Object.keys(logOf(W, ID)).length === 2); }
  { await W.flush(70000); const m = W.mark(); const r = Dd.run(`medTake("${ID}")`); await W.flush(1000); const L = logOf(W, ID);
    T.ok("Dad's own device is a parent: his tap is recorded as Dad", r === true && W.since(m).length === 1 && Object.values(L).some(e => e.by === "dad"));
    const a = Dd.run('medAdd("dad")'); Dd.run("medFCancel()");
    T.ok("…and he can add (the form opens on his device)", a === true); }

  A.run('medAdd("kid_c"); medFSet("what","Placeholder F"); medFSet("how","needed"); medFSet("long","days"); medFSet("days","1"); medSave()'); await W.flush(1000);
  const IF = Object.keys(medsOf(W)).find(id => medsOf(W)[id].what === "Placeholder F");
  T.ok("1 day = today only (its last day is today)", !!IF && medsOf(W)[IF].end === D1);
  // ── 7 · the course's last day ──
  await W.at(D3, 9, 0);
  A.run(`medEdit("${IC}"); medFSet("note","Placeholder note"); medSave()`); await W.flush(1000);
  T.ok("a change two days later keeps the course's own days: still Nov 10 to Nov 11", medsOf(W)[IC].start === D1 && medsOf(W)[IC].end === D2 && medsOf(W)[IC].note === "Placeholder note");
  { const m = W.mark();
    T.ok("after its last day an only-when-needed course takes no Taken either, and has moved to Finished (MEDREMIND, slice 7)", A.run(`medTake("${IF}")`) === false && W.since(m).length === 0 && A.run("medCardHTML('kid_c')").indexOf("Finished (1)") > 0 && A.run("medCardHTML('kid_c')").indexOf(`data-med="${IF}"`) < 0 && A.run("medCardHTML('kid_c')").indexOf(`data-med-take="${IF}"`) < 0); }
  { const m = W.mark(); const r = A.run(`medTake("${IC}","07:30")`);
    T.ok("after its last day a course takes no more ticks, and has moved to Finished (MEDREMIND, slice 7)", r === false && W.since(m).length === 0 && A.run("medCardHTML('kid_a')").indexOf("Finished (1)") > 0 && A.run("medCardHTML('kid_a')").indexOf(`data-med="${IC}"`) < 0); }

  // ── 8 · the record; stop and start again ──
  { A.run("medFold={}; medFoldT('rec_kid_b')"); const rec = A.run("medCardHTML('kid_b')");
    T.ok("📜 Record: every dose for that person, by day, newest first, with who tapped it", /data-med-record="kid_b"/.test(rec) && rec.indexOf("Record (1)") > 0 && rec.indexOf("8:00 AM · Placeholder B · Kid B") > 0 && rec.indexOf("Tue, Nov 10") > 0);
    const m = W.mark(); const s = A.run(`medStop("${IB}")`); await W.flush(1000); const w = W.since(m);
    T.ok("⏹ Stop (asks first): ONE leaf, wellness/meds/<id>/stopped; the record is untouched", s === true && w.length === 1 && w[0].op === "set" && w[0].path === "wellness/meds/" + IB + "/stopped" && Object.keys(logOf(W, IB)).length === 1 && !!medsOf(W)[IB].what);
    const after = A.run("medFold.stop_kid_b=true; medCardHTML('kid_b')");
    T.ok("…it leaves the list, shows under Stopped, and its dose stays in the record", after.indexOf('data-med="' + IB + '"') < 0 && after.indexOf('data-med-stopped="' + IB + '"') > 0 && after.indexOf("Record (1)") > 0 && after.indexOf("8:00 AM · Placeholder B") > 0);
    T.ok("…and the kid can no longer tap it", K.run(`medTake("${IB}")`) === false && K.run("medCardHTML('kid_b')") === "");
    const m2 = W.mark(); const g = A.run(`medRestart("${IB}")`); await W.flush(1000); const w2 = W.since(m2);
    T.ok("↩ Start again: ONE remove of that leaf", g === true && w2.length === 1 && w2[0].op === "remove" && w2[0].path === "wellness/meds/" + IB + "/stopped" && medsOf(W)[IB].stopped === undefined);
    A.run(`medEdit("${IB}"); medFSet("kidTap",false); medSave()`); await W.flush(1000);
    T.ok("switching the kid off again (two days later) removes the field (kidTap gone), keeps the start day, parent only from then on", medsOf(W)[IB].kidTap === undefined && medsOf(W)[IB].start === D1 && !!medsOf(W)[IB].edited && K.run(`medTake("${IB}")`) === false); }

  // ── 9 · dry run, and where everything went ──
  { A.run('HA_LS.setItem("ha_dryrun","1")'); const m = W.mark();
    A.run('medAdd("kid_c"); medFSet("what","Placeholder E"); medFSet("how","needed"); medFSet("long","open"); medSave()');
    const ie = A.run('Object.keys(medData.meds).find(function(k){ return medData.meds[k].what==="Placeholder E"; })');
    A.run(`medTake("${ie}")`); A.run('HA_LS.removeItem("ha_dryrun")'); await W.flush(1000);
    T.ok("?dryrun=1: saving and Taken write nothing", W.since(m).length === 0 && A.run("__toasts.some(function(s){ return /dry run/.test(s); })")); }
  { const all = W.since(M0).filter(l => !/^_debug/.test(l.path) && !DIARY.test(l.path));
    const bad = all.filter(l => !TARGET.test(l.path));
    T.ok("every write in this run (" + all.length + ") was a targeted path under wellness/meds/<id> or wellness/medLog/<id>/<key>", all.length >= 12 && bad.length === 0, bad);
    T.ok("nothing else in the database changed", outside(W) === OUT0); }

  // ── 11 · a person's Health page (slice 1, health.js): the 💊 card in its first slot ──
  { const H = await world(idxPath); const B = H.dev("mom2", "dev_mom2"), O = H.dev("other", "dev_other");
    B.momOn(); O.momOn(); await H.flush(3000);
    B.run(HJS); B.run('householdData.meta=householdData.meta||{}; householdData.meta.takeover=1;');   // health.js arrives; Take over on, as the page needs
    // the sandbox has no <script> loader: haLazyLoad("meds") is answered by running meds.js a moment later, as the browser would
    B.set("__MEDSRC", mjs); B.run('var __asked=[]; haLazyLoad=(function(orig){ return function(n){ __asked.push(n); if(n!=="meds") return orig(n); return new Promise(function(res){ setTimeout(function(){ (0,eval)(__MEDSRC); res(true); },50); }); }; })(haLazyLoad);');
    const page = () => B.run('document.getElementById("content").innerHTML');
    const slot = h => { const i = h.indexOf('<div id="hpg-cards"'); return i < 0 ? null : h.slice(i, h.indexOf("</div>", i) + 6); };
    B.run('(function(){ tab="moms-plan"; mpSubView="health"; hpgWho="today"; momSchedView=false; renderMomsPlan(document.getElementById("content")); })()'); await H.flush(2000);   // 📋 Today first: the chore history (the dots) comes in
    B.run('renderMomsPlan(document.getElementById("content"))'); await H.flush(500);
    T.ok("(set-up) 📋 Today drew and did not ask for meds.js", page().indexOf("Today’s health items for everyone") > 0 && J(B.run("__asked")) === "[]");
    B.run('(function(){ hpgWho="kid_b"; renderMomsPlan(document.getElementById("content")); })()');
    const h0 = page();
    T.ok("meds.js not here yet: the person's page draws, its 💊 slot is empty, nothing throws, and meds.js is asked for once",
      typeof B.run('typeof medCardHTML') === "string" && B.run('typeof medCardHTML') === "undefined" && h0.indexOf("✅ Daily health") > 0 && slot(h0) === '<div id="hpg-cards" data-who="kid_b"></div>' && J(B.run("__asked")) === J(["meds"]), [slot(h0), B.run("__asked")]);
    await H.flush(2000);
    const h1 = page();
    T.ok("…meds.js lands: the page draws again by itself (healthPageRedraw), with Kid B's 💊 card under ✅ Daily health", B.run('typeof medCardHTML') === "function" && (slot(h1) || "").indexOf('data-med-card="kid_b"') > 0 && h1.indexOf("No medicines for Kid B.") > 0 && h1.indexOf('data-med-add="kid_b"') > 0, slot(h1));
    O.run(mjs); await H.flush(1000);
    O.run('medAdd("kid_b"); medFSet("what","Placeholder G"); medFSet("how","needed"); medFSet("long","open"); medSave()'); await H.flush(2000);
    T.ok("a medicine added on another device shows on the open Health page (new data draws it again)", page().indexOf("Placeholder G") > 0 && page().indexOf('data-med-card="kid_b"') > 0);
    B.run('(function(){ hpgWho="today"; renderMomsPlan(document.getElementById("content")); })()');
    T.ok("📋 Today has no 💊 card (people's pages only)", page().indexOf("data-med-card") < 0 && page().indexOf("📋 Today") > 0);
    B.run('tab="kids"; mpSubView="plan"; renderMomsPlan(document.getElementById("content"));'); const before = page(); const n0 = B.run("__asked.length");
    O.run('medAdd("kid_b"); medFSet("what","Placeholder H"); medFSet("how","needed"); medFSet("long","open"); medSave()'); await H.flush(2000);
    T.ok("…and when no medicine page is showing, new data draws nothing over the page she is on", page() === before && B.run("__asked.length") === n0);
  }

  // ── 10 · the control: nothing else on screen changes ──
  if (full && controlPath) {
    const C = await world(controlPath); const CA = C.dev("mom", "dev_mom"), N = await world(idxPath), NA = N.dev("mom", "dev_mom");
    CA.momOn(); NA.momOn(); await C.flush(3000); await N.flush(3000);
    const bw = X => J(X.db.log.map(l => l.op + " " + (DIARY.test(l.path) ? "connDiary" : l.path)));
    T.ok("boot: the same writes in both worlds", bw(C) === bw(N), [bw(C).slice(0, 300), bw(N).slice(0, 300)]);
    T.ok("boot: the same listeners (" + N.db.listeners.length + "), none on wellness/meds or medLog", C.db.listeners.length === N.db.listeners.length && !N.db.listeners.some(l => /medLog|wellness\/meds/.test(l.path)));
    const PROBE = `(function(){ var o={}, el;
      el={innerHTML:""}; renderMomsDay(el); o.home=el.innerHTML;
      ["plan","house","cal","chores","hq"].forEach(function(v){ o["nav_"+v]=mpSubnav(v); o["row_"+v]=mpGroupRow(v); });
      el={innerHTML:""}; tab="moms-plan"; mpSubView="weigh"; renderMomsPlanView(el); tab="kids"; o.weigh=el.innerHTML;
      return JSON.stringify(o); })()`;
    const n = JSON.parse(NA.run(PROBE)), c = JSON.parse(CA.run(PROBE));
    const chip = /<button onclick="mpGoto\('meds'\)"[^>]*>💊 Medicines<\/button>/;
    T.ok("Mom's Day home, the other tabs' rows: byte for byte the control's", ["home", "nav_plan", "nav_house", "nav_cal", "nav_chores", "nav_hq", "row_plan", "row_house", "row_cal", "row_chores", "row_hq"].every(k => n[k] === c[k]),
      ["home", "nav_plan", "row_plan"].filter(k => n[k] !== c[k]));
    T.ok("⚖️ Weigh-In: the same page plus ONE 💊 Medicines chip", count(n.weigh, "mpGoto('meds')") === 1 && n.weigh.replace(chip, "") === c.weigh);
  }
  return W;
}

// ══ planted faults: each must be caught ══
const FAULTS = [
  ["a kid's device passes as a parent (could add and change)", "m", "function medParent(){ return ", "function medParent(){ return true||"],
  ["the kid switch is ignored (any kid taps their own)", "m", "if(m.kidTap===true&&medIsKid(m.who)", "if(medIsKid(m.who)"],
  ["the kid switch starts on", "m", "note:\"\",kidTap:false,err:\"\"}; }", "note:\"\",kidTap:true,err:\"\"}; }"],
  ["any kid's device can tap another kid's medicine", "m", "typeof kcKid!==\"undefined\"&&kcKid===m.who) return m.who;", "typeof kcKid!==\"undefined\"&&!!kcKid) return m.who;"],
  ["every N counted on a fixed clock from the first dose", "m", "return (h>0&&last)?last.at+h*3600000:null;", "return (h>0&&last)?medLogOf(id)[0].at+medLogOf(id).length*h*3600000:null;"],
  ["every N counted from the tap, not from when it was really taken", "m", "return (h>0&&last)?last.at+h*3600000:null;", "return (h>0&&last)?last.ts+h*3600000:null;"],
  ["a new medicine is saved as the whole list", "m", "if(medLive()) db.ref(\"wellness/meds/\"+id).set(rec);", "if(medLive()) db.ref(\"wellness/meds\").set(medData.meds);"],
  ["Taken saves outside wellness/", "m", "if(medLive()) db.ref(\"wellness/medLog/\"+id+\"/\"+key).set(rec);", "if(medLive()) db.ref(\"medLog/\"+id+\"/\"+key).set(rec);"],
  ["dry run still saves", "m", "&&!(typeof _dryRun===\"function\"&&_dryRun()); }", "; }"],
  ["a kid can undo", "m", "function medUndo(id,key){\n  if(!medParent()) return false;", "function medUndo(id,key){"],
  ["an early tap does not ask", "m", "if(((due&&now<due)||(m.how===\"after\"&&!due))&&typeof confirm===\"function\"&&!confirm(", "if(false&&!confirm("],
  ["an example number in the hours box", "m", "inputmode=\"decimal\" size=\"4\" value=\"'+esc(F.every)+'\"", "inputmode=\"decimal\" size=\"4\" placeholder=\"4\" value=\"'+esc(F.every)+'\""],
  ["an em dash on screen", "m", "Not taken yet. The first Taken starts the count.", "Not taken yet — the first Taken starts the count."],
  ["Stop wipes the record", "m", "if(medLive()) db.ref(\"wellness/meds/\"+id+\"/stopped\").set(m.stopped);", "if(medLive()){ db.ref(\"wellness/meds/\"+id+\"/stopped\").set(m.stopped); db.ref(\"wellness/medLog/\"+id).remove(); }"],
  ["the record hides a stopped medicine's doses", "m", "const ids=Object.keys(medData.meds||{}).filter(function(id){ const m=medOf(id); return m&&m.who===person; });\n  const all=[];", "const ids=Object.keys(medData.meds||{}).filter(function(id){ const m=medOf(id); return m&&m.who===person&&!m.stopped; });\n  const all=[];"],
  ["a course takes ticks after its last day", "m", "  if(!medOnDay(m,iso)) return false;   // before its first day", "  // before its first day"],
  ["a set time can be ticked twice", "m", "if(medTakenAt(id,iso,slot)){ medToast(\"Already ticked.\"); return false; }", ""],
  ["the 💊 Medicines chip is missing from Health's row", "i", "function medChipHTML(active,chip){ return chip(active==='meds',\"mpGoto('meds')\",'💊 Medicines'); }", "function medChipHTML(active,chip){ return ''; }"],
  ["the Medicines page draws slice 1's row as is (its people chips leave for the Health page)", "i", "+hpgPeople().map(w=>chip(w===who,\"if(typeof medPick==='function')medPick('\"+w+\"')\",", "+hpgPeople().map(w=>chip(w===who,\"hpgGo('\"+w+\"')\","],
  ["the Medicines page gets Home Base's jump row", "i", "SS_OTHER_VIEWS.push(\"meds\");  // not a Today page: no jump row\n", ""],
  ["a person's Health page never fetches meds.js", "i", "function medEnsure(){ if(typeof medCardHTML!==\"function\"&&typeof haLazyLoad===\"function\") haLazyLoad(\"meds\")", "function medEnsure(){ if(false) haLazyLoad(\"meds\")"],
  ["💊 lit on the Weigh-In page too", "i", "function medChipHTML(active,chip){ return chip(active==='meds',", "function medChipHTML(active,chip){ return chip(active==='meds'||active==='weigh',"],
  ["meds.js fetched on 📋 Today too (no card there)", "i", "  /*MEDS*/if(hpgWho!==\"today\"&&typeof medEnsure===\"function\") medEnsure();", "  /*MEDS*/if(typeof medEnsure===\"function\") medEnsure();"],
  ["new medicine data does not redraw a person's Health page", "m", "  if(typeof hpgShowing===\"function\"&&hpgShowing()&&typeof healthPageRedraw===\"function\") healthPageRedraw();\n", ""],
  ["the Medicines page skips Mom's Day's door", "i", "  if(!momGateOpen()){ el.innerHTML=momGateHTML();", "  if(mpSubView!=='meds'&&!momGateOpen()){ el.innerHTML=momGateHTML();"],
  ["editing moves the start day", "m", "const old=F.id?medOf(F.id):null, start=(old&&old.start)||medToday();", "const old=F.id?medOf(F.id):null, start=medToday();"],
];

(async function () {
  const T = checker(false);
  console.log("the change is where it should be");
  staticChecks(T, MEDS, SRC, SW);
  const CONTROL = tmpIndex(MO.out(SRC), "control");
  { const a = P.measure(__dirname).bootListeners, tmp = fs.mkdtempSync(path.join(os.tmpdir(), "meds_base_")); fs.writeFileSync(path.join(tmp, "index.html"), MO.out(SRC));
    const b = P.measure(tmp).bootListeners; fs.rmSync(tmp, { recursive: true, force: true });
    T.ok("start-up listeners unchanged: " + a.count + " in this tree, " + b.count + " in the control", a.count === b.count && J(a.byFunction) === J(b.byFunction)); }
  console.log("the made-up family, four devices on one database");
  await scenario(T, MEDS, INDEX, CONTROL, true);

  console.log("planted faults (" + FAULTS.length + "), each must be caught");
  let caught = 0;
  for (const [name, where, from, to] of FAULTS) {
    const base = where === "m" ? MEDS : SRC;
    if (count(base, from) !== 1) { T.ok("fault \"" + name + "\" can be planted (its text is there once)", false, count(base, from)); continue; }
    const mut = base.split(from).join(to);
    const F = checker(true);
    try {
      const mjs = where === "m" ? mut : MEDS, idx = where === "i" ? mut : SRC;
      staticChecks(F, mjs, idx, SW);
      await scenario(F, mjs, where === "i" ? tmpIndex(idx, "fault") : INDEX, null, false);
    } catch (e) { F.ok("ran (" + String(e).slice(0, 80) + ")", false); }
    const hit = F.fail > 0; if (hit) caught++;
    T.ok("fault caught: " + name + (hit ? "  [" + F.failed[0].slice(0, 70) + "]" : ""), hit);
  }
  T.ok("all " + FAULTS.length + " planted faults caught (at least 12)", caught === FAULTS.length && caught >= 12, caught);
  tmpFiles.forEach(p => { try { fs.unlinkSync(p); } catch (e) {} });
  console.log("\n" + T.pass + " passed, " + T.fail + " failed");
  process.exit(T.fail ? 1 : 0);
})().catch(e => { console.error(e); tmpFiles.forEach(p => { try { fs.unlinkSync(p); } catch (_) {} }); process.exit(1); });
