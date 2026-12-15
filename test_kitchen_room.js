/*
 * test_kitchen_room.js — KITCHENROOM: Household's 🍳 Kitchen chip folds into 🗺 Rooms ▸ Kitchen. Her words 2026-12-05: "So all of the
 * kitchen stuff, I know it has its own tab, but then it also has its own room area. Put its tab for kitchen, maybe go and all be
 * compiled into rooms as well. It feels like it's definitely a duplication."; then "Yes, build both".
 * The WHOLE app runs per device (test_fixtures/house_world.js on demo_week_sandbox.js) on a MADE-UP family (kid_a … kid_d) with a
 * kitchen of every kind: daily, on a weekday, every few weeks (machines, food safety, deep clean), one-time, as needed, a Mom row, a
 * Dad row, a health-filed kitchen row, a rotation whose kitchen turn travels to a kid whose own row is the living room, a row whose
 * saved room is no longer on the list (the room grid files it under ❔ No room), a retired one, two rows that say the same job, and rows
 * in other rooms whose words say kitchen (one dismissed). Plan on preview (her setting), Mon 11/16 9:00.
 * "The app before" = this tree with KITCHENROOM taken out (test_fixtures/kitchen_room_out.js), checked to be the tree the branch grew from.
 *   A  every way into the old chip lands on Rooms ▸ Kitchen; no dead tap (no kitchen room, older house.js, older index.html)
 *   B  every kitchen row the chip showed still shows: its Today rows, its sections, its pull-in list, byte for byte
 *   C  every control the chip had is drawn on Rooms ▸ Kitchen with the same onclick, and each tap writes what it wrote before
 *   D  everything else is the app before's: every other Household tab and room page, the Kitchen room page itself under the new
 *      fold row, Mom's Day's 🍳 Kitchen (meals) tab, every person's lists, the whole database; drawing and folding write nothing
 *   E  the source: the block, the strip, plain words
 *   run: node test_kitchen_room.js              (KR_INDEX / KR_HOUSE = another copy under test)
 *        node test_kitchen_room.js --faults     (plants each fault below in turn and checks the run above fails)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");

// ── planted faults: [what, file, from, to] — applied to the copy under test only ──
const FAULTS = [
  ["the folds drawn on every room", "h", 'function krRoomHTML(rid){ if(rid!=="kitchen"||', 'function krRoomHTML(rid){ if('],
  ["the old way in lands on 🏠 Whole house", "h", 'hhRmSel=krHas()?"kitchen":"";', 'hhRmSel="";'],
  ["renderHousehold forgets the old way in", "i", ' /*KITCHENROOM*/if(typeof hhView!=="undefined"&&hhView==="kitchen"){ if(typeof krLand==="function") krLand(); else hhView="rooms"; }/*KITCHENROOM_*/', ''],
  ["Today lets anyone tick a kid's row", "h", "+'<div onclick=\"'+(mom||!hhIsKid(r.who)?r.on:'')+'\"", "+'<div onclick=\"'+(r.on)+'\""],
  ["By kind lists the room grid's rows, not the chip's", "h", "function krKindsHTML(){ const J=hhJobs(), ids=ktRows(),", "function krKindsHTML(){ const J=hhJobs(), ids=(hhRoomChores().kitchen||[]),"],
  ["Pull in shown when not Mom", "h", '+(mom?_hhBtn("ktPullOpen=!ktPullOpen;hhRender()"', '+(true?_hhBtn("ktPullOpen=!ktPullOpen;hhRender()"'],
  ["Tick off today open by default", "h", "to=!!krOpen.today", "to=krOpen.today!==false"],
  ["a fold tap saves itself to the database", "h", "function krFold(k){ krOpen[k]=!krOpen[k];", 'function krFold(k){ krOpen[k]=!krOpen[k]; if(typeof db!=="undefined"&&db) db.ref("household/meta/krOpen/"+k).set(!!krOpen[k]);'],
  ["the kitchen-question day chips dropped", "h", "let h=(typeof ktAskSettingHTML===\"function\")?ktAskSettingHTML():'';", "let h='';"],
  ["Today drops the rotated turn", "h", "T=ktTodayRows(),", "T=ktTodayRows().filter(function(r){ return hhRoomOf(r.job)===\"kitchen\"; }),"],
  ["the Kitchen chip still drawn", "i", "// KITCHENROOM: hhKitchenHTML (the chip's own page) is gone.", "function hhKitchenHTML(){ return ''; }\n// KITCHENROOM: hhKitchenHTML (the chip's own page) is gone."],
  ["✕ Dismiss dismisses them all", "h", "_hhBtn(\"ktPullDismiss('\"+id+\"')\"", "_hhBtn(\"ktPullDismissRest()\""],
  ["Today rows lose ✎ Edit and 🚫 Retire", "h", "+(mom?_hhBtn(\"hhGiveToggle('\"+r.id+\"')\",'👤','','#475569')+ktActsHTML(r.id):'')", "+(mom?_hhBtn(\"hhGiveToggle('\"+r.id+\"')\",'👤','','#475569'):'')"],
  ["index.html alone (older house.js) leaves hhView on kitchen", "i", 'krLand(); else hhView="rooms"; }', 'krLand(); }'],
];
if (process.argv.includes("--faults")) {
  let caught = 0;
  FAULTS.forEach(function (f, i) {
    const r = cp.spawnSync(process.execPath, [__filename], { env: Object.assign({}, process.env, { KR_FAULT: String(i + 1) }), encoding: "utf8", maxBuffer: 1 << 26 });
    const m = /(\d+) passed, (\d+) failed/.exec(r.stdout || ""), nf = m ? +m[2] : -1, planted = !/FAULT_NOT_PLANTED/.test(r.stdout || ""), got = planted && r.status !== 0 && nf !== 0;
    if (got) caught++;
    console.log((got ? "  caught - " : "  MISSED - ") + "F" + (i + 1) + " " + f[0] + " → " + (m ? nf + " checks fail" : "the run stopped: " + String(r.stdout || r.stderr).split("\n").filter(Boolean).slice(-2).join(" | ")) + (planted ? "" : " (NOT PLANTED)"));
  });
  console.log("\n" + caught + " of " + FAULTS.length + " planted faults caught");
  process.exit(caught === FAULTS.length ? 0 : 1);
}

