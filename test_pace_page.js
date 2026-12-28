// 🎚 PACEPAGE — Mom's Day ▸ School ▸ Pace: one page for how much each child gets a day (her words 2026-12-24: "it should be in
// moms day anyway", "not to be duplicated controls", "yeah i like that" to Light / Regular / Full). Made-up children only.
// Run: node test_pace_page.js
//   1. index.html: one PACEPAGE block right after MLSUGGEST; dated, her words; no write of its own; the fixture takes it out
//   2. the chip and the page: School gets 🎚 Pace after 📊 Scores; the page draws under Mom's Day's menu; Mom only
//   3. a child's card: Light · Regular · Full by grade, the dial, the plain sentence; not set yet; no grade
//   4. a quick button is the dial's own tap: one multi-path update of that child's settings, Undo works, the other child untouched
//   5. one owner: Scores shows a line with a button to this page, never the dial; this page shows the dial
//   6. another block adds a row; not Mom; dry run
"use strict";
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/setup_survey_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // 🧭 SETUPSURVEY (2026-12-25, test_setup_survey.js) is newer and puts its door on top of this page from its own block: taken out first
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  \u2713 " + name); } else { fail++; console.log("  \u2717 " + name + (d !== undefined ? "  \u2192 " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const cut = (a, b) => HTML.slice(HTML.indexOf(a), HTML.indexOf(b) + b.length);
const A = "// PACEPAGE_START", B = "// PACEPAGE_END\n", BLK = cut(A, B);
const MLD = cut("// MLDIAL_START", "// MLDIAL_END\n");
const fnSrc = (n) => { const i = HTML.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = HTML.indexOf("{", i); k < HTML.length; k++) { if (HTML[k] === "{") d++; else if (HTML[k] === "}") { d--; if (!d) return HTML.slice(i, k + 1); } } };
const line = (start) => { const i = HTML.indexOf(start); if (i < 0) throw new Error("missing " + start); return HTML.slice(i, HTML.indexOf("\n", i)); };
const text = (h) => String(h).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");

