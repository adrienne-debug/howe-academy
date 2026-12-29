// 🇺🇸 United States history starts from the 🌱 start button and Set up school for a 7th or 8th grader, with no grown-up opening
// the unit first (USSTART; her "Yes, fix those three" 2026-12-28). Run: node test_us_start.js
//   1. the marks: one block right after GRADE78; the fixtures take it out; nothing in it writes by itself
//   2. before the cards file is here: the button does not name the unit, and looking at a 7th or 8th grader fetches it
//   3. once it is here: the unit is on the button at Stage 11, for 7th and 8th grade only
//   4. the tap starts it with the rest; a tap made before the file has arrived waits for it; with no internet the rest starts
//   5. her rule: the parent's-choice stage is never started and none of its cards is handed out
//   6. the stay-in card of Stage 11 keeps its Leave out choice before the tap (with the review screen's list there)
//   7. the weekly feed lines the unit up; a start after a drill waits for the file
//   8. left alone: grades below 7th, a child in the unit, a child with cards in its decks, a tree without the review screen
// Names in here are made up.
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const FX = require("./test_fixtures/us_start_out.js"), OLDHTML = FX.out(HTML);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 1200) : "")); } }
// the unit's cards file, run the way the page runs it
const USWIN = {}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, "us.js"), "utf8"), { window: USWIN, console });
const US = USWIN.HoweUS;
// the same boot the 5th–6th and 7th–8th tests use (read from the 5th–6th test's file so they never drift)
const T56 = fs.readFileSync(path.join(__dirname, "test_grade56.js"), "utf8");
const boot0 = new Function(T56.slice(T56.indexOf("const J ="), T56.indexOf('const A = "// GRADE56_START"')) + "\nreturn boot;")();
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const tick = () => new Promise((r) => setTimeout(r, 0)), ticks = async (n) => { for (let i = 0; i < (n || 150); i++) await tick(); };
// stand-ins: the lazy loader (the file lands when the test says so), the Planning path's doors, the feed's switch
const LAZY = `
  G.lazy=[]; G.land=[]; G.fn=function(n){ return eval(n); };   // a door to the block's own functions
  function haLazyLoad(name){ G.lazy.push(name); if(G.offline) return Promise.reject(new Error("offline"));
    return new Promise(res=>{ const go=()=>{ window.HoweUS=G.US; res(true); }; if(G.hold) G.land.push(go); else go(); }); }
  function nbPlanPathSaved(){ return {x:1}; } function gruRepaint(){ G.renders++; }
`;
// the review screen's list and doors (PCGATE, another pull request), as it writes them: the same names, the same saved place
const PCG = `
  const PCG_OPTIONAL=[["Jim Crow laws"],["Triangle Shirtwaist fire","Why the Triangle fire mattered"],["Selma to Montgomery march"],["Malcolm X"]];
  const PCG_OPT_NOTE="We suggest keeping these. They are hard parts of the story, and the years around them are hard to follow without them. You can still leave any of them out for this child, and put it back any time.";
  function pcgOptKey(name){ return String(name).toLowerCase().replace(/[^a-z0-9]+/g,"_"); }
  function pcgOptIsOut(u,kid,name){ return !!((((u&&u.pcgOut)||{})[kid]||{})[pcgOptKey(name)]); }
  function pcgOutNames(u,kid){ const out={}; if(!u||!u.pcgOut||!u.pcgOut[kid]) return out; PCG_OPTIONAL.forEach(g=>{ if(pcgOptIsOut(u,kid,g[0])) g.forEach(n=>{ out[n]=1; }); }); return out; }
  function pcgHasCard(kid,dk,name){ const items=Array.isArray(masteryData[kid])?masteryData[kid]:[], bank=Array.isArray(masteryData[kid+"_custom_items"])?masteryData[kid+"_custom_items"]:[];
    return items.some(i=>i&&i.subject===dk&&i.prompt===name)||bank.some(b=>b&&b.cat===dk&&b.name===name); }
  function pcgLeave(unitId,kid,name,out){ const u=unitStudies[unitId]; if(!u) return false; const key=pcgOptKey(name); G.leave=(G.leave||[]).concat([[unitId,kid,name,out]]);
    if(out){ if(!u.pcgOut) u.pcgOut={}; if(!u.pcgOut[kid]) u.pcgOut[kid]={}; u.pcgOut[kid][key]=true; } else if(u.pcgOut&&u.pcgOut[kid]) delete u.pcgOut[kid][key]; return true; }
  const pcgApplyWas=_ustApply;
  _ustApply=function(u,kid,stageN,knows,subject,mapId){ let v=u; const O=pcgOutNames(u,kid);
    if(Object.keys(O).length) v=Object.assign({},u,{decks:u.decks.map(d=>(d&&Array.isArray(d.cards))?Object.assign({},d,{cards:d.cards.filter(c=>!(c&&O[c.name]))}):d)});
    return pcgApplyWas(v,kid,stageN,knows,subject,mapId); };
`;
// o.us: "here" = the file is on the device from the start, "hold" = it lands when the test calls land(), "off" = no internet
function boot(src, o) {
  o = Object.assign({ us: "here" }, o || {}); o.extra = LAZY + (o.pcg ? PCG : "") + (o.extra || "");
  const w = boot0(src, o); w.G.grade.eight = { key: "8", from: "family" }; w.G.US = US; w.G.hold = o.us === "hold"; w.G.offline = o.us === "off";
  w.land = () => { w.G.land.splice(0).forEach((f) => f()); }; w.ussLeave = (k, i, on) => w.G.fn("ussLeave")(k, i, on);
  return w;
}
const here = (src, o) => { const w = boot(src, o); w.G.fn("haLazyLoad")("us"); w.G.lazy.length = 0; return w; };   // the file is on the device
const A = "// USSTART_START", B = "// USSTART_END\n", blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n"), words = blk.replace(/\n\/\/\s*/g, " ");
const UID = "us_path", HARD = 16, START = 11;
const hardNames = US.cards.filter((c) => c.stage === HARD).map((c) => c.deck + "|" + c.name);
const written = (w) => { const got = []; w.G.writes.forEach((x) => { if (x[0] === "update") Object.keys(x[2]).forEach((k) => { const v = x[2][k], p = (x[1] ? x[1] + "/" : "") + k; if (/^mastery\//.test(p)) (Array.isArray(v) ? v : [v]).forEach((c) => { if (c && (c.prompt || c.name)) got.push(c); }); }); }); return got; };

(async () => {
  console.log("\n1. the marks");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// GRADE78_END\n" + A) > 0 && HTML.indexOf(B + "// READFLOW_START") > 0, "one USSTART block, right after GRADE78 and before the reading paths");
  ok(OLDHTML === HTML.slice(0, HTML.indexOf(A)) + HTML.slice(HTML.indexOf(B) + B.length) && !/USSTART_|USS_AT|\buss[A-Z]/.test(OLDHTML) && FX.out(OLDHTML) === OLDHTML, "the fixture cuts exactly the block and leaves no trace");
  ok(require("./test_fixtures/grade78_out.js").out(HTML).indexOf("USS_AT") < 0 && require("./test_fixtures/grade56_out.js").out(HTML).indexOf("USS_AT") < 0, "the 7th–8th and 5th–6th fixtures take it out first");
  ok(/2026-12-28/.test(blk) && /Yes, fix those three/.test(words) && /yes, please add/.test(words) && /some families like to leave things out in history/.test(words), "dated, with her words");
  ok(!/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|confirm\(|alert\(/i.test(code) && HTML.indexOf("\u{1F500}") < 0, "nothing in the block writes by itself, no dialog, no 🔀");
  ok(!/us_path|_starters\b/.test(code) && /US_UNIT_ID/.test(code), "the unit goes by its own name for itself (no unit id written out)");
  ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(code), "no child's or family's name in the block's code");
  ok(/typeof PCG_OPTIONAL==="undefined"/.test(code) && /typeof pcgLeave!=="function"/.test(code) && /typeof pcgOptKey==="function"/.test(code) && /typeof svyPlanHtml==="function"/.test(code) && /typeof haLazyLoad==="function"/.test(code), "the review screen, the survey and the loader are asked for by typeof");
  ok(HTML.indexOf('"us":"started by Mom') < 0 && /"us":"things to know by topic"/.test(HTML), "the survey's list of units Mom starts herself no longer names it; the placement checks still say it has no check");

  { const line = (PCG.split("\n").filter((l) => /const PCG_OPTIONAL=/.test(l))[0] || "").trim(), note = (PCG.split("\n").filter((l) => /const PCG_OPT_NOTE=/.test(l))[0] || "").trim();
    ok(HTML.indexOf("// PCGATE_START") < 0 || (HTML.indexOf("\n" + line + "\n") > 0 && HTML.indexOf("\n" + note + "\n") > 0), "this test's stand-in for the review screen's stay-in list and note is the app's own, word for word");
    ok(require("./test_fixtures/pcgate_out.js").out(HTML).indexOf("USS_AT") < 0, "the review screen's fixture takes this block out with it"); }

  console.log("\n2. before the cards file is here");
  { const w = boot(HTML, { us: "hold" });
    ok(w.STARTER_UNITS[UID]()._shell === true && w.G.lazy.length === 0, "at boot the unit is an empty shell and nothing is fetched");
    const all = w.gruPlanAll("seven");
    ok(all.length >= 15 && all.every((p) => p.id !== UID) && J(w.G.lazy) === J(["us"]), "a look at a 7th grader's button lists the other units and asks for the file, once", w.G.lazy);
    w.gruPlanAll("seven"); w.gruRowHtml("seven"); w.gruPlanAll("eight");
    ok(w.G.lazy.length === 1 && /Getting American history ready/.test(w.gruRowHtml("seven")), "more looks do not ask again while it is on its way, and the row says it is getting ready");
    const r0 = w.G.renders; w.land(); await ticks(20);
    ok(w.G.renders > r0 && w.gruPlanAll("seven").some((p) => p.id === UID), "when it lands the button is drawn again, with the unit on it");
    const w2 = boot(HTML, { us: "hold" }); w2.gruPlanAll("six"); w2.gruPlanAll("robin"); w2.gruRowHtml("six"); w2.ufAll("six");
    ok(w2.G.lazy.length === 0, "a look at a younger child fetches nothing"); }

  console.log("\n3. once it is here");
  for (const [kid, g] of [["seven", "7"], ["eight", "8"]]) {
    const w = here(HTML), o = here(OLDHTML), all = w.gruPlanAll(kid), p = all.filter((x) => x.id === UID)[0];
    ok(o.gruPlanAll(kid).every((x) => x.id !== UID) && o.gruPlanAll(kid).length === all.length - 1, "grade " + g + ", before: the button leaves the unit out even with its cards on the device");
    ok(!!p && p.stage === START && /Reconstruction/.test(p.what) && p.add === true && p.later !== true && w._ustCards(w.STARTER_UNITS[UID](), START).length === 21, "grade " + g + ": on the button at Stage 11, Reconstruction, 21 cards in the stage", p);
    ok(J(Object.keys(w.STARTER_UNITS[UID]().gradeStart).sort()) === J(["7", "8"]), "the unit's record names a start for 7th and 8th grade only");
    const h = w.gruRowHtml(kid);
    ok(/United States \(Reconstruction, 1865 to 1900\)/.test(h) && /id="uss-line"/.test(h) && /American history starts at Stage 11/.test(h) && /Hard chapters of American history, is not started by this button: it waits until you have read its cards and said yes/.test(h), "the row names it and says the hard chapters stage waits for a parent");
  }

  console.log("\n4. the tap");
  { const w = here(HTML); w.gruGo("seven"); await ticks();
    const U = w.units(), u = U[UID];
    ok(!!u && u.enrolled.seven === true && u.kidStage.seven.stage === START && w.G.tx.some((t) => t[0] === "unitStudies/" + UID && t[1] === "created"), "the tap adds the unit (create-only) and puts the child in at Stage 11");
    const got = written(w).filter((c) => ["Famous Americans", "U.S. History", "Why It Mattered in America"].indexOf(c.subject) >= 0 && c.prompt);
    ok(got.length === 6 && got.every((c) => c.status === "introduction") && J(got.map((c) => c.subject).sort()) === J(["Famous Americans", "Famous Americans", "U.S. History", "U.S. History", "U.S. History", "Why It Mattered in America"]), "six cards start being learned: two people, three events, one why card", got.map((c) => c.subject + "|" + c.prompt));
    ok(w.G.writes.every((x) => x[0] === "update" || (x[0] === "set" && !/^(mastery|unitStudies)$/.test(x[1]))) && w.gruPlanAll("seven").length === 0 && Object.keys(U).length >= 19, "every write is a targeted one, and nothing is left to start (" + Object.keys(U).length + " units)");
    ok(!/uss-line/.test(w.gruRowHtml("seven")), "after the start the row says nothing more about it");
    // a tap before the file has arrived
    const h = boot(HTML, { us: "hold" }); h.gruRowHtml("seven"); const r = h.gruGo("seven");
    ok(r === true && Object.keys(h.units()).length === 0 && /Starting…/.test(h.gruRowHtml("seven")), "a tap before the file is here starts nothing yet and says Starting…");
    h.gruGo("seven"); h.land(); await ticks();
    ok(h.units()[UID] && h.units()[UID].kidStage.seven.stage === START && Object.keys(h.units()).length >= 19 && h.G.tx.filter((t) => t[0] === "unitStudies/" + UID).length === 1 && /Started .*United States/.test(h.gruRowHtml("seven")), "when it lands the one tap starts everything, the unit with it (a second tap meanwhile does nothing more)");
    // no internet
    const f = boot(HTML, { us: "off" }); f.gruRowHtml("seven"); await ticks(20); f.gruGo("seven"); await ticks();
    ok(!f.units()[UID] && Object.keys(f.units()).length >= 18 && /Started /.test(f.gruRowHtml("seven")), "with no internet the other units start and the unit is left for later");
    ok(/American history needs the internet once/.test(f.gruRowHtml("seven")), "… and the row says it needs the internet once");
    f.G.offline = false; f.gruRowHtml("seven"); await ticks(20);
    ok(f.gruPlanAll("seven").length === 1 && f.gruPlanAll("seven")[0].id === UID && /Start Seven/.test(f.gruRowHtml("seven")), "back online, the next look puts it on the button");
    f.gruGo("seven"); await ticks(); ok(f.units()[UID] && f.units()[UID].enrolled.seven === true, "… and the tap starts it"); }

  console.log("\n5. her rule: the parent's-choice stage");
  { const w = here(HTML), rec = w.STARTER_UNITS[UID](), sd = rec.stages.filter((s) => s.n === HARD)[0];
    ok(sd && /a parent’s choice/.test(sd.label) && sd.sideOnly === true && hardNames.length === 8, "Stage 16, Hard chapters of American history, is marked a parent's choice (8 cards)");
    ok(Object.keys(rec.gradeStart).every((g) => rec.gradeStart[g].stage !== HARD) && w.ufAll("seven").every((p) => !(p.id === UID && p.stage === HARD)), "no grade starts there, on the button or the feed");
    for (const kid of ["seven", "eight"]) { const x = here(HTML, { pcg: kid === "eight" }); x.gruGo(kid); await ticks();
      const got = written(x); ok(got.length > 40 && got.every((c) => hardNames.indexOf((c.subject || c.cat) + "|" + (c.prompt || c.name)) < 0), "grade " + x.gruGrade(kid) + ": none of its cards reaches the child's cards or bank on the tap (" + got.length + " written)"); } }

  console.log("\n6. the stay-in card of Stage 11");
  { const w = here(HTML, { pcg: true }); let h = w.gruRowHtml("seven");
    ok(/class="uss-opt"/.test(h) && /This first stage has one card that some families leave out\. We suggest keeping these\./.test(h) && />Jim Crow laws</.test(h.replace(/<\/?div[^>]*>/g, (m) => (m[1] === "/" ? "<" : ">"))) && /ussLeave\('seven',0,true\)[^>]*>Leave out</.test(h), "before the tap the row shows Jim Crow laws with the note and a Leave out button");
    ok(!/Triangle|Selma|Malcolm/.test(h), "the three stay-in cards of later stages are not on the row (their button is on the review screen)");
    // kept (the default)
    w.gruGo("seven"); await ticks();
    ok(!w.units()[UID].pcgOut && w.G.masteryData.seven_custom_items.some((b) => b.name === "Jim Crow laws") && !w.G.leave, "left alone, the card stays: it is among the child's cards after the tap");
    // left out, then the tap
    const x = here(HTML, { pcg: true }); x.gruRowHtml("eight"); const w0 = x.G.writes.length;
    ok(x.ussLeave("eight", 0, true) === true && x.G.writes.length === w0 && x.G.tx.length === 0, "Leave out before the family has the unit writes nothing yet");
    h = x.gruRowHtml("eight"); ok(/Left out for Eight/.test(h) && /ussLeave\('eight',0,false\)[^>]*>Put back</.test(h) && !/Left out/.test(x.gruRowHtml("seven")), "the row says Left out for this child, with Put back; the other child's row is as it was");
    x.gruGo("eight"); await ticks();
    const u = x.units()[UID], all = written(x).map((c) => c.prompt || c.name);
    ok(u && u.kidStage.eight.stage === START && J(u.pcgOut) === J({ eight: { jim_crow_laws: true } }), "the tap adds the unit with the card marked left out for this child, at the review screen's own place", u && u.pcgOut);
    ok(all.indexOf("Jim Crow laws") < 0 && all.indexOf("Plessy v Ferguson") >= 0 && !x.G.masteryData.eight_custom_items.some((b) => b.name === "Jim Crow laws"), "the card is not handed out; the rest of the stage is");
    ok(!x.STARTER_UNITS[UID]().pcgOut && !x.gruRows().filter((r) => r.id === UID)[0].u.pcgOut, "the mark is on the family's copy only, never on the code's record");
    x.gruGo("seven"); await ticks(); ok(x.G.masteryData.seven_custom_items.some((b) => b.name === "Jim Crow laws"), "the other child, started after, still gets the card");
    // put back before the tap
    const y = here(HTML, { pcg: true }); y.ussLeave("seven", 0, true); y.ussLeave("seven", 0, false); y.gruGo("seven"); await ticks();
    ok(!y.units()[UID].pcgOut && y.G.masteryData.seven_custom_items.some((b) => b.name === "Jim Crow laws"), "Leave out then Put back: the card stays");
    // a family that already has the unit: the review screen's own door
    const z0 = here(HTML, { pcg: true }), fam = {}; fam[UID] = z0.STARTER_UNITS[UID]();
    const z = here(HTML, { pcg: true, units: fam }); ok(/Leave out</.test(z.gruRowHtml("seven")), "a family that has the unit: the row shows the card too");
    z.ussLeave("seven", 0, true); ok(J(z.G.leave) === J([[UID, "seven", "Jim Crow laws", true]]) && /Put back</.test(z.gruRowHtml("seven")), "… and Leave out goes through the review screen's own door");
    z.gruGo("seven"); await ticks(); ok(z.units()[UID].enrolled.seven === true && !z.G.masteryData.seven_custom_items.some((b) => b.name === "Jim Crow laws"), "… the start then leaves the card out"); }

  console.log("\n7. the weekly feed");
  { const w = here(HTML), feed = w.ufAll("seven"), p = feed.filter((x) => x.id === UID)[0];
    ok(!!p && p.stage === START && here(OLDHTML).ufAll("seven").every((x) => x.id !== UID), "the feed lines the unit up at Stage 11 (before: never)");
    const h = boot(HTML, { us: "hold" }); h.ufAll("eight"); ok(J(h.G.lazy) === J(["us"]), "Mom's look at the feed's list asks for the file");
    ok(/ufOn\(kid\)&&ussNeeds\(kid\)/.test(code) && /ussFetch\(\(\)=>\{ try\{ ussAfter0\(kid\); \}catch\(e\)\{\} \}\); return false;/.test(code), "a start after a drill, with the feed on, waits for the file and then runs the feed's own step"); }

  console.log("\n8. left alone");
  { const w = here(HTML), o = here(OLDHTML);
    for (const kid of ["robin", "sam", "pat", "quinn", "big", "six"]) ok(J(w.gruPlanAll(kid)) === J(o.gruPlanAll(kid)) && w.gruPlanAll(kid).length > 0 && J(w.ufAll(kid)) === J(o.ufAll(kid)) && w.gruRowHtml(kid) === o.gruRowHtml(kid), "grade " + w.gruGrade(kid) + ": the button's list, its row and the feed are as before");
    const bad = Object.keys(w.STARTER_UNITS).filter((id) => id !== UID && J(w.STARTER_UNITS[id]()) !== J(o.STARTER_UNITS[id]()));
    ok(bad.length === 0 && J(Object.assign({}, w.STARTER_UNITS[UID](), { gradeStart: undefined })) === J(Object.assign({}, o.STARTER_UNITS[UID](), { gradeStart: undefined })) && !o.STARTER_UNITS[UID]().gradeStart, "no other unit's record changed, and nothing on this unit's record but its 7th and 8th grade start", bad);
    const fam = {}; fam[UID] = w.STARTER_UNITS[UID](); fam[UID].enrolled = { seven: true }; fam[UID].kidStage = { seven: { stage: 3 } };
    const x = here(HTML, { units: fam, pcg: true }); ok(x.gruPlanAll("seven").every((p) => p.id !== UID) && !/uss-line/.test(x.gruRowHtml("seven")) && x.ussLeave("seven", 0, true) === false, "a child already in the unit, at any stage: not on the list, no line, no button");
    const y = here(HTML, { mastery: { seven: [{ subject: "U.S. History", prompt: "made-up card", status: "active" }] } });
    ok(y.gruPlanAll("seven").every((p) => p.id !== UID), "a child with cards in one of its decks is left alone");
    const n = here(HTML); ok(!/uss-opt|Leave out/.test(n.gruRowHtml("seven")) && n.ussLeave("seven", 0, true) === false, "without the review screen's list: no stay-in row and no button (the cards are regular cards)");
    ok(w.gruPlanAll("maybe8").length === 0 && w.gruRowHtml("maybe8") === "", "a guessed 8th grade still gets no button"); }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.log("CRASH " + (e && e.stack || e)); process.exit(1); });
