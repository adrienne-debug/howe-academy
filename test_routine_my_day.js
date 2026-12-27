/*
 * 🏡 HRTDAY — a routine is one line on Mom's My day list (Mom, 2026-12-26: "will the routine show up in my daily checklist" → "Yes, build it").
 * The whole app, on the made-up family (house_world.js):
 *   1. every routine comes by itself as one line under Ongoing, counted there, its steps folded; the open line shows that day's steps
 *   2. one tick a day, one leaf; tomorrow it is open again; a second device of hers follows
 *   3. a night-before routine opens tomorrow's steps
 *   4. off her list and back on, two leaves at most, the routine itself untouched; ✎ Change keeps it off
 *   5. never on Dad's page, a kid's device, or while "Kids use this device" is on; a family with no routine never fetches health.js for it
 * run: node test_routine_my_day.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const rd = f => fs.readFileSync(path.join(__dirname, f), "utf8"), HJS = rd("health.js"), HOUSE = rd("house.js"), IDX = rd("index.html"), J = x => JSON.stringify(x);
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + J(x).slice(0, 700) + ")" : "")); } };
const writesOf = (w, m) => w.since(m).filter(x => ["get", "once", "on"].indexOf(x.op) < 0);
(async function () {
  const BLK = HJS.slice(HJS.indexOf("// HRTDAY_START"), HJS.indexOf("// HRTDAY_END")), DOOR = IDX.slice(IDX.indexOf("// HRTDAYDOOR_START"), IDX.indexOf("// HRTDAYDOOR_END"));
  ok("both blocks are marked, no 🔀, nothing kept in this device's storage", BLK.length > 500 && DOOR.length > 300 && (BLK + DOOR).indexOf("\u{1F500}") < 0 && !/HA_LS|localStorage/.test((BLK + DOOR).replace(/\/\/[^\n]*/g, "")));
  const w = await HW.world({ household: HW.household("on"), index: path.join(__dirname, "index.html") }), A = w.boot("A", "devA", { mom: true }), B = w.boot("B", "devB", { kid: "kid_b" });
  await w.flush(60000); await w.at(2026, 11, 18, 8, 0);   // a Wednesday
  const RULE = /^function wpHerOk\(\)\{[^\n]*$/m.exec(IDX)[0]; [A, B].forEach(D => { D.run("var _wpOpen=false; " + RULE); D.run("function haLazyLoad(n){ (globalThis.LOADS=globalThis.LOADS||[]).push(n); return new Promise(function(){}); }"); });
  const R = e => A.run(e), draw = (D, v) => { const c = D.ctx.document.getElementById("content"); c.innerHTML = ""; D.run('tab="moms-plan"; momDayIn=true; schedShowAdmin=false; momSchedView=false; mpSubView="' + (v || "plan") + '"; renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); };
  const lines = h => (h.match(/class="hrd-row"/g) || []).length, did = async e => { const m = w.mark(); R(e); await w.flush(0); return writesOf(w, m); };

  console.log("1. no routine: nothing more is fetched"); R("haMomOn()"); draw(A); await w.flush(2000);
  ok("no line, and health.js is not asked for", lines(draw(A)) === 0 && !/health/.test(J(R("globalThis.LOADS||[]"))), R("globalThis.LOADS||[]"));
  [A, B].forEach(D => { vm.runInContext(HOUSE, D.ctx, { filename: "house.js" }); vm.runInContext(HJS, D.ctx, { filename: "health.js" }); });
  R('calendarData=Object.assign({},calendarData,{events:{z:{title:"Zoo",date:"2026-11-19",time:"9:00 AM",who:"family"}}})'); draw(A); await w.flush(2000);
  R('hrtNew(); hrtFill(hrtF.paste="Name: Test routine\\nEvery day:\\nAlways one\\nHome:\\nHome one\\nLeaving the house:\\nOut one\\nSpecial day: Star One, Thursday\\nFirst:\\nStar first"); hrtSave()');
  await w.flush(1100); R('hrtNew(); hrtFill(hrtF.paste="Name: Night one\\nWhen: the night before\\nHome:\\nPack home\\nLeaving the house:\\nPack out"); hrtSave()'); await w.flush(1000);
  let h = draw(A); const ids = JSON.parse(R("JSON.stringify(hrtIds())"));
  ok("both routines are there by themselves, one line each, steps folded", ids.length === 2 && lines(h) === 2 && /Test routine/.test(h) && /Night one/.test(h) && !/Always one|Pack out/.test(h), lines(h));
  R("hrdTap('" + ids[0] + "')"); h = draw(A); ok("open: today's steps, the home ones; no other routine's", /Always one/.test(h) && /Home one/.test(h) && !/Out one|Star first|Pack/.test(h));

  console.log("2. one tick a day"); let ws = await did("hrdTick('" + ids[0] + "')");
  ok("one leaf, for today", ws.length === 1 && J(ws).indexOf("wellness/routineDone/2026-11-18/" + ids[0]) > 0, ws); ok("the line reads done", /aria-checked="true" aria-label="Test routine"/.test(draw(A)) && /aria-checked="false" aria-label="Night one"/.test(draw(A)));
  ws = await did("hrdTick('" + ids[0] + "')"); ok("a second tap takes it back, one leaf", ws.length === 1 && R("hrdDone['" + ids[0] + "']===undefined") === true, ws);
  await did("hrdTick('" + ids[0] + "')");
  console.log("3. the night before"); R("hrdTap('" + ids[1] + "')"); h = draw(A); ok("tonight's line opens tomorrow's steps (the zoo: leaving)", /For tomorrow: 🚗 leaving the house/.test(h) && /Pack out/.test(h) && !/Pack home/.test(h));
  await w.at(2026, 11, 19, 8, 0); draw(A); await w.flush(1000); h = draw(A);
  ok("the next morning every line is open again", (h.match(/aria-checked="false" aria-label="(Test routine|Night one)"/g) || []).length === 2, h.match(/aria-checked="[a-z]*" aria-label="[^"]*"/g)); R("hrdTap('" + ids[0] + "')"); h = draw(A);
  ok("…and Thursday shows its ⭐ special day and the leaving steps", /⭐ Star One/.test(h) && /Star first/.test(h) && /Out one/.test(h) && !/Home one/.test(h));

  console.log("4. off and on"); ws = await did("hrdSet('" + ids[1] + "',false)"); ok("off: one leaf, the line is gone, the routine is not", ws.length === 1 && /offDay/.test(J(ws)) && lines(draw(A)) === 1 && R("hrtData.list['" + ids[1] + "'].name") === "Night one", ws);
  R("hpgWho='mom'"); ok("her Health page offers ＋ My day on that one", (draw(A, "health").match(/＋ My day/g) || []).length === 1);
  R("hrtEdit('" + ids[1] + "')"); ok("the builder's box is empty for it", R("hrtF.myday") === false && !/id="hrt-myday" type="checkbox" checked/.test(R("hrtFormHTML()"))); await did("hrtSave()"); ok("✎ Change and Save keeps it off", R("hrtData.list['" + ids[1] + "'].offDay") === true);
  ws = await did("hrdSet('" + ids[1] + "',true)"); ok("back on: one leaf", ws.length === 1 && lines(draw(A)) === 2, ws);

  R("hrtEdit('" + ids[1] + "')"); await did("hrdSet('" + ids[1] + "',false)"); await did("hrtSave()"); ok("taken off while ✎ Change is open: saving the form does not bring it back", R("hrtData.list['" + ids[1] + "'].offDay") === true); await did("hrdSet('" + ids[1] + "',true)");
  R('mpSubView=null'); ok("← Mom's Day from Dad's page (no page name) counts as her home page too", R("hrdShowing()") === true);

  console.log("5. who sees it"); ok("not on Dad's page", !/hrd-row|Test routine/.test(draw(A, "dad")));
  R("HA_LS.setItem(KIDSDEV_KEY,'1')"); ok("“Kids use this device” on: gone, Mom mode still on", R("momHere()") === true && lines(draw(A)) === 0); R("HA_LS.setItem(KIDSDEV_KEY,'0')"); ok("off again: back", lines(draw(A)) === 2);
  R("haMomOff()"); ok("Mom mode off: no line", R('hrdMyDay("2026-11-19").n') === 0); B.run("haMomOff()"); ok("a kid's device: no line, no tick, her routines never read", B.run('hrdMyDay("2026-11-19").n===0&&hrdTick("x")===false&&hrtOn===false') === true);
  R("haMomOn(); _dryRun=function(){return true;}"); ws = await did("hrdTick('" + ids[0] + "');hrdSet('" + ids[0] + "',false)"); ok("dry run: nothing is written", ws.length === 0, ws);
  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.log("  FAIL- threw " + (e && e.stack || e)); process.exit(1); });
