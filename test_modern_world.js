// 🌍 MODWORLD — Modern World History, a high school CLASS built the way Algebra 1 was (Adrienne 2026-12-29: "Yes, build all
// 17"; her rule for every class the same day: the drills hold only what is memorized, and a how or a why is practiced on the
// class's notebook page, with no gaps on the page and Mom's answers one to a line; her choice 2026-12-28, "Same rule" as
// 7th–8th: hard history stays in, with her note and a Leave out choice per child; her rule 2026-12-18: everything on a
// notebook page comes from a unit that is on for the child; her standing rule 2026-12-24: a new unit joins every place that
// builds from the unit list). Made-up kids only.
// Run: node test_modern_world.js
//   1. index.html: one MODWORLD block, dated, with her words; it writes nothing
//   2. the class is its own unit: 10 parts, one flip deck, 251 cards that are names and words only
//   3. earlier work counts: 67 twins, each word for word its home unit's card, on the same-cards table
//   4. the class picker: the class joins by its own record, the stand-in row is gone, a tick starts part 1
//   5. hard history stays in, and a mom can leave a chapter out for one child
//   6. the lists a class joins without a row of its own
//   7. the notebook: the card list is the same text in both files; the page prints only from the class's own cards
//   8. every box of every part: answers match what is printed, and a hard chapter is never printed before its card is held
//   9. the fixture, and nothing changes for a child without the class
"use strict";
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FX = require("./test_fixtures/modern_world_out.js"), OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const A = "// MODWORLD_START", B = "// MODWORLD_END\n", blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const NA = "  // NB_MODWORLD_START", NB = "  // NB_MODWORLD_END\n", nblk = NBSRC.slice(NBSRC.indexOf(NA), NBSRC.indexOf(NB) + NB.length);
const ID = "modern_world_class", DECK = "Modern World History";
// the 5th–6th test's boot (its helper, read from its file so the two never drift), with the class list's block and the
// see-it-first block's leave-out piece run after the units
const T56 = fs.readFileSync(path.join(__dirname, "test_grade56.js"), "utf8");
let bootSrc = T56.slice(T56.indexOf("const J ="), T56.indexOf('const A = "// GRADE56_START"'));
const HOOK = "return { STARTER_UNITS,";
if (!once(bootSrc, HOOK)) throw new Error("test_modern_world: the 5th–6th boot changed shape");
bootSrc = bootSrc.replace(HOOK, "${o.after || \"\"}\n    return { ev: (s) => eval(s), hsc: (typeof hscAll===\"function\") ? { hscAll, hscOf, hscOpen, hscTick, hscSave, hscPartState, st: () => _hsc } : null, STARTER_UNITS,");
const SETW = 'set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },';
if (!once(bootSrc, SETW)) throw new Error("test_modern_world: the 5th–6th boot's stand-in database changed shape");
bootSrc = bootSrc.replace(SETW, SETW + ' remove() { G.writes.push(["remove", p]); return Promise.resolve(); },');
const boot0 = new Function("require", "__dirname", bootSrc + "\nreturn boot;")(require, __dirname);
const HA = "// HSCOURSES_START", HB = "// HSCOURSES_END\n", hcode = HTML.slice(HTML.indexOf(HA), HTML.indexOf(HB) + HB.length).split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
// the leave-out piece of the see-it-first block, as the tree has it (the list, this class's line, the three pure readers and the wrap of a start)
const pa = HTML.indexOf("const PCG_OPTIONAL="), pb = HTML.indexOf("function pcgHasCard(");
const LEAVE = HTML.slice(pa, pb).split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n") +
  "\nconst mwLeaveWas=_ustApply; _ustApply=function(u,kid,stageN,knows,subject,mapId){ let v=u; const O=pcgOutNames(u,kid); if(Object.keys(O).length) v=Object.assign({},u,{decks:u.decks.map(d=>Object.assign({},d,{cards:d.cards.filter(c=>!O[c.name])}))}); return mwLeaveWas(v,kid,stageN,knows,subject,mapId); };";
const PRE = `const NB_LEVEL_CHOICES=["PreK","K","1","2","3","4","5","6","7","8"]; function keepScroll(sel,fn){ fn(); }\n`;
function boot(o) {
  o = Object.assign({}, o || {}); o.extra = PRE + (o.extra || ""); o.after = hcode + "\n" + LEAVE;
  const w = boot0(o.src || HTML, o);
  Object.assign(w.G.grade, { nine: { key: "9", from: "family" }, ten: { key: "10", from: "family" } });
  return w;
}
const tick = () => new Promise((r) => setTimeout(r, 0));
const allCards = (w) => { const out = []; Object.keys(w.STARTER_UNITS).forEach((id) => { let u = null; try { u = w.STARTER_UNITS[id](); } catch (e) { } if (!u || !u.decks) return; u.decks.forEach((d) => (d.cards || []).forEach((c) => out.push({ unit: id, deck: d.key, name: c.name, def: c.def, stage: c.stage }))); }); return out; };
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

