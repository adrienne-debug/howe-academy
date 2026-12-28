// 🌱 PKUNITS — one tap starts a new Pre-K / Kindergarten child's first units (Andrew 2026-12-20: "yes start that"). Made-up
// children only. Run: node test_pk_units.js
//   1. index.html: one PKUNITS block, right after PKSTART_WIRE; dated; Mom only; its only write of its own is the create-only
//      add of a starter unit; no dialog; no 🔀; the fixture takes it out
//   2. the plan: which units one tap would start, and what is left alone
//   3. the tap in a family with none of the units: each is added (only when not there), then the child starts at stage 1 —
//      targeted writes, this child only, nothing marked as known; then the notebook sees all five units on
//   4. the family already has the units; a unit another device added first; dry run; not Mom; cards not loaded yet; a second tap
//   5. the button on the Customize card
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const A = "// PKUNITS_START", B = "// PKUNITS_END\n";
const BLK = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const NB = (() => { const sb = { window: {}, console, setTimeout, clearTimeout }; vm.runInNewContext(NBSRC, sb); return sb.window.HoweNotebooks; })();
const tick = () => new Promise((r) => setTimeout(r, 0));

// The app's own unit code (STARTER_UNITS … UNIT_STAGES) + this block, with a recording database.
function boot(o) {
  o = o || {};
  const src = HTML;
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const fnSrc = (n) => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys", "haUnitOut"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2), CADD = (/\nif\(typeof COLP_HEX!=="undefined"\) Object\.assign\(MAST_COLOR_MAP,COLP_HEX\);/.exec(src) || [""])[0];
  const G = { writes: [], tx: [], renders: 0, masteryData: o.mastery || {}, currData: { subjects: {}, done: {} }, unitStudies: o.units || {}, content: { innerHTML: "" },
    mom: o.mom !== false, dry: !!o.dry, ready: o.ready !== false, grade: o.grade || { robin: "Pre-K", sam: "Kindergarten", pat: "3rd Grade" }, theme: o.theme || {}, taken: o.taken || [] };
  const db = o.noDb ? null : { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },
    transaction(fn) { const there = G.taken.some((id) => p === "unitStudies/" + id), v = fn(there ? { id: "theirs" } : null); G.tx.push([p, v === undefined ? "left" : "created"]); return Promise.resolve({ committed: v !== undefined }); } }; } };
  const w = new Function("G", "db", "NB", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies; let tab="notebook"; var _haMastReady=G.ready;
    function momHere(){ return G.mom; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function esc(v){ return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"); }
    function renderUnits(){ G.unitsRendered=true; } function renderNotebook(){ G.renders++; } function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; }
    function masteryFromApp(){ const out={}; Object.keys(masteryData).forEach(k=>{ if(Array.isArray(masteryData[k])) out[k]=masteryData[k]; }); return out; }
    function nbPkStartInfo(kid){ return NB.startUnits(kid,{ notebookTheme:(kid in G.theme)?G.theme[kid]:null, nbLevel:{}, grade:G.grade[kid], masteryItems:(masteryFromApp()[kid]||[]) }); }
    function nbPkStartNote(kid){ return nbPkStartInfo(kid)?'<div id="nbpkstart-note">NOTE</div>':""; }
    let masteryKid="robin"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    ${CMAP}
    ${GATE}
    ${block}
    ${CADD}
    ${BLK}
    return { STARTER_UNITS, PKU_UNITS, pkuUnitId, pkuPlan, pkuGo, pkuRowHtml, pkuMsg, note:(k)=>nbPkStartNote(k), info:(k)=>nbPkStartInfo(k), units:()=>unitStudies, _ustCards };`)(G, db, NB);
  w.G = G; return w;
}
const IDS = ["letters_path", "math_fluency_path", "shapes_path", "colors_path", "animals_path"];
const card = (subject, prompt, x) => Object.assign({ id: "x_" + prompt, subject, prompt, status: "active", tier: "weekly" }, x || {});

(async () => {
  console.log("\n1. index.html");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// PKSTART_WIRE_END\n" + A) > 0, "one PKUNITS block, right after PKSTART_WIRE");
  ok(/2026-12-20/.test(BLK) && /yes start that/.test(BLK) && HTML.indexOf("\u{1F500}") < 0, "dated, with his words; no 🔀 in index.html");
  const C = code(BLK);
  ok((C.match(/db\.ref\(/g) || []).length === 1 && /db\.ref\("unitStudies\/"\+id\)\.transaction\(cur=>cur\?undefined:/.test(C) && !/\.set\(|\.update\(|\.remove\(|setItem|localStorage/.test(C), "its only write of its own: the create-only add of a starter unit (never over one that is there)");
  ok(/function pkuGo\(kid\)\{\s*if\(!momHere\(\)\) return false;/.test(C) && /function pkuRowHtml\(kid\)\{\s*if\(!momHere\(\)\) return "";/.test(C) && !/alert\(|confirm\(|prompt\(/.test(C), "Mom only (the tap and the button); no dialog");
  ok(/_ustApply\(u,kid,stage,"","",""\)/.test(C) && /_ustWrite\(id,kid,w,rec\)/.test(C) && /!_dryRun\(\)/.test(C), "each start goes through the Units tab's own steps, with nothing known and no book");
  ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(C), "no child or family named in the code");
  { const HTML0 = HTML; { const HTML = require("./test_fixtures/nb_on_week_out.js").out(require("./test_fixtures/survey_map_out.js").out(require("./test_fixtures/place_check_out.js").out(require("./test_fixtures/setup_survey_out.js").out(require("./test_fixtures/cards_on_week_out.js").out(HTML0) /* 🃏 CARDSONWEEK (2026-12-27) wraps the tap too */))));   // 📓 NBONWEEK (test_nb_on_week.js) wraps this block's tap and row since 2026-12-26 (Pre-K and K get the Morning Notebook on the week): taken out first
          // 🧭 PLACECHECK (2026-12-25, test_place_check.js) is newer still and wraps this block's list and row: taken out first
        // 🧭 SURVEYMAP (2026-12-24, test_survey_map.js) is newer and reads this block's list: taken out first
    const FX = require("./test_fixtures/pk_units_out.js"), OUT = FX.out(HTML);
    ok(!/PKUNITS|pkuGo|pkuPlan|PKU_UNITS/.test(OUT) && OUT.length === HTML.length - BLK.length && FX.out(OUT) === OUT && typeof FX.controlChain === "string", "the fixture takes exactly the block out, and it is in the control chain");
    const outside = (HTML.slice(0, HTML.indexOf(A)) + HTML.slice(HTML.indexOf(B) + B.length)).split("\n").filter((l) => /PKUNITS|pku[A-Z]|PKU_/.test(l));
    ok(outside.length === 0, "nothing outside the block names it", outside.map((l) => l.trim().slice(0, 60))); }
  }

  console.log("\n2. the plan");
  {
    const w = boot();
    const p = w.pkuPlan("robin");
    ok(J(p.map((x) => x.key)) === J(["letters", "numbers", "shapes", "colors", "animals"]) && J(p.map((x) => x.id)) === J(IDS) && p.every((x) => x.stage === 1 && x.add === true), "a new Pre-K child, a family with no units: all five, each at stage 1, each to be added", p);
    ok(IDS.every((id) => typeof w.STARTER_UNITS[id] === "function" && w._ustCards(w.STARTER_UNITS[id](), 1).length > 0), "every one is a real starter unit with stage 1 cards");
    ok(J(["Letters", "Numbers", "Shapes", "Colors", "Animals"].map((d) => w.pkuUnitId(d))) === J(IDS) && w.pkuUnitId("No such deck") === null && !/_path/.test(code(BLK)), "the unit for each deck is found in the starter list, not named in the block");
    const decks1 = (id) => Array.from(new Set(w._ustCards(w.STARTER_UNITS[id](), 1).map((c) => c._dk)));
    ok(J(decks1("letters_path")) === J(["Letters"]) && decks1("math_fluency_path").indexOf("Numbers") >= 0 && J(decks1("shapes_path")) === J(["Shapes"]) && J(decks1("colors_path")) === J(["Colors"]) && J(decks1("animals_path")) === J(["Animals"]),
      "stage 1 fills the decks the notebook reads: Letters, Numbers, Shapes, Colors, Animals", IDS.map(decks1));
    ok(w.pkuPlan("sam").length === 5 && w.pkuPlan("pat").length === 0 && w.pkuPlan("nobody").length === 0, "Kindergarten too; an older child or an unknown one: nothing");
    const w2 = boot({ mastery: { robin: [card("Letters", "A"), card("Colors", "Red", { status: "parked" })] } });
    ok(J(w2.pkuPlan("robin").map((x) => x.key)) === J(["numbers", "shapes", "animals"]), "a deck the child has a card in (parked too) is left alone", w2.pkuPlan("robin").map((x) => x.key));
    const lp = boot().STARTER_UNITS.shapes_path(); lp.enrolled = { robin: true };
    const w3 = boot({ units: { shapes_path: lp } });
    ok(w3.pkuPlan("robin").map((x) => x.key).indexOf("shapes") < 0 && w3.pkuPlan("robin").length === 4, "a unit the child is already in is left alone");
    const sp = boot().STARTER_UNITS.shapes_path();
    const w4 = boot({ units: { shapes_path: sp } });
    ok(w4.pkuPlan("robin").find((x) => x.key === "shapes").add === false, "a unit the family already has is not added again");
    ok(boot({ theme: { robin: "shark" } }).pkuPlan("robin").length === 0 && boot({ theme: { robin: "" } }).pkuPlan("robin").length === 0, "a child on a picked look, or on 📓 Starter on purpose: not this button's child");
  }

  console.log("\n3. the tap, in a family with none of the units");
  {
    const w = boot({ mastery: { sam: [card("Letters", "A")] } }), G = w.G, before = J(G.masteryData.sam);
    const r = w.pkuGo("robin");
    ok(r === true && /Starting/.test(w.pkuMsg.robin), "the tap answers at once: Starting…");
    await tick(); await tick();
    ok(J(G.tx.map((t) => t[0])) === J(IDS.map((id) => "unitStudies/" + id)) && G.tx.every((t) => t[1] === "created"), "each starter unit is added once, only because it was not there", G.tx);
    ok(IDS.every((id) => w.units()[id] && w.units()[id].enrolled.robin === true && w.units()[id].kidStage.robin.stage === 1 && w.units()[id].kidStage.robin.knows === ""), "the child is in all five at stage 1, nothing marked as known");
    const paths = G.writes.map((x) => x[1]);
    const allowed = (p) => p === "mastery/robin" || p === "mastery/robin_custom_items" || /^mastery\/robin_settings\//.test(p) || IDS.some((id) => p === "unitStudies/" + id + "/kidStage/robin" || p === "unitStudies/" + id + "/enrolled/robin");
    ok(paths.length > 0 && paths.every(allowed), "every write is targeted and this child's own", paths.filter((p) => !allowed(p)));
    ok(!G.writes.some((x) => x[0] === "set" && (x[1] === "mastery/robin" || x[1] === "mastery" || /^unitStudies\/[a-z_]+$/.test(x[1]))), "never a whole-list set");
    ok(J(G.masteryData.sam) === before && !paths.some((p) => /sam/.test(p)), "the other child is untouched");
    const items = G.masteryData.robin, by = (s) => items.filter((i) => i.subject === s);
    ok(["Letters", "Numbers", "Shapes", "Colors", "Animals"].every((s) => by(s).length >= 1 && by(s).length <= 5 && by(s).every((i) => i.status === "introduction" && i.tier === "daily")), "a few new cards in each deck, all starting as new (learning)", ["Letters", "Numbers", "Shapes", "Colors", "Animals"].map((s) => by(s).length));
    ok(!items.some((i) => i.status === "active"), "no card is placed as already known");
    const info = w.info("robin");
    ok(info && info.on === true && info.units.every((u) => u.on), "the notebook now sees all five units on", info && info.units);
    const out = NB.generate("robin", { nbKidName: "Robin", kidName: "Robin", notebookTheme: null, grade: "Pre-K", weekNum: "week30", weekDates: "Nov 9–13, 2026",
      weekData: { dates: { monday: "November 9, 2026", tuesday: "November 10, 2026" }, tasks: [] }, masteryItems: items, extraPages: {} });
    const s = String(out.student).replace(/<style[\s\S]*?<\/style>/g, "");
    ok(out.prekTheme === "dino" && /Letter of the Day/.test(s) && /Number of the Day/.test(s) && /Shape &amp; Color/.test(s) && !/pks-note/.test(out.parent), "and the daily page builds with every box");
    ok(/Started Letters, Numbers, Shapes, Colors, Animals\./.test(w.pkuMsg.robin) && G.renders >= 2 && !G.unitsRendered, "the line under the button says what started; the Notebook tab is redrawn, never the Units page", w.pkuMsg.robin);
    const n = G.writes.length, t = G.tx.length;
    ok(w.pkuPlan("robin").length === 0 && w.pkuGo("robin") === false && G.writes.length === n && G.tx.length === t, "a second tap has nothing to start and writes nothing");
  }

  console.log("\n4. the other cases");
  {
    const S = boot().STARTER_UNITS, units = {}; IDS.forEach((id) => { units[id] = S[id](); });
    const w = boot({ units }), G = w.G;
    w.pkuGo("sam");
    ok(G.tx.length === 0 && IDS.every((id) => units[id].enrolled && units[id].enrolled.sam) && /Started Letters, Numbers, Shapes, Colors, Animals\./.test(w.pkuMsg.sam), "the family already has the units: none is added again, the child starts in each");
    ok(!G.writes.some((x) => /^unitStudies\/[a-z_]+$/.test(x[1])), "…and no unit record is rewritten");

    const w2 = boot({ taken: ["colors_path"] }), G2 = w2.G;
    w2.pkuGo("robin"); await tick(); await tick();
    ok(G2.tx.find((t) => t[0] === "unitStudies/colors_path")[1] === "left" && !(w2.units().colors_path) && !G2.writes.some((x) => /colors_path/.test(x[1])) && /Started Letters, Numbers, Shapes, Animals\./.test(w2.pkuMsg.robin),
      "a unit another device added first is left as theirs: not overwritten, not started this tap", w2.pkuMsg.robin);

    const w3 = boot({ dry: true }), G3 = w3.G;
    w3.pkuGo("robin"); await tick();
    ok(G3.writes.length === 0 && G3.tx.length === 0, "dry run: nothing is written");
    const w4 = boot({ mom: false }), G4 = w4.G;
    ok(w4.pkuGo("robin") === false && G4.writes.length === 0 && G4.tx.length === 0 && !G4.masteryData.robin && w4.pkuRowHtml("robin") === "", "not Mom: no button, and the tap does nothing");
    const w5 = boot({ ready: false }), G5 = w5.G;
    ok(w5.pkuGo("robin") === false && G5.writes.length === 0 && G5.tx.length === 0 && /Still loading/.test(w5.pkuMsg.robin), "cards not loaded yet: nothing is written, and it says to try again");
    const w6 = boot({ noDb: true });
    ok(w6.pkuGo("robin") === true && IDS.every((id) => w6.units()[id] && w6.units()[id].enrolled.robin), "no database (offline demo): it works in memory and throws nothing");
  }

  console.log("\n5. the button");
  {
    const w = boot(), h = w.pkuRowHtml("robin"), note = w.note("robin");
    ok(/<button onclick="pkuGo\('robin'\)"/.test(h) && /🌱 Start Robin’s first units/.test(h) && /min-height:40px/.test(h), "one button, a comfortable size");
    ok(/Letters \(big letters\), Numbers \(numbers 1 to 10\), Shapes \(basic shapes\), Colors \(color names\), Animals \(animal names\)/.test(h) && /left alone/.test(h) && /Units tab/.test(h), "it says in plain words what starts and what is left alone");
    ok(note.indexOf('<div id="nbpkstart-note">NOTE</div>') === 0 && note.indexOf(h) > 0, "it sits under the 🌱 note on the Customize card");
    ok(w.note("pat") === "", "an older child: no note, no button");
    ok(!/undefined|null|PKU|_path|stage/.test(h.replace(/<[^>]*>/g, "")), "no code names on screen");
    const S = boot().STARTER_UNITS, units = {}; IDS.forEach((id) => { units[id] = S[id](); });
    const w2 = boot({ units }); w2.pkuGo("robin");
    const h2 = w2.pkuRowHtml("robin");
    ok(!/<button/.test(h2) && /Started Letters/.test(h2), "after the tap: the button is gone and the line stays");
  }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
