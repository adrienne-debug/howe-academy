/*
 * ⭐ STARUSE — stars or just check marks, a spin or not, and whether school waits for the Morning list (the set-up, part 5, 2026-12-28).
 *   1. nothing saved = the app as before   2. just check marks: nothing pays, nothing shows   3. no spins, stars stay
 *   4. school doesn't wait   5. only Mom, one leaf at a time   6. the fixture takes it all back out
 *   run: node test_star_use.js      (pretend children only)
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 400) : "")); } };
const fn = n => { const i = SRC.indexOf("function " + n + "("); if (i < 0) throw new Error("no " + n); let d = 0; for (let k = SRC.indexOf("{", i); k < SRC.length; k++) { if (SRC[k] === "{") d++; else if (SRC[k] === "}" && !--d) return SRC.slice(i, k + 1); } };
const block = SRC.slice(SRC.indexOf("// STARUSE_START"), SRC.indexOf("// STARUSE_END"));
const w = { writes: [], removed: [], console, Object, Array, JSON, Date, Math, parseInt, isNaN, mom: true, dry: false, bank: {}, day: "monday", _todayDay: "monday", routineCfg2: { chores: { ada: [{ label: "Dishes", pts: 10 }, { label: "Bed" }] } }, RT_DEFAULT: {}, routineBonus: { chores: { ada: 20 } },
  routineRules: { loseTechHour: 10 }, hhLive: { routines: {}, morningRoutine: {} }, done: false, mlOff: () => false };
w.db = { ref: p => ({ set: v => w.writes.push([p, v]) }) };
vm.createContext(w);
vm.runInContext("function momHere(){ return mom; } function _dryRun(){ return dry; } function renderAll(){} function nowTs(){ return 1; } function activeWk(){ return 2; } function obSet(){} function obPut(){} function obWrite(){} function rtApplyRot(s,k,x){ return x; } function hdOn(){ return false; } function morningComplete(){ return done; } function amBlocks(){ return false; }\n" +
  [block, fn("bankDirect").replace(/ob[A-Z]\w*\(/g, "void("), fn("rtStepsFor"), fn("rtBonusFor"), fn("nlHas"), fn("nlMorn"), fn("mlReady")].join("\n"), w);
const E = s => vm.runInContext(s, w), J = s => JSON.parse(JSON.stringify(E(s)));

console.log("1. nothing saved");
ok("stars, spins, and school waits", E("starUse()&&spinUse()&&schoolWaits()") === true);
ok("a list keeps its stars, and the very same rows", E("rtStepsFor('chores','ada',false)===routineCfg2.chores.ada") && E("rtBonusFor('chores','ada')") === 20);
ok("a chore pays", typeof E("bankDirect('ada',10,'Dishes')") === "string" && Object.keys(E("bank").ada.adjustments).length === 1);
w.routineCfg2.morning = { ada: [{ label: "Teeth" }] };
ok("an open Morning list holds school and Mom's order", E("nlMorn('ada','monday')") === false && E("mlReady('ada')") === false);

console.log("2. just check marks");
E("writes.length=0; starUseSet('use','marks')");
ok("one leaf", JSON.stringify(E("writes")) === '[["settings/stars/use","marks"]]', E("writes"));
ok("no stars on a list; her own saved list is untouched", J("rtStepsFor('chores','ada',false)").every(s => !s.pts) && E("routineCfg2.chores.ada[0].pts") === 10 && E("rtStepsFor('chores','ada',true)[0].pts") === 10);
ok("nothing pays, and what was banked stays", E("bankDirect('ada',10,'Dishes')") === null && Object.keys(E("bank").ada.adjustments).length === 1 && E("rtBonusFor('chores','ada')") === 0);
ok("stars can still be taken back for a fix-up", typeof E("bankDirect('ada',-5,'Fix')") === "string");
ok("no spins either", E("spinUse()") === false);
ok("the page says what happens to old stars, and no spin question", /kept/.test(E("starUseHTML()")) && !/prize machine/.test(E("starUseHTML()")));
E("writes.length=0; starUseSet('use','stars')"); ok("back to stars: the leaf goes away", JSON.stringify(E("writes")) === '[["settings/stars/use",null]]' && E("starUse()"));

console.log("3. no spins");
E("writes.length=0; starUseSet('spin',false)"); ok("stars stay, the spin goes", E("starUse()") && !E("spinUse()") && JSON.stringify(E("writes")) === '[["settings/stars/spin",false]]');
ok("a finished card earns no spin then", /if\(typeof spinUse==="function"&&!spinUse\(\)\) canSpin=false;[^\n]*\n  slotKid=t\.who;\n  slotSpinDay=taskDay;\n  if\(canSpin\)\{/.test(SRC));
E("starUseSet('spin',true)"); ok("and back", E("spinUse()"));

console.log("4. school doesn't wait");
E("writes.length=0; schoolWaitsSet(false)"); ok("one leaf, her other rules kept", JSON.stringify(E("writes")) === '[["config/routineRules/schoolWaits",false]]' && E("routineRules.loseTechHour") === 10);
ok("school opens with the list still open, and Mom's order can start", E("nlMorn('ada','monday')") === true && E("mlReady('ada')") === true);
ok("the list itself is still open", E("morningComplete('ada','monday')") === false);
E("schoolWaitsSet(true)"); ok("and back", E("nlMorn('ada','monday')") === false);

console.log("5. only Mom");
E("mom=false; writes.length=0; starUseSet('use','marks'); schoolWaitsSet(false); mom=true"); ok("a child's tap changes nothing", E("writes.length") === 0 && E("starUse()&&schoolWaits()"));
E("dry=true; starUseSet('use','marks'); dry=false"); ok("a dry run writes nothing", E("writes.length") === 0); E("starCfg={}");

console.log("6. the fixture");
const FX = require("./test_fixtures/star_use_out.js"), bare = FX.out(SRC);
ok("no trace left", !/STARUSE|starUse|spinUse|schoolWaits/.test(bare)); ok("a tree without it comes back as it is", FX.out(bare) === bare);

console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