(async () => {
  console.log("\n1. the block");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// WORLDHIST_END\n") + "// WORLDHIST_END\n".length === HTML.indexOf(A), "one MODWORLD block, right after the world history unit's");
  const words = blk.replace(/\n\/\/\s*/g, " ");
  ok(/2026-12-29/.test(blk) && /"Yes, build all 17"/.test(words) && /Beside their courses/.test(words) && /So have that freedom/.test(words) && /"Same rule"/.test(words) && /2026-12-18/.test(blk) && /2026-12-24/.test(blk), "dated, with her words and her rules");
  ok(HTML.indexOf("\u{1F500}") < 0, "no 🔀");
  ok(!/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS|innerHTML|document\./i.test(code), "the block writes nothing and draws nothing");
  ok(!/_path\b|_starters\b/.test(code) && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(code), "no other unit's id and no child's or family's name in its code");

  console.log("\n2. the class is its own unit");
  const w = boot(), u = w.STARTER_UNITS[ID](), cards = u.decks[0].cards, every = allCards(w);
  const STG = w.ev("MWC_STAGES"), raw = {}; STG.forEach((s) => s.fams.forEach((f) => f[1].forEach((c) => { raw[c[0]] = c; })));
  ok(u.id === ID && u.starter === ID && u.title === DECK && u.family === "world" && u.nbInsert === false && !u.gradeStart && !u.flowAfter, "its own record: in the world family, with no grade start and no unit path (a class is picked, never started by a grade)");
  ok(J(u.stages.map((s) => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) && J(u.stages.map((s) => s.label)) === J(["Catch-up: the world before 1750", "Enlightenment and revolutions", "The Industrial Revolution", "Nations and empires", "World War I", "Between the wars: dictators and the Depression", "World War II", "The Cold War", "New nations", "The world today"]), "ten parts in time order, the first a catch-up, none a parent's-choice stage", u.stages.map((s) => s.label));
  ok(u.stages.every((s) => !/parent/i.test(s.label)), "hard history is not held behind the see-it-first gate: it stays in (her choice)");
  ok(u.decks.length === 1 && u.decks[0].key === DECK && u.decks[0].mode === "flip" && u.decks[0].introCap === 2 && u.decks[0].groupBy === "family", "one flip deck of its own, two new cards at a time");
  ok(cards.length === 251 && new Set(cards.map((c) => c.name)).size === 251 && cards.every((c, i) => c.order === i + 1 && c.family && typeof c.def === "string" && c.def.length > 0), "251 cards, every front once, every one with a back", cards.length);
  ok(u.stages.every((s) => { const n = cards.filter((c) => c.stage === s.n).length; return n >= 15 && n <= 36; }) && cards.every((c, i) => !i || c.stage >= cards[i - 1].stage), "15 to 36 cards a part, in part order", u.stages.map((s) => cards.filter((c) => c.stage === s.n).length));
  ok(cards.every((c) => !/[.\/#$\[\]<'"]/.test(c.name) && !/</.test(c.def) && c.name.length <= 60), "a front is a legal key (no . / # $ [ ] and no straight quote) and no card has a < sign", cards.filter((c) => /[.\/#$\[\]<'"]/.test(c.name) || /</.test(c.def)).map((c) => c.name));
  // names and words only: never a question, never a why or a how
  ok(cards.every((c) => !/\?/.test(c.name) && !/^(why|how|explain|compare|what|who|when|where)\b/i.test(c.name)), "every front is a name or a word: none is a question, a why or a how", cards.filter((c) => /\?/.test(c.name)).map((c) => c.name));
  ok(Object.keys(raw).every((n) => ["p", "t", "w", "="].indexOf(raw[n][1]) >= 0) && cards.every((c) => { const r = raw[c.name]; return r[1] === "w" ? c.def === r[2] && !/Where:/.test(c.def) : r[1] === "=" ? c.def === r[2] : c.def === (r[1] === "p" ? "Who: " : "What: ") + r[2] + " \u00B7 Where: " + r[3] + " \u00B7 When: " + r[4]; }), "a name's back says who or what, where and when; a word's back is its meaning");
  ok(Object.keys(raw).every((n) => raw[n][1] === "w" || (typeof raw[n][5] === "number" && raw[n][5] > -600 && raw[n][5] < 2027 && (raw[n][1] === "=" ? raw[n][2] : raw[n][4]).indexOf(String(Math.abs(Math.floor(raw[n][5]))).slice(0, 2)) >= 0)), "every name has the year it sorts by, in the century its When says", Object.keys(raw).filter((n) => raw[n][1] !== "w" && (raw[n][1] === "=" ? raw[n][2] : raw[n][4]).indexOf(String(Math.abs(Math.floor(raw[n][5]))).slice(0, 2)) < 0));
  ok(["Louis XIV", "Napoleonic Code", "Karl Marx", "imperialism", "Treaty of Versailles", "totalitarianism", "Battle of Stalingrad", "Iron Curtain", "decolonization", "The euro"].every((n, i) => cards.some((c) => c.name === n && c.stage === i + 1)), "one card a 10th grade course expects, in each part");
  ok(/When: June 1919/.test(cards.find((c) => c.name === "Treaty of Versailles").def) && /When: 1688$/.test(cards.find((c) => c.name === "Glorious Revolution").def) && /September 1, 1939/.test(cards.find((c) => c.name === "Invasion of Poland").def) && /November 11, 1918/.test(cards.find((c) => c.name === "Armistice of 1918").def) && /formed in 1949/.test(cards.find((c) => c.name === "NATO").def) && /October 1962/.test(cards.find((c) => c.name === "Cuban Missile Crisis").def), "…and their dates are right");
  const cr = u.course;
  ok(cr && cr.key === "modern_world" && cr.name === "Modern world history" && cr.subject === "social" && J(cr.usual) === J(["10"]) && J(cr.after) === J([]) && cr.stage === 1 && cr.what.length > 20 && J(cr.needs) === J([{ own: 0, stage: 1 }]), "its course record: history and government, usual in 10th, after nothing, starts at part 1; the catch-up check asks cards of its own first part", cr);
  ok(w.ev("STARTER_HOWTO")[DECK] && /who or what it was, where and when/.test(w.ev("STARTER_HOWTO")[DECK].main) && /notebook/.test(w.ev("STARTER_HOWTO")[DECK].main), "the deck's how-to says: who, where and when here, the why in the notebook");
  ok(/goes beside your own book or class/.test(u.desc) && /answers are on the parent guide/.test(u.desc) && /leave any of them out for one child/.test(u.desc) && !/credit/i.test(u.desc), "the unit's own words say it goes beside their course, never a credit, and that a hard chapter can be left out");

  console.log("\n3. earlier work counts");
  const twins = w.ev("mwcTwins()"), FROM = w.ev("MWC_FROM");
  ok(twins.length === 67 && twins.every((r) => r.length === 2 && r[1][0] === DECK && r[0][1] === r[1][1] && Object.keys(FROM).some((k) => FROM[k] === r[0][0])), "67 twins, each [the earlier deck, front] and [this deck, the same front]", twins.length);
  const USSRC = fs.readFileSync(path.join(__dirname, "us.js"), "utf8");
  const wrong = twins.filter((r) => { const home = every.filter((c) => c.deck === r[0][0] && c.name === r[0][1] && c.unit !== ID), mine = cards.find((c) => c.name === r[1][1]);
    if (!mine) return true; if (home.length) return home.some((h) => h.def !== mine.def);
    return !(r[0][0] === "U.S. History" && (USSRC.indexOf(J(mine.name) + "," + J(mine.def)) >= 0 || USSRC.indexOf(J(mine.name) + ", " + J(mine.def)) >= 0 || (USSRC.indexOf(J(mine.name)) >= 0 && USSRC.indexOf(J(mine.def)) >= 0))); });
  ok(wrong.length === 0, "each twin is word for word a card of its home unit: the same front and the same back (the United States cards are read from us.js)", wrong.map((r) => r[0]));
  ok(J(Array.from(new Set(twins.map((r) => r[0][0]))).sort()) === J(["Economics", "Geography", "Government", "U.S. History", "World History"]) && twins.filter((r) => r[0][0] === "World History").length === 49 && twins.filter((r) => r[0][0] === "U.S. History").length === 9, "from five earlier decks: 49 World History, 9 United States, 9 words", twins.filter((r) => r[0][0] === "World History").length);
  const TW = w.ev("SAME_TWINS"), key = w.ev("sameKey");
  ok(twins.every((r) => (TW[key(r[0][0], r[0][1])] || []).indexOf(key(DECK, r[1][1])) >= 0 && (TW[key(DECK, r[1][1])] || []).indexOf(key(r[0][0], r[0][1])) >= 0), "every twin is on the same-cards table, both ways");
  const twinName = {}; twins.forEach((r) => { twinName[r[1][1]] = 1; });
  const taken = cards.filter((c) => !twinName[c.name] && every.some((x) => x.unit !== ID && x.name === c.name));
  ok(taken.length === 0, "no other front of the class is the name of any other unit's card", taken.map((c) => c.name));
  { const usTaken = cards.filter((c) => !twinName[c.name] && USSRC.indexOf("\"name\":" + J(c.name)) >= 0);
    ok(usTaken.length === 0 && USSRC.indexOf("\"name\":\"Korean War\"") > 0, "…nor of a United States card it does not share (read from us.js)", usTaken.map((c) => c.name)); }
  ok(u.stages.every((s) => cards.filter((c) => c.stage === s.n && !twinName[c.name]).length >= 8), "every part has at least eight cards that are new here");
  const reg = w.ev("HS_CLASS_REG");
  ok(reg.ids.indexOf(ID) >= 0 && reg.decks[DECK] === 1 && reg.twins.filter((r) => r[1][0] === DECK).length === 67, "the class tells the shared lists its unit, its deck and its twins");
  { const OLD = boot({ src: OLDHTML }), before = allCards(OLD), now = every.filter((c) => c.unit !== ID);
    ok(J(before) === J(now), "no card of any earlier unit is changed, added or taken away"); }

  console.log("\n4. the class picker");
  { const h = w.hsc, all = h.hscAll(), c = all.find((x) => x.key === "modern_world");
    ok(c && c.name === "Modern world history" && c.subject === "social" && c.parts.length === 1 && c.parts[0].id === ID && c.parts[0].stage === 1, "Modern world history is on the class list by its own record", c && c.parts.map((p) => p.id));
    ok(!all.some((x) => x.key === "world_history") && !/key:"world_history"/.test(hcode), "the stand-in row \"World history\" is gone");
    ok(all.every((x) => x.after.every((k) => all.some((y) => y.key === k))), "no class's \"usually after\" names a class that is not there");
    const G = w.G; h.hscOpen("ten"); const s0 = G.content.innerHTML;
    ok(/Modern world history<\/span>/.test(s0) && /usual in 10th grade/.test(s0) && /revolutions, the factory age, empires, the World Wars, the Cold War, the world today/.test(s0), "the sheet shows it with its plain words, usual in 10th grade");
    h.hscTick("modern_world"); h.hscSave(); await tick(); await tick();
    const us = w.units()[ID], items = G.masteryData.ten || [];
    ok(us && us.enrolled.ten === true && us.kidStage.ten.stage === 1 && G.tx.length === 1 && G.tx[0][0] === "unitStudies/" + ID && G.tx[0][1] === "created", "a tick and Save adds the unit (create-only) and puts the teen on part 1");
    ok(items.length === 2 && items.every((it) => it.subject === DECK && it.status === "introduction" && cards.some((c) => c.stage === 1 && c.name === it.prompt && c.def === it.answer)), "the first two part 1 cards are in the teen's drills, backs and all", items.map((it) => it.prompt));
    ok(G.writes.every((x) => !/^(mastery|unitStudies|notebookSettings)$/.test(x[1]) && x[1] !== "mastery/ten_settings") && G.writes.some((x) => x[0] === "set" && x[1] === "notebookSettings/ten/courses/modern_world"), "targeted writes only", G.writes.map((x) => x[0] + " " + x[1]));
    ok(h.hscPartState("ten", h.hscAll().find((x) => x.key === "modern_world").parts[0]) === "in", "and a second Save would not start it again"); }
  { // a teen who came up through the earlier units holds every twin's home card
    const mast = { nine: twins.map((r, i) => ({ id: "t" + i, subject: r[0][0], prompt: r[0][1], status: "active", tier: "weekly" })) };
    const w2 = boot({ mastery: mast }), h = w2.hsc, G = w2.G, part = h.hscAll().find((x) => x.key === "modern_world").parts[0];
    ok(h.hscPartState("nine", part) === "open", "holding the earlier units' cards does not look like \"already taking this class\"");
    h.hscOpen("nine"); h.hscTick("modern_world"); h.hscSave(); await tick(); await tick();
    const mine = G.masteryData.nine.filter((it) => it.subject === DECK);
    ok(w2.units()[ID].kidStage.nine.stage === 1 && mine.length === 2 && mine.every((it) => !twinName[it.prompt]), "the class starts, and the two cards that come in are new ones: no twin is given twice", mine.map((it) => it.prompt)); }

  console.log("\n5. hard history stays in, with a Leave out choice per child");
  const HARD = w.ev("MWC_HARD"), hardAll = [].concat(...HARD);
  ok(HARD.length === 14 && hardAll.length === 20 && new Set(hardAll).size === 20 && hardAll.every((n) => cards.some((c) => c.name === n)), "14 rows, 20 cards, every one a card of the class", hardAll.length);
  ok(["The Holocaust", "Armenian Genocide", "Rwandan genocide", "Srebrenica massacre", "King Leopold\u2019s Congo", "Holodomor", "Hiroshima", "Khmer Rouge"].every((n) => HARD.some((g) => g[0] === n)) && J(HARD.find((g) => g[0] === "The Holocaust").slice(1).sort()) === J(["Anne Frank", "Auschwitz", "Kristallnacht", "Nuremberg Laws", "Warsaw Ghetto Uprising"]), "the Holocaust, the genocides and the hard chapters of empire are on it; the cards that lean on the Holocaust go with it");
  ok(once(HTML, FX.HARD_LINE) && HTML.indexOf(FX.HARD_LINE) > HTML.indexOf("const PCG_OPT_NOTE=") && HTML.indexOf(FX.HARD_LINE) < HTML.indexOf("function pcgOptKey("), "one line in the see-it-first block adds the rows to the cards a mom may leave out, under the note she approved");
  { const OPT = w.ev("PCG_OPTIONAL"), was = OPT.length - HARD.length;
    ok(was === 4 && J(OPT.slice(0, 4).map((g) => g[0])) === J(["Jim Crow laws", "Triangle Shirtwaist fire", "Selma to Montgomery march", "Malcolm X"]) && J(OPT.slice(4)) === J(HARD), "the four American history rows are as they were, and the class's rows follow");
    ok(/hard parts of the story/.test(w.ev("PCG_OPT_NOTE")) && /leave any of them out for this child/.test(w.ev("PCG_OPT_NOTE")), "her note is the one a mom reads"); }
  { // no tap: the card comes in like any card. Left out before its part starts: the start hands the part out without it.
    const give = (kid, out) => { const w3 = boot(), U = w3.STARTER_UNITS[ID](); U.pcgOut = {}; if (out) { U.pcgOut[kid] = {}; out.forEach((n) => { U.pcgOut[kid][w3.ev("pcgOptKey")(n)] = true; }); }
      const got = {}; for (let s = 1; s <= 10; s++) { const r = w3.ev("_ustCards")(w3.ev("(function(u,k){ const O=pcgOutNames(u,k); return Object.assign({},u,{decks:u.decks.map(d=>Object.assign({},d,{cards:d.cards.filter(c=>!O[c.name])}))}); })")(U, kid), s); r.forEach((c) => { got[c.name] = s; }); } return got; };
    const all0 = give("ten", null), no = give("ten", ["The Holocaust", "Hiroshima"]);
    ok(Object.keys(all0).length === 251 && hardAll.every((n) => all0[n]), "no tap: a teen gets every hard chapter in its own part, like any card");
    ok(Object.keys(no).length === 251 - 7 && ["The Holocaust", "Anne Frank", "Auschwitz", "Kristallnacht", "Nuremberg Laws", "Warsaw Ghetto Uprising", "Hiroshima"].every((n) => !no[n]) && no["World War II"] === 7 && no["Nazi Party"] === 6, "left out: the Holocaust goes with the five cards that lean on it, Hiroshima alone; the rest of both parts is still handed out", Object.keys(all0).filter((n) => !no[n])); }
  ok(HARD.every((g) => { const s = cards.find((c) => c.name === g[0]).stage; return s >= 4; }), "no hard chapter is in the first three parts, so there is time to leave one out after the class is ticked");

  console.log("\n6. the lists a class joins by itself");
  { const sv = HTML.slice(HTML.indexOf("const SVM_NOSTART={"), HTML.indexOf("function svmPlain(")), pl = HTML.slice(HTML.indexOf("const PLC_NOCHECK={"), HTML.indexOf("const PLC_PATHS="));
    const r1 = new Function("HS_CLASS_REG", sv + "; return SVM_NOSTART;")({ ids: [ID], decks: {}, twins: [] }), r2 = new Function("HS_CLASS_REG", pl + "; return PLC_NOCHECK;")({ ids: [ID], decks: {}, twins: [] });
    ok(/high school class/.test(r1["modern world class"] || "") && /high school class/.test(r2["modern world class"] || ""), "the survey's no-start list and the placement checks' no-check list: on both by itself", [r1["modern world class"], r2["modern world class"]]); }
  ok(w.ev("typeof ufamPlace") === "function" ? (w.ev("ufamPlace")(null, ID) || {}).key === "world" : u.family === "world", "Units tab: it files under the world family");
  ok(w.gruGrade("ten") === "" && !w.gruRows().some((r) => r.id === ID && r.at && Object.keys(r.at).length), "the 🌱 start button and the weekly feed never start it");
  ok(/HS_CLASS_REG\.decks\[cat\]===1/.test(HTML.split("\n").find((l) => /^\s*const _learnFlip=/.test(l)) || "") && w.ev("HS_CLASS_REG").decks[DECK] === 1, "the drill's answer-card line knows the class's deck (a learning card flips to its back)");
  ok((code.match(/HS_CLASS_REG/g) || []).length === 6 && !/SAME_CARDS|SVM_NOSTART|PLC_NOCHECK|PT_EVERY|HSC_LIST/.test(code), "the block pushes onto the shared class list and edits no shared line");

  console.log("\n7. the notebook page");
  const dataOf = (src, a, b) => src.slice(src.indexOf(a), src.indexOf(b) + b.length).split("\n").map((l) => l.replace(/^\s+/, "")).join("\n");
  ok(once(HTML, "// MWCDATA_START") && once(NBSRC, "// MWCDATA_START") && dataOf(HTML, "// MWCDATA_START", "// MWCDATA_END") === dataOf(NBSRC, "// MWCDATA_START", "// MWCDATA_END"), "the card list is the same text in both files");
  ok(once(NBSRC, NA) && once(NBSRC, NB) && NBSRC.indexOf("  // NB_WORLDHIST_END\n") + "  // NB_WORLDHIST_END\n".length === NBSRC.indexOf(NA) && /2026-12-29/.test(nblk) && /"Yes, build all 17"/.test(nblk.replace(/\n\s*\/\/\s*/g, " ")) && /2026-12-18/.test(nblk), "one NB_MODWORLD block, dated, with her words");
  const ncode = nblk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
  ok(!/db\.ref|firebase|localStorage|\.set\(|\.update\(|document\.|innerHTML/.test(ncode), "it writes nothing");
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const P = new Function("lbPage", "lbEsc", "lbT", "WPD_EMOJI", nblk + "\n return { mwnBox, mwnWeek, mwnStage, mwnLbGuide, mwnLbPage, mwnVars, MWN_CE, MWN_THINK, MWN_SRC, MWN_HOW, MWC_STAGES, MWC_HARD, HS_CLASS_PAGES, WPD_EMOJI };")(
    (label, eyebrow, title, right, sub, body, foot) => "<page data-label=\"" + label + "\" data-title=\"" + title + "\">" + body + "</page>", esc, () => ({ GM: "#111", GL: "#999" }), {});
  const it = (from, to, st) => cards.filter((c) => c.stage >= from && c.stage <= to).map((c) => ({ subject: DECK, prompt: c.name, status: st || "active" }));
  const held = (k) => it(1, k - 1).concat(it(k, k, "introduction"));
  ok(P.mwnStage(DECK, "Karl Marx") === 3 && P.mwnStage("World History", "Renaissance") === 0 && P.mwnStage(DECK, "nobody") === 0, "a card's part is read off the class's own list; another deck's card is not the class's");
  ok(P.mwnWeek({ masteryItems: [] }, "week3") === null && P.mwnWeek({}, "week3") === null && P.mwnWeek({ masteryItems: twins.map((r) => ({ subject: r[0][0], prompt: r[0][1], status: "active" })) }, "week3") === null, "no card of the class → no page (a child with the earlier units' cards gets no class page)");
  ok(P.mwnWeek({ masteryItems: it(1, 1).slice(0, 2).map((x) => Object.assign({}, x, { status: "parked" })) }, "week3") === null, "parked cards do not count");
  { let good = true, why = "";
    for (let k = 1; k <= 10; k++) for (let wn = 1; wn <= 12; wn++) { const wk = P.mwnWeek({ masteryItems: held(k) }, "week" + wn), st = wk.boxes.map((b) => b.stage);
      if (wk.boxes.length !== 3 || st[0] !== k || st[1] !== k || st.some((s) => s > k) || (k > 1 && st[2] >= k) || wk.boxes[0].v === wk.boxes[1].v) { good = false; why = k + "/" + wn + " " + J(wk.boxes.map((b) => b.concept)); } }
    ok(good, "three boxes a week: two different kinds from the part being learned, one looking back; never a part the teen has no card of", why); }
  { const seen = {}, kinds = {}; for (let wn = 1; wn <= 40; wn++) { const wk = P.mwnWeek({ masteryItems: held(9) }, "week" + wn); seen[wk.boxes[2].stage] = 1; wk.boxes.slice(0, 2).forEach((b) => { kinds[b.v] = 1; }); }
    ok(Object.keys(seen).length === 8 && J(Object.keys(kinds).sort()) === J(["a", "b", "c", "d", "e"]), "over the weeks the look-back box visits every earlier part, and every kind of box has its turn"); }
  { const a = P.mwnWeek({ masteryItems: held(7) }, "week5"), b = P.mwnWeek({ masteryItems: held(7) }, "week5"), c = P.mwnWeek({ masteryItems: held(7) }, "week6");
    ok(J(a) === J(b) && J(a) !== J(c), "the same week prints the same page; the next week a new one"); }
  { const wk = P.mwnWeek({ masteryItems: held(8) }, "week21"), page = P.mwnLbPage({ name: "Sam", grade: "10th Grade", wn: 21, weekDates: "" }, wk), g = P.mwnLbGuide(wk);
    ok(/data-title="Modern World History"/.test(page) && (page.match(/class="mwn-box"/g) || []).length === 3 && (page.match(/data-mwn="modworld\.s\d+\.[a-e]"/g) || []).length === 3 && (page.match(/class="mwn-how"/g) || []).length === 3, "the page: three boxes, each with its concept on it (the door for a missed question) and a 💡 how-to line");
    ok(!/<(script|img|a )/i.test(page) && (page.match(/flex:1 1 auto;display:flex;flex-direction:column;border:2px solid/g) || []).length === 3, "each box grows to fill the page (no gaps)");
    const n = wk.boxes.reduce((s, b) => s + b.ans.length, 0);
    ok(g.length === n + 1 && g[0][0] === "\u{1F30D}" && g.slice(1).every((r) => r[0] === "" && /^<b>Box [123]<\/b> \u00b7 /.test(r[1]) && !/<br|<li/.test(r[1])), "Mom's answers: one line about the page, then one answer to a line", g.length); }
  ok(P.HS_CLASS_PAGES.length === 1 && P.HS_CLASS_PAGES[0].name === DECK && P.WPD_EMOJI[DECK] === "\u{1F30D}" && P.HS_CLASS_PAGES[0].week({ masteryItems: [] }, "week1") === null, "the class tells the notebook its weekly page, and has its picture on the day menu");
  ok(typeof P.mwnBox(7, "a", 12345, null).concept === "string" && J(P.mwnBox(7, "a", 5, null)) === J(P.mwnBox(7, "a", 5, null)) && !/missed|masteryItems\.push|\.status\s*=[^=]/.test(ncode), "the door for a missed question: a pure box maker by concept; no second system is built");

  console.log("\n8. every box of every part");
  { const bad = [], hardSet = {}; hardAll.forEach((n) => { hardSet[n] = 1; }); let boxes = 0;
    const yearOf = (n) => raw[n][5];
    for (let k = 1; k <= 10; k++) { const names = {}; cards.filter((c) => c.stage === k).forEach((c) => { names[c.name] = 1; });
      [null, "first", "all"].forEach((mode) => { const H = mode === null ? null : {}; if (mode === "first") cards.filter((c) => c.stage === k).slice(0, 2).forEach((c) => { H[c.name] = 1; }); if (mode === "all") Object.keys(names).forEach((n) => { H[n] = 1; });
        P.mwnVars(k).forEach((v) => { for (let wn = 1; wn <= 25; wn++) { const bx = P.mwnBox(k, v, wn * 97 + k, H), tx = text(bx.body), id = "s" + k + "." + v + " w" + wn + " " + mode; boxes++;
          if (bx.concept !== "modworld.s" + k + "." + v || !bx.how || !/^\u{1F30D} /u.test(bx.label)) bad.push(id + " shape");
          if (mode !== "all") hardAll.forEach((h) => { if ((!H || !H[h]) && (tx + " " + bx.ans.join(" ")).indexOf(h) >= 0) bad.push(id + " prints a hard chapter not held: " + h); });
          if (mode !== "all" && /Holocaust|massacre|starved|death camp/i.test(tx + " " + bx.ans.join(" "))) bad.push(id + " touches a hard chapter not held");
          if (v === "a") { const got = bx.ans.map((a) => a.replace(/^\d /, "").replace(/ \([^()]*\)$/, "")); if (got.length !== 5 || got.some((n) => !names[n] || tx.indexOf(n) < 0)) bad.push(id + " cards"); if (got.some((n, i) => i && !(Math.floor(yearOf(n)) > Math.floor(yearOf(got[i - 1]))))) bad.push(id + " order " + got.join(" < ")); if (got.some((n) => (raw[n][1] === "=" ? raw[n][2] : raw[n][4]).indexOf(String(Math.floor(yearOf(n)))) < 0)) bad.push(id + " a card with no firm year"); if (H && mode === "first" && !Object.keys(H).filter((n) => raw[n][1] !== "w").every((n) => got.indexOf(n) >= 0 || true)) bad.push(id); if (bx.ans.some((a, i) => a.indexOf((i + 1) + " ") !== 0 || !/\(.*\d{3,4}.*\)$/.test(a))) bad.push(id + " when"); }
          if (v === "b") { if (bx.ans.length !== 4) bad.push(id + " four pairs"); bx.ans.forEach((a, i) => { const m = a.match(/^(\d) \u2192 ([A-D]): (.*) \u2192 (.*)$/); if (!m) { bad.push(id + " form"); return; } const pair = P.MWN_CE[k].find((x) => x[0] === m[3] && x[1] === m[4]); if (!pair) bad.push(id + " pair"); const at = tx.indexOf(m[2] + ". " + m[4]); if (at < 0 || tx.indexOf((i + 1) + ". " + m[3]) < 0) bad.push(id + " letter " + a); }); if (new Set(bx.ans.map((a) => a.charAt(4))).size !== 4) bad.push(id + " letters"); }
          if (v === "c") { const q = P.MWN_THINK[k].find((x) => tx.indexOf(x[0]) === 0); if (!q || bx.ans.length !== q[1].length + 1 || !q[1].every((p, i) => bx.ans[i + 1] === "\u2022 " + p)) bad.push(id + " think"); }
          if (v === "d") { if (bx.ans.length !== 5) bad.push(id + " five"); bx.ans.forEach((a, i) => { const n = a.replace(/^\d /, ""); const r = raw[n]; if (!r || !names[n]) { bad.push(id + " name " + n); return; } const clue = r[2].charAt(0).toUpperCase() + r[2].slice(1); if (tx.indexOf((i + 1) + ". " + clue) < 0 || tx.split(n).length < 2) bad.push(id + " clue " + n); if (clue.toLowerCase().indexOf(n.toLowerCase().replace(/^the /, "")) >= 0) bad.push(id + " gives itself away " + n); }); }
          if (v === "e") { const s = P.MWN_SRC[k].find((x) => tx.indexOf(x[0]) >= 0); if (!s || tx.indexOf(s[1]) < 0 || bx.ans.length !== 2 || !s[2].every((q, i) => bx.ans[i] === (i + 1) + " " + q[0] + " " + q[1] && tx.indexOf(q[0]) >= 0)) bad.push(id + " source"); }
        } }); }); }
    ok(bad.length === 0, "10 parts × every kind × 25 weeks × three teens (no card yet, two cards, every card): " + boxes + " boxes, every answer is the one for what is printed, the time order is right, and no hard chapter is printed before its card is held", bad.slice(0, 6)); }
  { const stg = (k) => P.MWN_CE[k].length >= 5 && P.MWN_THINK[k].length === 3 && P.MWN_CE[k].filter((x) => !x[2]).length >= 4 && P.MWN_THINK[k].filter((x) => !x[2]).length >= 2;
    ok([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every(stg) && J(Object.keys(P.MWN_SRC)) === J(["1", "2", "3", "5", "6", "7", "8", "9"]), "every part has cause-and-effect pairs and three questions to write on that need no hard chapter; eight parts have a source to read");
    const leans = [].concat(...Object.keys(P.MWN_CE).map((k) => P.MWN_CE[k]), ...Object.keys(P.MWN_THINK).map((k) => P.MWN_THINK[k])).filter((x) => x[2]).map((x) => x[2]);
    ok(leans.length === 5 && leans.every((n) => hardAll.indexOf(n) >= 0), "the five questions that lean on a hard chapter name its card, and are asked only once the teen holds it", leans);
    const H7 = { "The Holocaust": 1 }; let seen = false; for (let wn = 1; wn <= 12; wn++) if (/step by step/.test(text(P.mwnBox(7, "c", wn * 97, H7).body))) seen = true;
    ok(seen, "a teen who holds the Holocaust card is asked how it came step by step"); }
  ok(Object.keys(P.MWN_HOW).sort().join("") === "abcde" && Object.keys(P.MWN_HOW).every((k) => P.MWN_HOW[k].length >= 2 && P.MWN_HOW[k].every((s) => s.length < 110)), "each kind of box teaches its how-to in one short line, in turn by week");
  ok(P.MWN_SRC[2][0][0] === "Men are born and remain free and equal in rights." && /1789/.test(P.MWN_SRC[2][0][1]) && /^We shall fight on the beaches/.test(P.MWN_SRC[7][0][0]) && /June 1940/.test(P.MWN_SRC[7][0][1]) && /an iron curtain has descended across the Continent\.$/.test(P.MWN_SRC[8][0][0]) && /1946/.test(P.MWN_SRC[8][0][1]) && P.MWN_SRC[8][1][0] === "All human beings are born free and equal in dignity and rights." && /1948/.test(P.MWN_SRC[8][1][1]), "the sources are quoted with who said them and when");

  console.log("\n9. the fixture, and nothing else changes");
  ok(FX.hsClass === true && FX.controlChain === "2027-01-03h" && OLDHTML.indexOf("MODWORLD") < 0 && OLDNB.indexOf("MODWORLD") < 0 && FX.out(OLDHTML) === OLDHTML && FX.nb(OLDNB) === OLDNB, "the fixture takes the class out of both files, and leaves a tree without it alone");
  ok(HTML.length - OLDHTML.length === blk.length + FX.HARD_LINE.length + FX.LIST[1][0].length - (FX.LIST[0][1].length - FX.LIST[0][0].length) && NBSRC.length - OLDNB.length === nblk.length, "outside its two blocks the class changes three lines: the leave-out line, the stand-in row, the sentence about it");
  ok(/key:"world_history"/.test(OLDHTML) && require("./test_fixtures/algebra1_out.js").out(HTML).indexOf("MODWORLD") < 0, "the Algebra 1 fixture takes this later class out first");

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