const W = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const KR = require(path.join(__dirname, "test_fixtures", "kitchen_room_out.js"));
const CGX = require(path.join(__dirname, "test_fixtures", "care_grid_out.js")).out;
const HPO = require(path.join(__dirname, "test_fixtures", "health_page_out.js")).out;   // HEALTHPAGE (2026-12-05): a newer slice, taken out on both sides too   // CAREGRID (2026-12-05): a newer slice, taken out on both sides of the stripped-tree check
const MEDSO = require(path.join(__dirname, "test_fixtures", "meds_out.js")).out;   // MEDS (💊 Medicines, 2026-12-05): a newer slice, taken out on both sides too
const WPO = require(path.join(__dirname, "test_fixtures", "wellpriv_out.js")).out;   // WELLPRIV (2026-12-05): a newer slice, taken out on both sides too
const PTO = require(path.join(__dirname, "test_fixtures", "person_todo_out.js")).out;   // 📝 PERSONTODO (2026-12-08): taken out of house.js
const HWAVE = require(path.join(__dirname, "test_fixtures", "health_wave_out.js"));   // the Health wave (slices 2, 2b, 4, 5, 7, 8; one bundle 2026-12-08): taken out on both sides
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 900) + ")" : "")); } };
const J = x => JSON.stringify(x), clone = x => x == null ? x : JSON.parse(J(x));