// The dial's own block + the School menu's own lists and row + this block, with a recording database.
// kids: robin 1st grade, sam 4th, pat 7th, kit Pre-K, nog = no grade on the roster.
function boot(o) {
  o = o || {};
  const G = { writes: [], renders: 0, opened: [], masteryData: o.mastery || {}, mom: o.mom !== false, dry: !!o.dry, tab: o.tab || "moms-plan", sub: o.sub || "pace" };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData; let tab=G.tab, mpSubView=G.sub;
    const ROSTER=${J(o.roster || ["robin", "sam", "pat", "kit", "nog"])};
    const ROSTER_DEF=[{id:"robin",grade:"1"},{id:"sam",grade:"4"},{id:"pat",grade:"7"},{id:"kit",grade:"PreK"},{id:"nog"}];
    function momHere(){ return G.mom; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderAll(){ G.renders++; } const HA_LS={ setItem(){}, getItem(){ return null; } };
    function scpE(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
    function scpKidName(k){ return cap(k); } function scpKidCol(k){ return "#2B7A78"; }
    function mwBanner(t){ return '<div id="banner">'+t+'</div>'; } function mpSubnav(k){ return '<div id="menu">'+mpSchoolRow(k)+'</div>'; }
    function mpSchoolOpen(t){ G.opened.push(t); mpSubView=t; } function reCapInfo(kid){ return {cap:${o.reviews == null ? 63 : o.reviews},from:"dial"}; }
    function renderMPSchool(el){ el.innerHTML="OLD:"+mpSubView; }
    const AREA_VIEWS={scor:["school"]};
    ${line("const MP_SCHOOL=[")}
    ${line("const MP_SCHOOL_VIEWS={")}
    ${line("const MP_SCHOOL_SUBS={")}
    function pageOn(){ return true; }
    ${fnSrc("mpSchoolRow")}
    ${MLD}
    ${o.extra || ""}
    ${BLK}
    ${o.after || ""}
    return { MP_SCHOOL, MP_SCHOOL_VIEWS, MP_SCHOOL_SUBS, AREA_VIEWS, mpSchoolRow, renderMPSchool, renderMPPace, paceCardHtml, paceLevelsFor, paceLevels, paceSet, pacePick, paceOpen, pacePageOn, paceScoresLineHtml, mldDialHtml, mldDial, mldUndo, mldSet,
      kid:()=>paceKid, setKid:(k)=>{ paceKid=k; }, go:(t,s)=>{ tab=t; mpSubView=s; }, sub:()=>mpSubView };`)(G, db);
  w.G = G; return w;
}
const el = () => ({ innerHTML: "" });
const learning = (n) => Array.from({ length: n }, (_, i) => ({ id: "c" + i, subject: "Deck", prompt: "p" + i, status: "introduction", tier: "daily" }));

console.log("\n1. index.html");
{
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// MLSUGGEST_END\n" + A) > 0, "one PACEPAGE block, right after the dial's suggestions");
  ok(/2026-12-24/.test(BLK) && /it should be in moms day anyway/.test(BLK) && /moms day should have all mom settings/.test(BLK) && /yeah i like that/.test(BLK) && HTML.indexOf("\u{1F500}") < 0, "dated, with her words; no 🔀 in index.html");
  const C = code(BLK);
  ok(!/db\.ref|\.set\(|\.update\(|\.remove\(|setItem|localStorage/.test(C) && /mldSet\(kid,min,mldDial\(kid\)\.sittings\)/.test(C), "no write of its own: a quick button is the dial's own tap");
  ok(/function paceSet\(kid,min\)\{\s*if\(!kid\|\|!\(typeof momHere==="function"&&momHere\(\)\)\) return false;/.test(C) && /function renderMPPace\(el,top\)\{\s*if\(!\(typeof momHere==="function"&&momHere\(\)\)\)/.test(C) && !/alert\(|confirm\(|prompt\(/.test(C), "Mom only (the tap and the page); no dialog");
  ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(C), "no child or family named in the code");
  ok(!/overflow(-y)?:\s*(auto|scroll)/.test(C), "no scrolling box of its own, so a tap cannot jump one to the top");
  // ONEOWNER (2026-12-25, a later block with its own test) has a button to this page: taken out first, then these two checks see this block alone.
  const H1 = require("./test_fixtures/one_owner_out.js").out(require("./test_fixtures/own_more_out.js").out(HTML));   // OWNMORE (2026-12-25): the same, one block later
  const FX = require("./test_fixtures/pace_page_out.js"), OUT = FX.out(require("./test_fixtures/one_setup_out.js").out(H1));   // the one set-up has a door to this page too
  ok(!/PACEPAGE|paceSet|renderMPPace|🎚 Pace/.test(OUT) && FX.out(OUT) === OUT && /^\d{4}-\d{2}-\d{2}[a-z]?$/.test(FX.controlChain), "the fixture takes the block and the one sentence that names the page out, and is in the control chain");
  const H2 = require("./test_fixtures/page_turns_wire_out.js").out(H1);   // PAGETURNS_WIRE (2026-12-25) adds its 📄 Pages a day row the way this page asks (it wraps paceMoreRowsHtml): out first
  const outside = (H2.slice(0, H2.indexOf(A)) + H2.slice(H2.indexOf(B) + B.length)).split("\n").filter((l) => /PACEPAGE|PACE_VIEW|\b(paceKid|pacePageOn|paceTopRowsHtml|paceMoreRowsHtml|paceLevelsFor|paceLevels|paceSet|pacePick|paceOpen|paceMeans|paceKidRowHtml|paceCardHtml|renderMPPace|paceScoresLineHtml|paceDial0|paceSchoolRow0|paceSchool0)\b/.test(l));
  ok(outside.length === 0, "nothing outside the block calls into it", outside.map((l) => l.trim().slice(0, 70)));
}

console.log("\n2. the chip and the page");
{
  const w = boot();
  ok(w.MP_SCHOOL.indexOf("pace") === w.MP_SCHOOL.length - 1 && w.MP_SCHOOL_VIEWS.pace === "pace" && /minutes, cards, pages/.test(w.MP_SCHOOL_SUBS.pace) && J(w.AREA_VIEWS.pace) === J(["school"]), "Pace is one of School's pages (and goes with the School area switch)");
  const row = w.mpSchoolRow("scores"), rowP = w.mpSchoolRow("pace");
  ok((row.match(/🎚 Pace/g) || []).length === 1 && row.indexOf("🎚 Pace") > row.indexOf("📊 Scores") && /onclick="mpSchoolOpen\('pace'\)"/.test(row) && row.indexOf("🎚 Pace") < row.indexOf("</div>"), "one 🎚 Pace chip, after 📊 Scores, inside the School row");
  ok(/background:#DEF2F1">🎚 Pace/.test(rowP) && !/background:#DEF2F1">🎚 Pace/.test(row), "the chip is lit only on its own page");
  ok((w.mpSchoolRow("mastery").match(/🎚 Pace/g) || []).length === 1, "on Mastery (two rows) there is still one chip, in the first row");
  const e = el(); w.renderMPSchool(e);
  ok(/^<div id="banner">How much each kid gets a day/.test(e.innerHTML) && /id="menu"/.test(e.innerHTML) && /id="pace-kids"/.test(e.innerHTML), "the page draws under Mom's Day's banner and menu, with the child row");
  w.go("moms-plan", "scor"); const e2 = el(); w.renderMPSchool(e2);
  ok(e2.innerHTML === "OLD:scor", "every other School page is drawn as before");
  const w2 = boot({ mom: false }), e3 = el(); w2.renderMPSchool(e3);
  ok(/Mom only/.test(e3.innerHTML) && !/pace-card|paceSet/.test(e3.innerHTML), "not Mom: no card and no button");
}

console.log("\n3. a child's card");
{
  const w = boot({ mastery: { robin: learning(23) } });
  ok(J(w.paceLevelsFor(15)) === J([{ key: "light", label: "Light", min: 10 }, { key: "regular", label: "Regular", min: 15 }, { key: "full", label: "Full", min: 20 }]), "K–2: Light 10 · Regular 15 · Full 20 (the numbers she said yes to)");
  ok(J(["kit", "robin", "sam", "pat", "nog"].map((k) => w.paceLevels(k).map((x) => x.min))) === J([[7, 12, 17], [10, 15, 20], [15, 25, 35], [25, 35, 45], []]), "Pre-K 7·12·17, 3rd–4th 15·25·35, 5th up 25·35·45; no grade on the roster: no quick buttons");
  ok(w.paceLevelsFor(5)[0].min === 5 && w.paceLevelsFor(115)[2].min === 120 && w.paceLevelsFor(0).length === 0, "never under the dial's 5 or over its 120");
  const h = w.paceCardHtml("robin"), t = text(h);
  ok((h.match(/onclick="paceSet\('robin',(10|15|20)\)"/g) || []).length === 3 && /Light\s+10 min/.test(t) && /Regular\s+15 min/.test(t) && /Full\s+20 min/.test(t) && /min-height:40px/.test(h), "three quick buttons, a comfortable size");
  ok(/🎚 Minutes a day:/.test(t) && /mldStep\('robin',-1,0\)/.test(h) && /Sittings:/.test(t), "then the dial itself, with − / + and Sittings");
  ok(/Not set yet, so a drill shows every card Robin is learning, however many there are\. Tap Light, Regular or Full to set a day\./.test(t) && !/background:#2B7A78;color:#fff">(Light|Regular|Full)/.test(h), "not set yet: it says so plainly, and no button is lit");
  w.paceSet("robin", 15);
  const h2 = w.paceCardHtml("robin"), t2 = text(h2);
  ok(/background:#2B7A78;color:#fff">Regular/.test(h2) && !/background:#2B7A78;color:#fff">(Light|Full)/.test(h2), "after a tap the button for that number is the lit one");
  ok(/A drill shows up to 13 cards Robin is still learning, and a day brings up to 63 cards back for a check\. Anything over that waits its turn on the next days\./.test(t2), "the plain sentence: 13 learning cards a drill for 23 being learned, and the reviews a day", t2.slice(-420));
  ok(/↩ Undo/.test(t2) && /Learning cards a drill — → 13/.test(t2), "the dial's own “what moved” line and ↩ Undo are on the card");
  const hn = w.paceCardHtml("nog");
  ok(!/paceSet\(/.test(hn) && /Tap \+ on the dial to set a day\./.test(text(hn)) && /mldStep\('nog',1,0\)/.test(hn), "a child with no grade: the dial alone, and the line says to tap +");
  ok(!/undefined|null|NaN|pace[A-Z]|mld[A-Z]/.test(text(h) + text(h2) + text(hn)), "no code names on screen");
  const e = el(); w.renderMPSchool(e);
  ok((e.innerHTML.match(/class="pace-card"/g) || []).length === 5 && />All<\/button>/.test(e.innerHTML), "All: one card for each child on the roster");
  w.pacePick("sam"); const e2 = el(); w.renderMPSchool(e2);
  ok(w.G.renders >= 1 && (e2.innerHTML.match(/class="pace-card"/g) || []).length === 1 && /data-kid="sam"/.test(e2.innerHTML), "a child's chip shows that child only (kept in memory, nothing written)", w.G.writes.length);
  w.setKid("gone"); const e3 = el(); w.renderMPSchool(e3);
  ok(w.kid() === "all" && (e3.innerHTML.match(/class="pace-card"/g) || []).length === 5, "a child no longer on the roster falls back to All");
  const w1 = boot({ roster: ["robin"] }), e4 = el(); w1.renderMPSchool(e4);
  ok(w1.kid() === "robin" && !/>All<\/button>/.test(e4.innerHTML) && (e4.innerHTML.match(/class="pace-card"/g) || []).length === 1, "a family with one child: no All chip");
}

console.log("\n4. a quick button is the dial's own tap");
{
  const w = boot({ mastery: { robin: learning(23), sam: learning(4), sam_settings: { load: { budgetMin: 25, sittings: 2 }, max_learn_per_drill: 9 } } }), G = w.G;
  const before = J(G.masteryData.sam_settings);
  const r = w.paceSet("robin", 10);
  const st = G.masteryData.robin_settings;
  ok(r && st.load.budgetMin === 10 && st.load.sittings === 1 && st.max_learn_per_drill === 9, "Light for a 1st grader: 10 minutes, one sitting, 9 learning cards a drill", [st.load.budgetMin, st.max_learn_per_drill]);
  ok(G.writes.length === 1 && G.writes[0][0] === "update" && G.writes[0][1] === "" && Object.keys(G.writes[0][2]).every((p) => /^mastery\/robin_settings\//.test(p)), "ONE multi-path update, only that child's own settings", G.writes.map((x) => [x[0], x[1], Object.keys(x[2])]));
  ok(J(G.masteryData.sam_settings) === before, "the other child is untouched");
  ok(G.renders === 1, "the page is redrawn once, through renderAll (which keeps the page's place)");
  w.paceSet("robin", 20);
  ok(G.masteryData.robin_settings.load.budgetMin === 20 && G.masteryData.robin_settings.max_learn_per_drill === 18 && G.writes.length === 2, "Full: 20 minutes, more cards");
  w.mldUndo("robin");
  ok(G.masteryData.robin_settings.load.budgetMin === 10 && G.masteryData.robin_settings.max_learn_per_drill === 9, "↩ Undo puts the last tap back, as on the dial");
  w.paceSet("sam", 35);
  ok(G.masteryData.sam_settings.load.budgetMin === 35 && G.masteryData.sam_settings.load.sittings === 2, "a child with two sittings keeps them: only the minutes move");
  const n = G.writes.length;
  ok(w.paceSet("sam", 35) === false && G.writes.length === n, "tapping the button that is already lit writes nothing");
  ok(w.paceSet("", 15) === false && G.writes.length === n, "no child: nothing");
}

console.log("\n5. one owner");
{
  const w = boot({ tab: "moms-plan", sub: "scor", mastery: { robin_settings: { load: { budgetMin: 15, sittings: 1 } } } });
  const s = w.mldDialHtml("robin"), t = text(s);
  ok(w.pacePageOn() === false && /🎚 Minutes a day: 15 · 1 sitting/.test(t) && /Change on 🎚 Pace/.test(t) && /onclick="paceOpen\('robin'\)"/.test(s), "on 📊 Scores: the number and one button to the Pace page", t);
  ok(!/mldStep\(|mldUndo\(|paceSet\(/.test(s) && (s.match(/<button/g) || []).length === 1, "…and no control: no − / +, no Undo, no quick button");
  ok(/not set yet/.test(text(w.mldDialHtml("sam"))), "a child with no Minutes a day: the line says not set yet");
  w.paceOpen("robin");
  ok(J(w.G.opened) === J(["pace"]) && w.kid() === "robin", "the button opens School ▸ Pace on that child");
  w.go("moms-plan", "pace");
  const p = w.mldDialHtml("robin");
  ok(w.pacePageOn() === true && /mldStep\('robin',-1,0\)/.test(p) && !/Change on 🎚 Pace/.test(p), "on the Pace page the dial itself is drawn");
  w.go("mastery", "pace");
  ok(w.pacePageOn() === false && /Change on 🎚 Pace/.test(w.mldDialHtml("robin")), "any page outside Mom's Day gets the line too, never the dial");
}

console.log("\n6. the other cases");
{
  const w = boot({ after: `const t0=paceTopRowsHtml; paceTopRowsHtml=function(kid){ return '<div id="top-'+kid+'">TOP</div>'+t0(kid); };
    const m0=paceMoreRowsHtml; paceMoreRowsHtml=function(kid){ return '<div id="more-'+kid+'">MORE</div>'+m0(kid); };` });
  const h = w.paceCardHtml("robin");
  ok(h.indexOf('id="top-robin"') > 0 && h.indexOf('id="top-robin"') < h.indexOf("How much each day") && h.indexOf('id="more-robin"') > h.indexOf("pace-means"), "another block's row: above the child's lines, or below them");
  const wp = boot({ after: `const m1=paceMoreRowsHtml; paceMoreRowsHtml=function(kid){ return m1(kid)+'<div id="pages-row">PAGES '+kid+'</div>'; };` });
  const hp = wp.paceCardHtml("robin");
  ok(hp.indexOf("PAGES robin") > hp.indexOf("pace-means") && !/ptw[A-Z]|PTW_/.test(BLK), "the notebook's pages-a-day row joins by that hook from its own block: this block names nothing of it");
  const wt = boot({ after: `paceMoreRowsHtml=function(kid){ throw new Error("x"); };` });
  ok(/How much each day/.test(wt.paceCardHtml("robin")), "a row that throws does not take the card down");
  const w2 = boot({ mom: false });
  ok(w2.paceSet("robin", 15) === false && w2.G.writes.length === 0 && !w2.G.masteryData.robin_settings, "not Mom: a tap does nothing");
  const w3 = boot({ dry: true });
  w3.paceSet("robin", 15);
  ok(w3.G.writes.length === 0, "dry run: nothing reaches the database");
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
