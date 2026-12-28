/*
 * 🧭 KKSAME — the General Console holds what each parent's 🏡 My day holds, and the 📒 Ledger what a child's own page holds.
 * Her words 2026-12-27: "Why is my routine for the armpit thing not in there? And also, why does it say I have trash when also Ellis has
 * trash and Jillian was supposed to be his helper? … I don't know if things are the same between all the different views, and that needs
 * to be what is the case."
 * The whole app, on the made-up family (house_world.js), Mom's device and a wall console on one database:
 *   1. Mom's My day and Mom's console page: the same jobs and the same ticks, list by list (chores, her laundry rows, a rotating duty, her routine)
 *   2. the routine on the wall: its name only; steps after a tap on "steps", folded again after the idle time; kept off the console by one leaf
 *   3. a tick on the wall is My day's own tick, both ways, and My day follows; the All grid counts it
 *   4. Dad: his duty turn is on his console page too, once; Mom's routine never is
 *   5. after 5 PM both open on Night, as the pages do
 *   6. the Ledger lists a child's all-day jobs with their stars, and says nothing before the ticks are in
 * run: node test_console_same_lists.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const rd = f => fs.readFileSync(path.join(__dirname, f), "utf8"), IDX = rd("index.html"), J = x => JSON.stringify(x);
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + J(x).slice(0, 900) + ")" : "")); } };
const writes = (w, m) => w.since(m).filter(x => ["get", "once", "on"].indexOf(x.op) < 0);
(async function () {
  const BLK = IDX.slice(IDX.indexOf("// KKSAME_START"), IDX.indexOf("// KKSAME_END"));
  ok("one marked block; it saves nothing itself, no storage, no timer", BLK.length > 1000 && IDX.split("// KKSAME_START").length === 2 && !/\bdb\b|HA_LS|localStorage|setTimeout|setInterval/.test(BLK.replace(/\/\/[^\n]*/g, "")));
  const w = await HW.world({ household: HW.household("on"), index: path.join(__dirname, "index.html") });
  const A = w.boot("mom", "devA", { mom: true }), K = w.boot("wall", "devK", {}); await w.flush(60000); await w.at(2026, 11, 18, 14, 0);   // a Wednesday, 2 PM
  const RULE = /^function wpHerOk\(\)\{[^\n]*$/m.exec(IDX)[0], T = "2026-11-18";
  [A, K].forEach(D => { D.run("var _wpOpen=false; " + RULE); ["house.js", "health.js", "duty.js"].forEach(f => vm.runInContext(rd(f), D.ctx, { filename: f }));
    // the made-up family's own turns: kid_a leads the upstairs trash with kid_b helping; Mom has the downstairs trash; Dad feeds the fish
    D.run('dutyOn=function(){ return true; }; dutyName=function(k){ return ({mom:"Mom",dad:"Dad",kid_a:"Ava",kid_b:"Ben"})[k]||k; }; dutyMissHTML=function(){ return ""; }; dutyDay=function(iso){ return [{id:"trash_down",emoji:"T",label:"Downstairs trash",short:"down",sub:"",who:"mom",pts:20,buddy:"",bpts:0},{id:"trash_up",emoji:"T",label:"Upstairs trash",short:"up",sub:"",who:"kid_a",pts:15,buddy:"kid_b",bpts:5},{id:"own_fish",own:1,emoji:"F",label:"Feed the fish",short:"Feed the fish",sub:"",who:"dad",pts:0,buddy:"",bpts:0}]; };'); });
  K.run("_kioskR=function(){ return true; };");
  A.run("haMomOn()"); const R = e => A.run(e), W = e => K.run(e);
  R('hrtListen(); calendarData=Object.assign({},calendarData,{events:{z:{title:"Zoo",date:"2026-12-19",time:"9:00 AM",who:"family"}}})'); W('calendarData=Object.assign({},calendarData,{events:{z:{title:"Zoo",date:"2026-12-19",time:"9:00 AM",who:"family"}}})');
  await w.flush(2000);
  R('hrtNew(); hrtFill(hrtF.paste="Name: Test routine\\nEvery day:\\nAlways one\\nHome:\\nHome one\\nLeaving the house:\\nOut one"); hrtSave()');
  // a load of hers on the laundry line, not started
  [A, K].forEach(D => D.run('llParentRows=function(who,sl){ return who==="mom"&&sl==="afternoon"?[{id:"tow",kind:"start",emoji:"L",label:"Start: Towels",done:!!globalThis.TOW}]:[]; }; llParentTick=function(id,kind,who){ globalThis.TOW=!globalThis.TOW; globalThis.TICKED=[id,kind,who]; };'));
  const wall = who => { K.run('tab="schedule"; kid="all"; kkWho="' + who + '"; kkLaneHTML("' + who + '")'); };
  R('dutyAttach()'); wall("mom"); await w.flush(4000); wall("mom"); await w.flush(2000);

  // both sides read as {list: [job, done]}, the wall from what kkLaneHTML draws on each of its lists, My day from what momDayStripHTML draws
  const clean = s => String(s).replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/[^\x20-\x7e]/g, " ").replace(/\s+/g, " ").trim();
  const wallLists = who => { wall(who); const out = {}; ["morning", "afternoon", "night", ""].forEach(sl => { K.run('kkDoneOpen=null; kkLanePick={who:"' + who + '",slot:"' + sl + '",at:Date.now()}'); const h = K.run('kkLaneHTML("' + who + '")'); if (h.indexOf("kkl-tab on\" onclick=\"kkLaneSet('" + sl + "')") < 0) return;
    out[sl] = (h.match(/<div class="mr-step[^>]*>.*?<div class="sl-slot-name" style="flex:1">.*?<\/div>/g) || []).map(x => [clean(x.replace(/^.*<div class="sl-slot-name" style="flex:1">/, "")), /^<div class="mr-step done/.test(x)]).sort(); }); return out; };
  // My day's own sources, asked one by one (the drawing's tests hold the drawing to them): what each list holds, and whether it is ticked
  const pageLists = who => { const D = A, dad = who === "dad", out = {}; ["morning", "afternoon", "night", ""].forEach(sl => {
    const rows = D.run('(function(){ var P=mdMine(' + (dad ? '"dad"' : 'undefined') + '), t=mdTodayName(), r=P.due(t).filter(function(id){ return mcSlotOf(P.list[id])==="' + sl + '"; }).map(function(id){ return [P.list[id].label,!!P.doneOn("' + T + '",id)]; }); if("' + sl + '") llParentRows("' + who + '","' + sl + '").forEach(function(x){ r.push([x.emoji+" "+x.label,x.done]); }); return r; })()');
    if (sl === "") { const strip = D.run('momDayStripHTML("' + T + '",mdTodayName()' + (dad ? ',"dad"' : '') + ')');
      (strip.match(/<div class="hrd-row".*?aria-label="[^"]*"/g) || []).forEach(x => rows.push([/aria-label="([^"]*)"$/.exec(x)[1], /aria-checked="true"/.test(x)]));
      (strip.match(/<div class="sl-check-row[^>]*onclick="dutyToggle.*?<div class="sl-slot-name">.*?<\/div>/g) || []).forEach(x => rows.push([clean(/<div class="sl-slot-name">(.*?)<\/div>/.exec(x)[1]), /^<div class="sl-check-row done/.test(x)])); }
    if (rows.length) out[sl] = rows.map(x => [clean(x[0]), x[1]]).sort(); }); return out; };

  console.log("1. the same jobs"); let p = pageLists("mom"), k = wallLists("mom");
  ok("Mom: My day and the console hold the same jobs, list by list, with the same ticks", J(p) === J(k) && Object.keys(p).length >= 2, [p, k]);
  const flat = J(k); ok("…her laundry row, her rotating duty and her routine among them", /Start: Towels/.test(flat) && /Downstairs trash/.test(flat) && /Test routine/.test(flat), k);
  ok("no job is there twice", Object.keys(k).every(s => new Set(k[s].map(x => x[0])).size === k[s].length));

  console.log("2. the routine on the wall"); K.run('kkLanePick={who:"mom",slot:"",at:Date.now()}'); let h = W('kkLaneHTML("mom")');
  ok("its name, and not one step", /Test routine/.test(h) && !/Always one|Home one|Out one/.test(h) && /aria-expanded="false"[^>]*>steps/.test(h));
  const id = R("hrdIds()[0]"); K.run('kkRtOpen={id:"' + id + '",at:Date.now()}'); h = W('kkLaneHTML("mom")'); ok("a tap on steps: that day's steps", /Always one/.test(h) && /Home one/.test(h) && !/Out one/.test(h), h.slice(-900));
  ok("a tap inside the steps never ticks it", /class="kk-rts" onclick="event\.stopPropagation\(\)"/.test(h) && /class="kk-rtb"[^>]*onclick="event\.stopPropagation\(\);kkRtTap\('/.test(h));
  K.run('kkRtOpen.at-=KK_IDLE_MS+1'); ok("after the console's idle time they are folded", !/Always one/.test(W('kkLaneHTML("mom")')));
  let m = w.mark(); R("hrdWallSet('" + id + "',false)"); await w.flush(1000); let ws = writes(w, m); ok("Keep off the console: one leaf", ws.length === 1 && /noWall/.test(J(ws)), ws);
  ok("…gone from the wall, still on My day", !/Test routine/.test(J(wallLists("mom"))) && /Test routine/.test(J(pageLists("mom")))); R("hrtEdit('" + id + "'); hrtSave()"); await w.flush(1000); ok("✎ Change and Save keeps it off", R("hrtData.list['" + id + "'].noWall") === true);
  m = w.mark(); R("hrdWallSet('" + id + "',true)"); await w.flush(1000); ok("back on: one leaf", writes(w, m).length === 1 && /Test routine/.test(J(wallLists("mom"))));

  console.log("3. one tick"); const before = W('kkParDay("mom").done'); wall("mom");
  for (const [row, where] of [["rt~" + id, "wellness/routineDone/" + T + "/" + id], ["du~trash_down", "duty/" + T + "/trash_down/mom"]]) {
    m = w.mark(); K.run("kkPersonToggle('" + row + "')"); await w.flush(1500); ws = writes(w, m); ok(row.slice(0, 2) + ": one write, My day's own place", ws.length === 1 && ws[0].path === where, ws);
    p = pageLists("mom"); k = wallLists("mom"); ok("…ticked on both", J(p) === J(k) && k[""].filter(x => x[1]).length > 0, [p[""], k[""]]); }
  ok("the All grid counts them", W('kkParDay("mom").done') === before + 2, [before, W('kkParDay("mom")')]);
  R("hrdTick('" + id + "')"); await w.flush(1500); ok("un-ticked on her page: open again on the wall", wallLists("mom")[""].some(x => x[0] === "Test routine" && !x[1]));
  wall("mom"); K.run("kkPersonToggle('ll~start~tow')"); ok("her laundry row ticks as hers", J(K.run("globalThis.TICKED")) === '["tow","start","mom"]'); K.run("globalThis.TOW=false");

  console.log("4. Dad"); p = pageLists("dad"); k = wallLists("dad"); ok("Dad: the same jobs and ticks on both", J(p) === J(k) && /Feed the fish/.test(J(k)), [p, k]); ok("Mom's routine is never on his", !/Test routine/.test(J(k)));

  console.log("5. the clock"); [A, K].forEach(D => D.run('(function(){ var f=mcAll; mcAll=function(){ return Object.assign({},f(),{nt:{label:"Night job",slot:"night",cad:"daily",ts:1}}); }; })()')); K.run("kkLanePick=null"); await w.at(2026, 11, 18, 17, 20); K.run('kkWho="mom"'); h = W('kkLaneHTML("mom")'); const nightDue = /kkLaneSet\('night'\)/.test(h);
  ok("5:20 PM: the wall opens on Night, as My day does", R("mpSlotAuto()") === "night" && (!nightDue || /kkl-tab on" onclick="kkLaneSet\('night'\)/.test(h)) && nightDue, nightDue);

  console.log("6. the Ledger"); let L = R('dutyLedger("kid_a","' + T + '")');
  ok("before 12-15 nothing is judged", L === null); await w.at(2026, 12, 18, 10, 0); R("dutyData={}; _dutyHeard=false"); ok("the ticks not in yet: no list", R('dutyLedger("kid_a","2026-12-18")') === null);
  R('_dutyHeard=true; dutyData={"2026-12-17":{trash_up:{kid_a:{ts:"3:05 PM",pts:15}}}}'); L = R('dutyLedger("kid_a","2026-12-17")'); ok("yesterday, ticked: ✅, its stars, and the helper by name", L.rows.length === 1 && L.rows[0].ic === "✅" && L.rows[0].pts === 15 && /Upstairs trash \+ Ben/.test(L.rows[0].nm) && L.done === 1, L);
  L = R('dutyLedger("kid_b","2026-12-17")'); ok("the helper's own row: not checked off", L.rows[0].ic === "✖" && /Help Ava/.test(L.rows[0].nm), L);
  L = R('dutyLedger("kid_a","2026-12-18")'); ok("today, not ticked: still open, not a miss", L.rows[0].ic === "○" && /all day/.test(L.rows[0].note));
  const x = R('lgDayData("kid_a",0)'); ok("it is on the Ledger's day, once", x.lists.filter(l => l.slot === "duty").length === 1); ok("…with no Check all button, and it draws", (h => /Ongoing, all day/.test(h))(R('lgDayHTML("kid_a",0)')));
  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.log("  FAIL- threw " + (e && e.stack || e)); process.exit(1); });