// ── the sources: under test (maybe with a fault), and the app before ──
// HHTABS (one Household row with ⋯ More, 2026-12-08) rebuilt the chip row after this; this test checks KITCHENROOM as built, so its
// worlds run on the tree minus HHTABS (test_house_tabs_more.js checks the new row and that 🗺 Rooms ▸ Kitchen is still the way in).
const HHT = require(path.join(__dirname, "test_fixtures", "house_tabs_out.js"));
const NFR = require(path.join(__dirname, "test_fixtures", "newfam_ramp_out.js"));   // REVIEWCAP (🧮 reviews a day, 2026-12-14): review_cap_out takes it out on the stripped-tree check   // NFRAMP (🌱 Start light, one bundle with HHTABS 2026-12-08): taken out too
const CLEAN_IDX = NFR.out(HHT.out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"))), CLEAN_HJS = NFR.outHouse(HHT.outHouse(fs.readFileSync(path.join(__dirname, "house.js"), "utf8")));
let IDX_SRC = process.env.KR_INDEX ? fs.readFileSync(process.env.KR_INDEX, "utf8") : CLEAN_IDX, HJS = process.env.KR_HOUSE ? fs.readFileSync(process.env.KR_HOUSE, "utf8") : CLEAN_HJS;
if (process.env.KR_FAULT) { const f = FAULTS[+process.env.KR_FAULT - 1]; const s = f[1] === "i" ? IDX_SRC : HJS;
  if (s.split(f[2]).length !== 2) { console.log("FAULT_NOT_PLANTED " + f[0]); process.exit(2); }
  if (f[1] === "i") IDX_SRC = s.replace(f[2], () => f[3]); else HJS = s.replace(f[2], () => f[3]);
  console.log("(planted fault F" + process.env.KR_FAULT + ": " + f[0] + ")"); }
const B_IDX_SRC = KR.out(CLEAN_IDX), B_HJS = KR.out(CLEAN_HJS);
const tmp = (n, s) => { const f = path.join(os.tmpdir(), "kr_" + n + "_" + process.pid + ".html"); fs.writeFileSync(f, s); process.on("exit", () => { try { fs.unlinkSync(f); } catch (e) {} }); return f; };
const NEW_IDX = tmp("new", IDX_SRC), OLD_IDX = tmp("old", B_IDX_SRC);

// ── the made-up family's kitchen ──
const KJ = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "cleaning", verdict: "", note: "", level: 1, minutes: 10 }, o);
function fam() {
  const T = W.jobs();
  Object.assign(T.p_a_pick, { label: "Pickup the living room", room: "living" });   // the rotation: kid_a's own row is the living room …
  Object.assign(T.p_b_pick, { label: "Pickup kitchen", room: "kitchen" });           // … kid_b's is the kitchen; the turn travels by the day
  Object.assign(T, {
    k_hp: KJ({ label: "Wipe the kitchen table after lunch", emoji: "🍽", who: "kid_c", slot: "afternoon", cad: "daily", area: "health", room: "kitchen", order: 3 }),
    k_stove: KJ({ label: "Wipe the stove", emoji: "🔥", who: "dad", slot: "", cad: "daily", room: "kitchen", src: { kind: "dadChore", id: "stove" }, order: 1 }),
    k_close: KJ({ label: "Kitchen close-down", emoji: "🌙", who: "mom", slot: "", cad: "daily", room: "kitchen", src: { kind: "momChore", id: "close" }, order: 2 }),
    k_coffee: KJ({ label: "Descale the coffee maker", emoji: "☕", who: "mom", slot: "", cad: "42d", lastDone: "2026-10-01", room: "kitchen", src: { kind: "momChore", id: "coffee" }, order: 3 }),
    k_sponge: KJ({ label: "Swap the sponge", emoji: "🧽", who: "kid_b", slot: "chores", cad: "7d", lastDone: "2026-11-05", room: "kitchen", pts: 5, order: 4 }),
    k_cab: KJ({ label: "Wipe the cabinets", emoji: "🚪", who: "mom", slot: "", cad: "90d", room: "kitchen", src: { kind: "momChore", id: "cab" }, order: 4 }),
    k_micro: KJ({ label: "Clean the microwave", emoji: "📦", who: "kid_b", slot: "chores", cad: "wk:0", room: "kitchen", pts: 10, order: 5 }),
    k_pantry: KJ({ label: "Sort the pantry", emoji: "🥫", who: "mom", slot: "", cad: "once", hold: true, room: "kitchen", src: { kind: "momChore", id: "pantry" }, order: 5 }),
    k_freezer: KJ({ label: "Defrost the freezer", emoji: "🧊", who: "kid_a", slot: "chores", cad: "asneeded", room: "kitchen", order: 7 }),
    k_stale: KJ({ label: "Wipe the kitchen chairs", emoji: "🪑", who: "kid_c", slot: "chores", cad: "daily", room: "sunroom", pts: 5, order: 4 }),
    k_ret: KJ({ label: "Old kitchen job", emoji: "🗑", who: "kid_a", slot: "chores", cad: "daily", room: "kitchen", status: "retired", verdict: "retire", order: 9 }),
    k_twin1: KJ({ label: "Scrub counters and sink", emoji: "🧼", who: "kid_a", slot: "chores", cad: "daily", room: "kitchen", pts: 5, order: 8 }),
    k_twin2: KJ({ label: "Sink and counters scrub", emoji: "🧼", who: "mom", slot: "", cad: "14d", room: "kitchen", src: { kind: "momChore", id: "twin" }, order: 6 }),
    x_coffee: KJ({ label: "Wipe the coffee table", emoji: "🛋", who: "kid_a", slot: "chores", cad: "wk:2", room: "living", pts: 5, order: 9 }),
    x_china: KJ({ label: "Dust the china shelf", emoji: "🍶", who: "mom", slot: "", cad: "28d", room: "living", src: { kind: "momChore", id: "china" }, order: 7 }),
    x_oven: KJ({ label: "Oven mitts to the wash", emoji: "🧤", who: "kid_b", slot: "chores", cad: "wk:4", room: "entry", ktNoPull: true, order: 6 })
  });
  return T;
}
const HH = mode => ({ jobs: fam(), people: clone(W.PEOPLE), meta: { takeover: 1, engine: { mode: mode, on: "2026-11-09" } } });
const CAP = "globalThis.__toast=[];mwToast=function(m){ __toast.push(m); };gwShowToast=function(m){ __toast.push(m); };confirm=function(){ return true; };globalThis.__pop='';document.body.insertAdjacentHTML=function(p,h){ globalThis.__pop=h; };"
  + "tab='moms-plan';momDayIn=true;mpSubView='house';rlHistReady=function(){ return true; };hhRender=function(){};globalThis.__ls=0;(function(s){ const f=HA_LS.setItem; HA_LS.setItem=function(){ __ls++; return f.apply(this,arguments); }; })();1";
async function mk(idx, hjs, mode, extra) {
  const w = await W.world({ index: idx, household: HH(mode || "preview") });
  const A = w.boot("A", "devA", { mom: true }), B = w.boot("B", "devB"), X = {};
  for (const d of [A, B]) { d.run(hjs); d.run(CAP); }
  for (const e of (extra || [])) { X[e[0]] = w.boot(e[0], "dev" + e[0], { mom: true }); X[e[0]].run(e[1]); X[e[0]].run(CAP); }
  await w.flush(); await w.at(2026, 11, 16, 9, 0); return { w, A, B, X };
}
const page = (d, setup) => { try { d.run((setup || "") + ";globalThis.__el={innerHTML:'',style:{},appendChild(){},querySelector(){ return null; },querySelectorAll(){ return []; }};renderHousehold(__el);1"); } catch (e) { return "threw " + e.message; } return d.run("__el.innerHTML"); };
const mpPage = (d, sub) => { try { d.run("mpSubView=" + J(sub) + ";globalThis.__el={innerHTML:'',style:{},appendChild(){},querySelector(){ return null; },querySelectorAll(){ return []; }};renderMomsPlan(__el);mpSubView='house';1"); } catch (e) { return "threw " + e.message; } return d.run("__el.innerHTML"); };
const writes = (w, m) => w.since(m).filter(e => !/^(get|once|on|off|read)/.test(String(e.op || ""))).map(e => e.op + " " + e.path + " " + J(e.keys || "") + (e.whole ? " WHOLE" : ""));
const dbNow = w => clone(w.db.tree.root) || {};
const firstDiff = (a, b, p) => { p = p || ""; if (J(a) === J(b)) return null; if (!a || !b || typeof a !== "object" || typeof b !== "object") return [p, a, b]; for (const k of new Set(Object.keys(a).concat(Object.keys(b)))) { const d = firstDiff(a[k], b[k], p + "/" + k); if (d) return d; } return [p, "?", "?"]; };
const onclicks = h => { const o = []; String(h).replace(/onclick="([^"]*)"/g, (m, a) => { o.push(a.replace(/&quot;/g, '"')); return m; }); return o; };
const CARDPFX = '<div style="background:#fff;border-radius:12px;box-shadow:0 2px 10px rgba(43,122,120,0.10);margin-bottom:10px;overflow:hidden">';
const CHIP = lbl => '<button onclick="hhGo(\'kitchen\')" style="padding:7px 12px;border-radius:20px;border:1.5px solid #cbd5e1;background:#fff;color:#334155;font-size:12px;font-weight:800;cursor:pointer;font-family:\'DM Sans\',sans-serif">🍳 Kitchen</button>';
const CHIPON = '<button onclick="hhGo(\'kitchen\')" style="padding:7px 12px;border-radius:20px;border:1.5px solid #2B7A78;background:#2B7A78;color:#fff;font-size:12px;font-weight:800;cursor:pointer;font-family:\'DM Sans\',sans-serif">🍳 Kitchen</button>';
const noChip = h => h.split(CHIP()).join("").split(CHIPON).join("");
const OLDKIT = "hhView='kitchen';ktPullOpen=true;ktPullDisOpen=true;ktOpen={};hhGive='';hcId='';";
const NEWKIT = "hhView='kitchen';krOpen={today:true,kinds:true};ktPullOpen=true;ktPullDisOpen=true;ktOpen={};hhGive='';hcId='';";
const SHUT = "krOpen={};ktPullOpen=false;ktPullDisOpen=false;";
const tabBody = h => { const i = h.indexOf('<div style="padding:10px 12px 24px">'); return i < 0 ? "" : h.slice(i); };
// the fold row on the Kitchen room page (drawn by krRoomHTML right after 🔍 Checks · ⚙ Rules)
const foldRow = h => { const i = h.indexOf('<div style="display:flex;gap:6px;flex-wrap:wrap;margin:-2px 2px 8px"><button onclick="krFold(\'today\')"'); if (i < 0) return ""; const j = h.indexOf("</div>", i); return h.slice(i, j + 6); };
const cardsOf = h => String(h).split(CARDPFX).slice(1).map(c => { let d = 1, k = 0; const re = /<div\b|<\/div>/g; let m; while ((m = re.exec(c))) { d += m[0] === "</div>" ? -1 : 1; if (d === 0) { k = m.index; break; } } return CARDPFX + c.slice(0, k) + "</div>"; });

(async () => {
console.log("── E0 · the app before: this tree with KITCHENROOM taken out ──");
{ let mb = ""; try { mb = cp.execSync("git merge-base HEAD origin/main", { cwd: __dirname, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch (e) {}
  const show = f => { try { return cp.execSync("git show " + mb + ":" + f, { cwd: __dirname, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }); } catch (e) { return null; } };
  const BI = mb ? show("index.html") : null, BH = mb ? show("house.js") : null;
  if (BI && BH) ok("stripped index.html and house.js == the tree the branch grew from (" + mb.slice(0, 8) + "), byte for byte", HWAVE.out(MEDSO(WPO(HPO(CGX(require(path.join(__dirname, "test_fixtures", "shower_late_out.js")).out(require(path.join(__dirname, "test_fixtures", "review_cap_out.js")).out(B_IDX_SRC))))))) === HWAVE.out(MEDSO(WPO(HPO(CGX(KR.out(BI)))))) && HWAVE.outHouse(CGX(PTO(B_HJS))) === HWAVE.outHouse(CGX(KR.out(BH))), [CGX(B_IDX_SRC).length, CGX(KR.out(BI)).length, CGX(B_HJS).length, CGX(KR.out(BH)).length]);
  else console.log("  (merge base not readable here, compare skipped)");
  ok("stripped: no KITCHENROOM left; the old chip's page (hhKitchenHTML) is back in index.html", !/KITCHENROOM|krRoomHTML|krLand/.test(B_IDX_SRC + B_HJS) && /function hhKitchenHTML\(\)\{/.test(B_IDX_SRC)); }

const N = await mk(NEW_IDX, HJS, "preview", [["C", B_HJS]]), O = await mk(OLD_IDX, B_HJS, "preview", [["C", HJS]]);
const db0 = dbNow(N.w);
ok("(setup) the two worlds start with the same database", J(db0) === J(dbNow(O.w)), firstDiff(db0, dbNow(O.w)));

console.log("\n── A · every way into the old chip lands on 🗺 Rooms ▸ Kitchen ──");
let m0 = N.w.mark(), ls0 = N.A.run("__ls");
N.A.run("hhRmSel='';hhView='review';1"); N.A.fn("hhGo")("kitchen"); const landed = page(N.A, SHUT);
ok("hhGo('kitchen') → 🗺 Rooms with the Kitchen room picked", N.A.run("hhView") === "rooms" && N.A.run("hhRmSel") === "kitchen", [N.A.run("hhView"), N.A.run("hhRmSel")]);
ok("…and the page drawn is the Kitchen room's own: its title, 🔴 Now, the fold row", /<span style="font-size:16px;font-weight:800">🍳 Kitchen \+ dining<\/span>/.test(landed) && /🔴 Now/.test(landed) && !!foldRow(landed), landed.slice(0, 300));
const oldLand = page(O.A, "hhView='kitchen';" + SHUT);
ok("the app before had the chip (its tap went to the chip's page)", oldLand.indexOf(CHIPON) > 0 && /🔴 Today/.test(oldLand));
N.A.run("hhRmSel='living';hhRmEditing=true;hhEditId='c_a_vac';1"); const fromRoom = page(N.A, "hhView='kitchen';" + SHUT);
ok("hhView set to kitchen from another room with 🚪 Edit rooms open → the Kitchen room, Edit rooms shut, nothing in ✎ Edit", N.A.run("hhView") === "rooms" && N.A.run("hhRmSel") === "kitchen" && N.A.run("hhRmEditing") === false && N.A.run("hhEditId") === "" && !!foldRow(fromRoom));
const views = ["rooms", "person", "review", "habits", "week", "area", "room", "levels", "rot", "laundry", "once", "proj", "today", "kitchen"];
const chipless = views.every(v => { const h = page(N.A, "hhView=" + J(v) + ";hhRmSel='';" + SHUT); return h.indexOf("hhGo('kitchen')") < 0 && !/^threw/.test(h); });
ok("no Household page draws a 🍳 Kitchen chip any more (every view, Mom)", chipless);
ok("…and not for a plain viewer either", views.every(v => { const h = page(N.B, "hhView=" + J(v) + ";hhRmSel='';" + SHUT); return h.indexOf("hhGo('kitchen')") < 0 && !/^threw/.test(h); }));
// no kitchen in the family's own room list
N.A.run("globalThis.__rooms=householdData.rooms;householdData.rooms={living:{name:'Living room',floor:'down',order:0},entry:{name:'Entry',floor:'down',order:1}};1");
const noK = page(N.A, "hhRmSel='living';hhView='kitchen';" + SHUT);
ok("a family with no Kitchen room: the old way in lands on 🏠 Whole house, the page draws, no fold row", N.A.run("hhView") === "rooms" && N.A.run("hhRmSel") === "" && /🏠 Whole house/.test(noK) && !foldRow(noK) && !/^threw/.test(noK), [N.A.run("hhRmSel"), noK.slice(0, 120)]);
N.A.run("householdData.rooms=__rooms;1");
// a newer index.html with an older house.js (device C of the new world runs the app before's house.js)
const cPg = page(N.X.C, "hhView='kitchen';");
ok("newer index.html + older house.js: the old way in still lands on 🗺 Rooms (not 📋 Review), the page draws", N.X.C.run("hhView") === "rooms" && !/^threw/.test(cPg) && cPg.indexOf("hhGo('kitchen')") < 0 && /🗺 Rooms/.test(cPg), [N.X.C.run("hhView"), cPg.slice(0, 120)]);
// an older index.html with a newer house.js (device C of the old world)
const oc = page(O.X.C, OLDKIT), oa = page(O.A, OLDKIT);
ok("older index.html + newer house.js: its 🍳 Kitchen chip page still draws, byte for byte the app before's", oc === oa && oc.indexOf(CHIPON) > 0, [oc.length, oa.length]);
const ocR = page(O.X.C, "hhView='rooms';hhRmSel='kitchen';krOpen={today:true,kinds:true};ktPullOpen=true;"), oaR = page(O.A, "hhView='rooms';hhRmSel='kitchen';ktPullOpen=true;");
ok("…and its Rooms ▸ Kitchen gets the folds over the app before's room page (nothing else changes)", !/^threw/.test(ocR) && !!foldRow(ocR) && /Tick off today/.test(ocR), ocR.slice(0, 200));
ok("drawing and landing wrote nothing (database, device storage)", writes(N.w, m0).length === 0 && N.A.run("__ls") === ls0, writes(N.w, m0));
// Mom's Day's own top-row 🍳 Kitchen (meals): untouched
ok("Mom's Day ▸ 🍳 Kitchen (Menu · Shopping List · Prep): every page byte for byte the app before's", ["meals", "grocery", "prep"].every(s => { const a = mpPage(N.A, s), b = mpPage(O.A, s); return a === b && a.length > 200 && !/^threw/.test(a); }), ["meals", "grocery", "prep"].map(s => [mpPage(N.A, s).length, mpPage(O.A, s).length]));

console.log("\n── B · every kitchen row the chip showed still shows ──");
const NK = page(N.A, NEWKIT), OK0 = page(O.A, OLDKIT), NC = cardsOf(tabBody(NK)), OC = cardsOf(tabBody(OK0));
const oldToday = OC.find(c => /🔴 Today <span/.test(c)), oldSecs = OC.filter(c => /ktSecToggle\(/.test(c)), oldPull = OC.find(c => /➕ Pull in from other rooms/.test(c));
ok("(setup) the chip's page had 🔴 Today, every section, ⚠️ same job twice and ➕ Pull in", !!oldToday && oldSecs.length >= 6 && !!oldPull && OC.some(c => /⚠️ Might be the same job twice/.test(c)), OC.map(c => c.slice(CARDPFX.length, CARDPFX.length + 60)));
const todayHead = /^(<div style="background:#fff;border-radius:12px;box-shadow:0 2px 10px rgba\(43,122,120,0.10\);margin-bottom:10px;overflow:hidden">)<div style="padding:9px 12px;font-size:13px;font-weight:800">🔴 Today <span[^>]*>[^<]*<\/span><\/div>/;
ok("☑️ Tick off today = the chip's 🔴 Today card, row for row, byte for byte (only its title line moved onto the fold button)", NC.indexOf(oldToday.replace(todayHead, "$1")) >= 0, oldToday.replace(todayHead, "$1").slice(0, 300));
ok("🍳 By kind = every one of the chip's section cards, byte for byte, in its order", (() => { let at = -1; return oldSecs.every(c => { const i = NC.indexOf(c); const r = i > at; at = i; return r; }); })(), oldSecs.map(c => NC.indexOf(c)));
const pullHead = /^(<div style="background:#fff;border-radius:12px;box-shadow:0 2px 10px rgba\(43,122,120,0.10\);margin-bottom:10px;overflow:hidden">)<div onclick="ktPullOpen=!ktPullOpen;hhRender\(\)"[^>]*><span[^>]*>➕ Pull in from other rooms <span[^>]*>[^<]*<\/span><\/span><span[^>]*>[^<]*<\/span><\/div>/;
ok("➕ Pull in = the chip's list, → Kitchen, ✕ Dismiss, Dismiss the rest and the Dismissed fold, byte for byte", NC.indexOf(oldPull.replace(pullHead, "$1")) >= 0 && /x_coffee/.test(oldPull) && /x_china/.test(oldPull) && /ktPullUndismiss\('x_oven'\)/.test(oldPull));
const ids = J(N.A.run("ktRows()")), tIds = N.A.run("JSON.stringify(ktTodayRows().map(r=>r.id))");
ok("the rows: the same ktRows() and Today rows as the app before", ids === J(O.A.run("ktRows()")) && tIds === O.A.run("JSON.stringify(ktTodayRows().map(r=>r.id))"), [ids, tIds]);
ok("every one of them is on Rooms ▸ Kitchen (By kind: each row's 🚫 Retire; Today: each row's tick)", JSON.parse(ids).every(id => NK.indexOf("ktRetire('" + id + "')") >= 0) && N.A.run("ktTodayRows().every(r=>__el.innerHTML.indexOf(r.on)>=0)"), JSON.parse(ids).filter(id => NK.indexOf("ktRetire('" + id + "')") < 0));
{ const hlv = N.A.run('typeof hlvGone==="function"&&hlvGone(hhJobs().k_hp)') === true;   // ❤️ HEALTHLEAVES (Health slice 4, 2026-12-07): a health row is not drawn on a room's 🔴 Now; ❤️ Health shows it
  ok("…the health-filed kitchen row is there (By kind and Today) and on 🔴 Now" + (hlv ? " (🔴 Now: no, it is a health row, on ❤️ Health now)" : ""), /Wipe the kitchen table after lunch/.test(NK) && N.A.run("ktTodayRows().some(r=>r.id==='k_hp')") && N.A.run("rnRows('kitchen').rows.some(r=>r.id==='k_hp')") === !hlv); }
ok("…the Dad row and the Mom rows are there with their own list ticks", N.A.run("ktTodayRows().some(r=>r.id==='k_stove'&&/^dcToggle/.test(r.on))") && N.A.run("ktTodayRows().some(r=>r.id==='k_close'&&/^mcToggle/.test(r.on))") && /dcToggle\('stove'\)/.test(NK));
ok("…the row whose saved room is gone (the room grid files it under ❔ No room) is still in By kind and Today", N.A.run("hhRoomChores().__none.indexOf('k_stale')>=0&&hhRoomChores().kitchen.indexOf('k_stale')<0") && NK.indexOf("ktRetire('k_stale')") >= 0 && N.A.run("ktTodayRows().some(r=>r.id==='k_stale')"));
ok("…a retired kitchen row shows on neither", NK.indexOf("ktRetire('k_ret')") < 0 && OK0.indexOf("ktRetire('k_ret')") < 0);
// the rotation: on the day kid_a holds the kitchen turn, kid_a's own living-room row shows (as "Pickup kitchen") and kid_b's does not
const rotDay = async (S) => { const out = {}; for (const d of [16, 17]) { await S.w.at(2026, 11, d, 9, 0); out[d] = S.A.run("JSON.stringify(ktTodayRows().filter(r=>/^p_/.test(r.id)).map(r=>[r.id,r.label]))"); out[d + "p"] = page(S.A, NEWKIT.replace("hhView='kitchen'", "hhView='rooms';hhRmSel='kitchen'")); } await S.w.at(2026, 11, 16, 9, 0); return out; };
const nr = await rotDay(N), orr = await rotDay(O);
const heldA = [16, 17].find(d => /p_a_pick/.test(nr[d]));
ok("the rotation: on the day kid_a holds the kitchen pickup, Today shows kid_a's own (living-room) row as \"Pickup kitchen\", as the chip did", !!heldA && /\["p_a_pick","Pickup kitchen"\]/.test(nr[heldA]) && nr[16] === orr[16] && nr[17] === orr[17] && nr[heldA + "p"].indexOf("p_a_pick") >= 0, [nr[16], nr[17], orr[16], orr[17]]);

console.log("\n── C · every control the chip had: drawn here with the same onclick, and the same writes ──");
const oldCtl = [...new Set(onclicks(tabBody(OK0)).filter(o => !/^ktPullOpen=!ktPullOpen/.test(o)))];   // the pull card's own title fold → the ➕ Pull in fold button
const newCtl = new Set(onclicks(tabBody(NK)));
ok("every onclick on the chip's page (" + oldCtl.length + ") is drawn on Rooms ▸ Kitchen, the same string", oldCtl.every(o => newCtl.has(o)), oldCtl.filter(o => !newCtl.has(o)));
ok("…the ➕ Pull in fold is the chip's own (ktPullOpen) and the ⚠️ pairs are in 🔍 Checks (ktOverlaps)", newCtl.has("ktPullOpen=!ktPullOpen;hhRender()") && N.A.run("hcChecks('kitchen',hhRoomChores().kitchen).filter(c=>c.k==='twice').length") === 2);
const tap = async (label, expr, opts) => { opts = opts || {}; const mN = N.w.mark(), mO = O.w.mark();
  for (const S of [N, O]) { S.A.run("__toast=[];1"); try { S.A.run(expr + ";1"); } catch (e) { S.err = e.message; } }
  await N.w.flush(); await O.w.flush();
  const wN = writes(N.w, mN), wO = writes(O.w, mO), dN = dbNow(N.w), dO = dbNow(O.w);
  ok(label + " → " + (wN.length ? wN.length + " write" + (wN.length === 1 ? "" : "s") + ": " + wN.slice(0, 3).join(" · ") : "no write") + ", as before", J(wN) === J(wO) && J(dN) === J(dO) && N.A.run("JSON.stringify(__toast)") === O.A.run("JSON.stringify(__toast)") && (opts.none ? wN.length === 0 : (opts.some ? wN.length > 0 : true)), { wN, wO, d: firstDiff(dN, dO) }); };
const drawn = (o) => newCtl.has(o) && oldCtl.indexOf(o) >= 0;
const T0 = JSON.parse(N.A.run("JSON.stringify(ktTodayRows().map(r=>({id:r.id,on:r.on,who:r.who})))"));
for (const r of T0) if (drawn(r.on)) await tap("tick " + r.id + " (" + r.who + ") " + r.on, r.on, { some: true }); else ok("tick " + r.id + " drawn on both", false, r);
const kidRow = T0.find(r => /^mdKidTick/.test(r.on));
ok("(setup) a kid row, a Mom row and a Dad row were ticked", !!kidRow && T0.some(r => /^mcToggle/.test(r.on)) && T0.some(r => /^dcToggle/.test(r.on)));
await tap("tick " + kidRow.id + " again (untick)", kidRow.on, { some: true });
ok("👤 on a Today row is drawn on both", drawn("hhGiveToggle('k_sponge')") || drawn("hhGiveToggle('" + kidRow.id + "')"));
await tap("👤 opens Give to… (memory only)", "hhGiveToggle('k_twin1')", { none: true });
const giveN = page(N.A, NEWKIT.replace("hhGive='';", "")), giveO = page(O.A, OLDKIT.replace("hhGive='';", ""));
ok("…the picker drawn under the row on both, the same buttons", onclicks(giveN).indexOf("hhGiveTo('k_twin1','kid_c')") >= 0 && onclicks(giveO).indexOf("hhGiveTo('k_twin1','kid_c')") >= 0);
await tap("→ Give to Kid C", "hhGiveTo('k_twin1','kid_c')", { some: true });
for (const [lbl, x, o] of [["🧽 → Cleaning day", "ktCleanToggle('k_cab')", { some: true }], ["🧽 Off cleaning day", "ktCleanToggle('k_cab')", { some: true }],
  ["🚫 Retire (asks first)", "ktRetire('k_freezer')", { some: true }], ["✎ Edit opens the chore card (memory only)", "hcOpen('k_sponge')", { none: true }],
  ["a section folds (memory only)", "ktSecToggle('reset')", { none: true }], ["→ Kitchen (pull in)", "hhSet('x_coffee','room','kitchen')", { some: true }],
  ["✕ Dismiss", "ktPullDismiss('x_china')", { some: true }], ["Dismissed ▸ (memory only)", "ktPullDisOpen=!ktPullDisOpen;hhRender()", { none: true }], ["↩ Suggest again", "ktPullUndismiss('x_oven')", { some: true }],
  ["✕ Dismiss the rest", "ktPullDismissRest()", { some: true }], ["the kitchen-question day: Thu", "ktAskDowSet(3)", { some: true }]]) {
  ok(lbl + ": drawn on Rooms ▸ Kitchen and on the chip's page", drawn(x) || (x === "ktSecToggle('reset')" && newCtl.has(x)) || (/^hhSet\('x_coffee'|^ktPullDismiss\('x_china'|^ktPullDisOpen|^ktPullUndismiss|^ktPullDismissRest|^ktAskDowSet/.test(x) && newCtl.has(x)), x);
  await tap(lbl, x, o); }
N.A.run("hcId='';1"); O.A.run("hcId='';1");
ok("✓ Done… on a row is drawn on both", drawn("event.stopPropagation();doneOnOpen('job','k_coffee')"));
await tap("✓ Done… ▸ Yesterday ▸ Save", "doneOnOpen('job','k_coffee');doneOnPick('2026-11-15');doneOnGo();doneOnClose()", { some: true });
// the fold row's own taps: memory only
m0 = N.w.mark(); ls0 = N.A.run("__ls");
for (const f of ["krFold('today')", "krFold('kinds')", "ktPullOpen=!ktPullOpen;hhRender()", "krFold('today')", "krFold('kinds')"]) { ok("fold button drawn: " + f, onclicks(page(N.A, "hhView='rooms';hhRmSel='kitchen';")).indexOf(f) >= 0); N.A.run(f + ";1"); }
await N.w.flush();
ok("the fold buttons write nothing (database, device storage)", writes(N.w, m0).length === 0 && N.A.run("__ls") === ls0, writes(N.w, m0));
ok("every person's lists after all the taps: the app before's", J(W.lists(N.A)) === J(W.lists(O.A)));
// not Mom: the same controls the chip gave a plain viewer
const nb = page(N.B, NEWKIT), ob = page(O.B, OLDKIT), nbC = new Set(onclicks(tabBody(nb))), obC = [...new Set(onclicks(tabBody(ob)))];
ok("not Mom: every control the chip's page gave a plain viewer is on Rooms ▸ Kitchen (ticks on grown-ups' rows, section folds)", obC.length > 0 && obC.every(o => nbC.has(o)), obC.filter(o => !nbC.has(o)));
ok("…a kid's row has no tick for a plain viewer, as before; no ✎, 🚫, 👤 or Pull in", !/mdKidTick/.test(tabBody(nb)) && !/ktRetire\(|hhGiveToggle\(|ktPullOpen=!ktPullOpen/.test(tabBody(nb)));

console.log("\n── D · everything else is the app before's ──");
for (const mode of ["preview", "off", "on"]) {
  const n = mode === "preview" ? N : await mk(NEW_IDX, HJS, mode), o = mode === "preview" ? O : await mk(OLD_IDX, B_HJS, mode);
  const mk0 = n.w.mark(); const bad = [];
  for (const d of [["A", "Mom"], ["B", "not Mom"]]) {
    for (const v of views.filter(x => x !== "kitchen" && x !== "rooms")) { const a = page(n[d[0]], "hhView=" + J(v) + ";hhRmSel='';" + SHUT), b = noChip(page(o[d[0]], "hhView=" + J(v) + ";hhRmSel='';ktPullOpen=false;")); if (a !== b || /^threw/.test(a)) bad.push(d[1] + " " + v); }
    const rooms = JSON.parse(n.A.run("JSON.stringify(hhRoomList().map(r=>r[0]).concat(['','__none']))"));
    for (const r of rooms) { const a = page(n[d[0]], "hhView='rooms';hhRmSel=" + J(r) + ";hhRmEditing=false;" + SHUT), b = noChip(page(o[d[0]], "hhView='rooms';hhRmSel=" + J(r) + ";hhRmEditing=false;ktPullOpen=false;"));
      if (r === "kitchen") { if (!foldRow(a) || a.replace(foldRow(a), "") !== b) bad.push(d[1] + " the Kitchen room under its fold row"); }
      else if (a !== b || /^threw/.test(a)) bad.push(d[1] + " room " + (r || "Whole house")); }
  }
  ok("plan " + mode + ": every other Household tab, every other room page, 🏠 Whole house and ❔ No room (Mom and not Mom): byte for byte, less the chip; the Kitchen room = the app before's with the fold row added", bad.length === 0, bad);
  ok("plan " + mode + ": the Household chip row = the app before's less its 🍳 Kitchen chip", (() => { const a = page(n.A, "hhView='review';"), b = page(o.A, "hhView='review';"); const ra = a.slice(a.indexOf('<div style="display:flex;gap:6px;flex-wrap:wrap;padding:10px 12px 0">')), rb = b.slice(b.indexOf('<div style="display:flex;gap:6px;flex-wrap:wrap;padding:10px 12px 0">')); return rb.indexOf(CHIP()) > 0 && ra.slice(0, ra.indexOf("</div>")) === rb.slice(0, rb.indexOf("</div>")).replace(CHIP(), ""); })());
  ok("plan " + mode + ": every person's lists, Mom's and Dad's included: the app before's", J(W.lists(n.A)) === J(W.lists(o.A)));
  ok("plan " + mode + ": drawing every page wrote nothing", writes(n.w, mk0).length === 0, writes(n.w, mk0));
  if (mode === "preview") ok("the whole database after every tap: the app before's", J(dbNow(N.w)) === J(dbNow(O.w)), firstDiff(dbNow(N.w), dbNow(O.w)));
}

console.log("\n── E · the source ──");
ok("house.js: one KITCHENROOM block with her words and date; one marked line on the room page", HJS.split("// KITCHENROOM_START").length === 2 && HJS.split("// KITCHENROOM_END").length === 2 && /2026-12-05/.test(HJS.slice(HJS.indexOf("// KITCHENROOM_START"), HJS.indexOf("// KITCHENROOM_START") + 600)) && /definitely a duplication/.test(HJS) && HJS.split("/*KITCHENROOM*/if(!none&&typeof krRoomHTML===\"function\")").length === 2);
ok("index.html: hhKitchenHTML is gone (so its chip is not drawn); one marker line; one marked redirect, typeof-guarded", !/function hhKitchenHTML\(/.test(IDX_SRC) && IDX_SRC.split("// KITCHENROOM: hhKitchenHTML").length === 2 && IDX_SRC.split('/*KITCHENROOM*/if(typeof hhView!=="undefined"&&hhView==="kitchen"){ if(typeof krLand==="function") krLand(); else hhView="rooms"; }/*KITCHENROOM_*/').length === 2);
ok("the chip's own functions stay in index.html (the chore card, 🔍 Checks, ✓ Done… and Dad's card use them)", ["ktRows", "ktTodayRows", "ktRowHTML", "ktActsHTML", "ktCleanToggle", "ktRetire", "ktPullDismiss", "ktOverlaps", "ktAskSettingHTML", "ktSecToggle"].every(f => new RegExp("function " + f + "\\(").test(IDX_SRC)));
const words = ["☑️ Tick off today · ", "🍳 By kind · ", "➕ Pull in · "];
ok("the new words on screen: short, plain, no em dash", words.every(w => HJS.indexOf("'" + w) >= 0 && !/—/.test(w)));
ok("no 🔀 in index.html", IDX_SRC.indexOf("🔀") < 0);

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
})().catch(e => { console.log("  FAIL- threw " + (e && e.stack || e)); console.log("\n" + pass + " passed, " + (fail + 1) + " failed"); process.exit(1); });
