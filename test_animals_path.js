// 🐾 ANIMALSPATH — the Animals Path: the Animal of the Day grows into a path. Andrew's ask 2026-12-18 ("I do like the animal of the
// day continuing to grow, and I mean that could continue all the way up until like middle school, where you even go as far as like
// the different species or the different families"). Made-up cards only. Run: node test_animals_path.js
//   1. index.html: one ANIMALSPATH block, dated; 4 stages (Animal names → More animals → Where animals live → Animal groups);
//      every animal has a picture; a home / group card only asks about an animal the child already met, and never shows its answer
//   2. a new kid joins at stage 1, and at stage 3 (Where animals live: a flip deck with its backs); targeted writes only
//   3. 🔗 Hook up: a kid who already has the 17 animal cards lands on More animals — no card is written, a stray card refuses
//   4. the drill card: the back is plain and the hint says "the answer"; the pictures ride the unit's own visuals
//   5. the notebook (the Pre-K engine): the path's animals get their own picture; animals that had one print exactly as before
//   6. the fixture: test_fixtures/animals_path_out.js takes ANIMALSPATH out of index.html (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/same_card_out.js").out(require("./test_fixtures/money_path_out.js").out(require("./test_fixtures/clock_path_out.js").out(require("./test_fixtures/addsub_path_out.js").out(require("./test_fixtures/measure_path_out.js").out(require("./test_fixtures/la_first_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")))))));   // 🪙 MONEYPATH (a later path: it sits right under these blocks and added to the drill lines) comes out first · 🕐 CLOCKPATH (later still: it added Clock to the answer-card line) before it · ➕ ADDSUBPATH (later still: it added to the same answer-card line) comes out before the Clock Path · 📝 LAFIRST (later still: it added Sentences and Words to the answer-card line) comes out first of all · 🟰 SAMECARD names the "Animal Groups" deck in its list of equal cards
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const OLDHTML = require("./test_fixtures/animals_path_out.js").out(require("./test_fixtures/stage_done_out.js").out(require("./test_fixtures/colors_mix_first_out.js").out(require("./test_fixtures/animals_desert_out.js").out(HTML))));   // stage 5, Dinosaurs (newer, in stage_done_out) comes out first · COLORSMIXFIRST (the Colors hook-up row) comes out first of all, after the Desert home (animals_desert_out, newest)
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const SEVENTEEN = ["Lion", "Giraffe", "Dog", "Cat", "Elephant", "Bear", "Penguin", "Rabbit", "Fox", "Owl", "Horse", "Turtle", "Whale", "Tiger", "Zebra", "Shark", "Deer"];
const MORE = ["Cow", "Pig", "Sheep", "Chicken", "Duck", "Fish", "Frog", "Dolphin", "Octopus", "Crab", "Butterfly", "Bee", "Ant", "Monkey", "Snake", "Parrot", "Camel", "Lizard", "Scorpion", "Gorilla"];   // the last four: the Desert home (starterVer 3)
const HOMES = ["Farm", "Forest", "Grassland", "Ocean", "Jungle", "Pond", "Desert"], GROUPS = ["Mammal", "Bird", "Fish", "Reptile", "Amphibian", "Insect"];
function boot(src, o) {
  o = o || {};
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(fnSrc).join("\n");
  const am = src.indexOf("const MAST_ANIMAL_EMOJI={"), AMAP = src.slice(am, src.indexOf("};", am) + 2);
  const G = { writes: [], masteryData: o.mastery || {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; }
    let masteryKid="kida"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    ${AMAP}
    ${GATE}
    ${block}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, MAST_ANIMAL_EMOJI, uaLocked, uaPlanAttach, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus,
      ANP_PIC: typeof ANP_PIC!=="undefined"?ANP_PIC:null, anpPic: typeof anpPic==="function"?anpPic:null };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// ANIMALSPATH_START", B = "// ANIMALSPATH_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END"), "one ANIMALSPATH block, inside STARTER_UNITS");
ok(/2026-12-18/.test(blk) && /NOTES_app_blocks\.md § ANIMALSPATH/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8").indexOf("\n## ANIMALSPATH\n") > 0, "NOTES_app_blocks.md has its section");
const w = boot(HTML), u = w.STARTER_UNITS.animals_path && w.STARTER_UNITS.animals_path();
ok(u && u.starterVer === 3 && u.nbInsert === false && u.title === "Animals Path", "a starter path: animals_path, starterVer 3 (2 = stage 5, Dinosaurs; 3 = the Desert home)");
ok(J(u.stages.map(s => s.label)) === J(["Animal names", "More animals", "Where animals live", "Animal groups", "Dinosaurs"]), "5 stages: Animal names → More animals → Where animals live → Animal groups → Dinosaurs");
const an = u.decks[0], hm = u.decks[1], gr = u.decks[2];
ok(u.decks.length === 4 && u.decks[3].key === "Dinosaurs" && u.decks[3].mode === "flash" && an.key === "Animals" && an.mode === "flash" && hm.key === "Animal Homes" && hm.mode === "flip" && gr.key === "Animal Groups" && gr.mode === "flip" && u.decks.every(d => d.introCap === 2 && d.groupBy === "family"), "four decks: Animals (flash), Animal Homes and Animal Groups (flip), Dinosaurs (flash), two at a time");
const s = (d, n) => d.cards.filter(c => c.stage === n).map(c => c.name);
ok(J(s(an, 1).slice().sort()) === J(SEVENTEEN.slice().sort()), "stage 1 = the same 17 animals the Animals list always had", s(an, 1));
{ const built = Object.keys(w.MAST_ANIMAL_EMOJI).filter(a => a !== "T-Rex" && a !== "Brachiosaurus");
  ok(/\n  Animals:Object\.keys\(MAST_ANIMAL_EMOJI\)\.filter\(a=>a!=="T-Rex"&&a!=="Brachiosaurus"\),/.test(HTML) && J(built.slice().sort()) === J(SEVENTEEN.slice().sort()), "…which is the app's own built-in Animals list (untouched: no animal was added to MAST_ANIMAL_EMOJI)"); }
ok(J(s(an, 2)) === J(MORE) && s(an, 3).length === 0 && s(an, 4).length === 0 && an.cards.length === 37, "stage 2 = 20 more animals (farm, water, bugs, jungle, desert); the Animals deck ends there", s(an, 2));
ok(hm.cards.length === 28 && hm.cards.every(c => c.stage === 3 && HOMES.indexOf(c.def) >= 0) && J(HOMES.filter(h => hm.cards.some(c => c.def === h))) === J(HOMES), "stage 3 = 28 home cards; every back is one of seven homes, and all seven are used");
ok(gr.cards.length === 22 && gr.cards.every(c => c.stage === 4 && c.def) && gr.cards.slice(0, 6).every((c, i) => c.name === "What is a" + (/^[AI]/.test(GROUPS[i]) ? "n " : " ") + GROUPS[i].toLowerCase() + "?") && gr.cards.slice(6).every(c => GROUPS.indexOf(c.def) >= 0), "stage 4 = the six groups first (what each one is), then 16 “what kind of animal” cards whose back is one of the six", gr.cards.slice(0, 6).map(c => c.name));
const known = new Set(an.cards.map(c => c.name)), animalOf = c => { const m = /^(?:Where does|What kind of animal is) an? ([a-z]+)(?: live)?\?$/.exec(c.name); return m ? m[1][0].toUpperCase() + m[1].slice(1) : ""; };
const asks = hm.cards.concat(gr.cards.slice(6));
ok(asks.every(c => known.has(animalOf(c))), "a home or group card only asks about an animal from stages 1–2", asks.filter(c => !known.has(animalOf(c))).map(c => c.name));
ok(asks.every(c => /^[aeiou]/i.test(animalOf(c)) === / an [a-z]+( live)?\?$/.test(c.name)), "“an” before a vowel (an owl, an elephant), “a” otherwise");
ok(hm.cards.concat(gr.cards).every(c => c.name.toLowerCase().indexOf(c.def.toLowerCase()) < 0), "no card's front says its own answer");
ok(hm.cards.every((c, i) => i === 0 || hm.cards[i - 1].family !== c.family || hm.cards[i - 1].def !== c.def), "home cards are mixed: two in a row never have the same answer");
const V = u.visuals || {};
ok(an.cards.every(c => w.anpPic(c.name)) && MORE.every(n => V["Animals_" + n] === w.ANP_PIC[n]) && SEVENTEEN.every(n => !V["Animals_" + n] && w.MAST_ANIMAL_EMOJI[n]) && J(Object.keys(w.ANP_PIC)) === J(MORE), "every animal has a picture: the 17 keep the app's, the 20 newer ones ride the unit's own pictures");
ok(asks.every(c => V[(c.stage === 3 ? "Animal Homes_" : "Animal Groups_") + c.name] === w.anpPic(animalOf(c))) && gr.cards.slice(0, 6).every(c => !V["Animal Groups_" + c.name]) && Object.keys(V).length === 20 + asks.length, "a home / group card shows the animal it asks about; a “What is a mammal?” card shows no picture");
ok(Object.keys(V).every(k => !/[.$#\[\]\/]/.test(k)), "picture keys are legal");
const names = u.decks.reduce((a, d) => a.concat(d.cards.map(c => c.name)), []);
const all = [].concat(...Object.keys(w.STARTER_UNITS).filter(k => k !== "animals_path").map(k => { try { const x = w.STARTER_UNITS[k](); return [].concat(...((x && x.decks) || []).map(d => (d.cards || []).map(c => c.name))); } catch (e) { return []; } }));
ok(new Set(names).size === names.length && names.every(n => !/[.$#\[\]\/]/.test(n)), "names unique across the path, legal keys");
ok(!hm.cards.concat(gr.cards).some(c => all.indexOf(c.name) >= 0), "no other starter unit has a card with a home / group card's name (a saved back is never shared)");
const H = w.STARTER_HOWTO;
ok(H["Animal Homes"] && H["Animal Groups"] && ["Animal Homes", "Animal Groups"].every(k => H[k].main.length <= 240 && H[k].kid.length <= 240) && !new RegExp("\\b(" + HOMES.concat(GROUPS).join("|") + ")\\b", "i").test(H["Animal Homes"].kid + H["Animal Groups"].kid), "the two How-tos fit the box and never say an answer to the kid", [H["Animal Homes"] && H["Animal Homes"].main.length, H["Animal Groups"] && H["Animal Groups"].main.length]);
const old = boot(OLDHTML);
ok(!old.STARTER_UNITS.animals_path && J(Object.keys(w.STARTER_UNITS).filter(k => k !== "animals_path")) === J(Object.keys(old.STARTER_UNITS)), "every other starter unit is the same list as before");
ok(Object.keys(old.STARTER_UNITS).every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }), "…and each one's record is unchanged");

{ const di = u.decks[3], DINOS = ["T-Rex", "Velociraptor", "Spinosaurus", "Brachiosaurus", "Triceratops", "Stegosaurus", "Ankylosaurus", "Parasaurolophus", "Pteranodon"];
  ok(J(di.cards.map(c => c.name)) === J(DINOS) && di.cards.every(c => c.stage === 5 && c.def == null), "stage 5 = nine dinosaurs: the two built-in names and the seven Julian's own deck grew", di.cards.map(c => c.name));
  ok(/\n  Dinosaurs:\["T-Rex","Brachiosaurus"\]\n/.test(HTML) && w.MAST_ANIMAL_EMOJI["T-Rex"] && w.MAST_ANIMAL_EMOJI.Brachiosaurus && !Object.keys(V).some(k => /^Dinosaurs_/.test(k)), "the built-in Dinosaurs list is untouched; T-Rex and Brachiosaurus keep the app's picture, and the path invents no picture for the rest"); }

{ const M2 = boot(require("./test_fixtures/animals_desert_out.js").out(HTML)).STARTER_UNITS.animals_path(), was = {}; M2.decks.forEach(d => d.cards.forEach(c => { was[d.key + "|" + c.name] = J(c); }));
  const now = {}; u.decks.forEach(d => d.cards.forEach(c => { now[d.key + "|" + c.name] = J(c); }));
  const added = Object.keys(now).filter(k => !(k in was));
  ok(Object.keys(was).every(k => now[k] === was[k]) && J(added) === J(["Animals|Camel", "Animals|Lizard", "Animals|Scorpion", "Animals|Gorilla", "Animal Homes|Where does a camel live?", "Animal Homes|Where does a gorilla live?", "Animal Homes|Where does a lizard live?", "Animal Homes|Where does a snake live?", "Animal Homes|Where does a scorpion live?"]), "the Desert home: 4 name cards and 5 home cards added; every card that was already out is unchanged, order too", added);
  ok(u.decks.every(d => d.cards.filter(c => added.indexOf(d.key + "|" + c.name) >= 0).every(c => d.cards.filter(x => x.stage === c.stage && added.indexOf(d.key + "|" + x.name) < 0).every(x => x.order < c.order))), "…and the new cards come after the older ones inside their stage"); }

console.log("\n2. A new kid joins");
const WR = /^(mastery\/kid[ab](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/animals_path\/(kidStage|enrolled)\/kid[ab])$/;
{ w.G.unitStudies.animals_path = u; const md = w.G.masteryData;
  w.unitStageFormOpen("animals_path", "kida"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
  const it = (md.kida || []).filter(i => i.subject === "Animals");
  ok(J(it.map(i => i.prompt)) === J(["Dog", "Cat"]) && it.every(i => i.status === "introduction") && !(md.kida || []).some(i => i.subject !== "Animals"), "stage 1: Dog and Cat start learning; no home or group card yet", (md.kida || []).map(i => i.subject + ":" + i.prompt));
  ok((md.kida_settings.cat_modes || {}).Animals === "flash" && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "flash deck; targeted writes only", w.G.writes.map(x => x[1]));
  w.G.writes.length = 0;
  w.unitStageFormOpen("animals_path", "kidb"); w.unitStageFormSet("stage", "3"); w.unitStageEnroll();
  const hx = (md.kidb || []).filter(i => i.subject === "Animal Homes");
  ok(J(hx.map(i => i.prompt)) === J(["Where does a cow live?", "Where does a bear live?"]) && hx.every(i => i.status === "introduction"), "stage 3: “Where does a cow live?” and “Where does a bear live?” start learning", (md.kidb || []).map(i => i.subject + ":" + i.prompt));
  const defs = (md.kidb_settings || {}).definitions || {};
  ok((md.kidb_settings.cat_modes || {})["Animal Homes"] === "flip" && defs["Where does a cow live?"] === "Farm" && defs["Where does a bear live?"] === "Forest" && w.G.writes.every(x => WR.test(x[1])), "a flip deck with its backs saved (cow → Farm, bear → Forest); targeted writes only", [md.kidb_settings.cat_modes, w.G.writes.map(x => x[1])]);
}

console.log("\n3. 🔗 Hook up a kid who already knows the 17 animal names");
const card = (n, i) => ({ id: "a" + i, subject: "Animals", prompt: n, status: "active", tier: "monthly", review_mode: "flash" });
function hooked(extra) {
  const items = SEVENTEEN.map(card).concat(extra || []).concat([{ id: "d1", subject: "Dinosaurs", prompt: "T-Rex", status: "active", tier: "weekly" }]);
  const h = boot(HTML, { mastery: { julian: items, julian_custom_items: [{ cat: "Dinosaurs", name: "T-Rex" }], julian_settings: { cat_modes: { Animals: "flash" }, cat_intro_max: { Animals: 3 } }, kida: [] } });
  h.G.unitStudies.animals_path = h.STARTER_UNITS.animals_path(); h.before = J(items); h.items = items; return h;
}
{ const h = hooked(), sp = h.UA_ATTACH.animals_path;
  ok(sp && J(Object.keys(sp)) === J(["julian"]) && sp.julian.stage === 2 && sp.julian.fill === true && !sp.julian.strayOk && h.UA_ATTACH.colors_path.julian.stage === 3 && h.UA_ATTACH.shapes_path.julian.stage === 2 && h.UA_ATTACH.letters_path.julian.stage === 1, "one new hook-up row: stage 2 (More animals), fill; the Colors, Shapes and Letters rows as they were");
  ok(h.uaLocked(h.G.unitStudies.animals_path, "julian") && !h.uaLocked(h.G.unitStudies.animals_path, "kida"), "his plain join is closed (he hooks up instead); any other kid's is open");
  const P = h.uaPlanAttach("animals_path", "julian", 1);
  const paths = P.writes.map(x => x.path);
  ok(P.ok && P.sum.earlier === 17 && P.sum.stray.length === 0 && J(P.sum.added.slice().sort()) === J(MORE.slice().sort()), "the plan: his 17 animal cards kept as they are (earlier stage), the 20 newer animals added to his list; his dinosaurs are not looked at", [P.ok, P.why, P.sum]);
  ok(paths.length === 22 && paths[0] === "unitStudies/animals_path/enrolled/julian" && paths[1] === "unitStudies/animals_path/kidStage/julian" && P.writes[1].value.stage === 2 && paths.slice(2).every(p => /^mastery\/julian_custom_items\/\d+$/.test(p)) && P.writes.slice(2).every(x => x.value.cat === "Animals" && J(Object.keys(x.value)) === J(["cat", "name"])), "writes: enrolled + the stage marker + 20 list entries — never a card, a setting or a back", paths);
  ok(J(h.items) === h.before && h.G.writes.length === 0, "planning writes nothing and changes no card");
  const t = hooked([card("Hippo", 99)]), PT = t.uaPlanAttach("animals_path", "julian", 1);
  ok(!PT.ok && PT.writes.length === 0 && /Hippo/.test(PT.why) && /Nothing was changed/.test(PT.why), "an animal card the path doesn't have (Hippo): refused, named, nothing written", PT.why);
  const l = hooked([Object.assign(card("Cow", 98), { status: "introduction" })]), PL = l.uaPlanAttach("animals_path", "julian", 1);
  ok(PL.ok && PL.sum.liveKept === 1 && PL.sum.added.length === 19 && PL.sum.added.indexOf("Cow") < 0, "a stage-2 animal he already has is kept, not added twice", [PL.why, PL.sum]);
}

console.log("\n4. The drill card");
ok(once(HTML, '((_learnFlip||cat==="Number Sense"||cat==="Animal Homes"||cat==="Animal Groups"||cat==="Tens and Ones"||cat==="Color Mixing")?\'the answer\':\'definition\')') && once(HTML, '((_ruleStyle||_learnFlip||cat==="Number Sense"||cat==="Tens and Ones"||cat==="Animal Homes"||cat==="Animal Groups")?_backText:'), "two hook lines in the drill: “tap to see the answer”, and the back plain (Farm, not “Farm”)");
ok(HTML.split('"Animal Homes"').length === 7 && HTML.split('"Animal Groups"').length === 6, "…and the two deck names appear nowhere else in the app code (stage list, the later homes list, How-to, the two hook lines)");
{ const i = HTML.indexOf("function mastGetVisual("), f = HTML.slice(i, HTML.indexOf("\n}", i));
  ok(/const key=cat\+"_"\+name;/.test(f) && /unitStudies\[uid\]\.visuals/.test(f), "the drill finds a card's picture in the unit's own pictures by deck + “_” + name — the key the path writes"); }

console.log("\n5. The notebook");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("    // ANIMALSPATH (Andrew 2026-12-18"), e = NBSRC.indexOf("  };", a);
  const OLDNB = NBSRC.slice(0, a).replace(/fox: "🦊",\n$/, 'fox: "🦊"\n') + NBSRC.slice(e);
  ok(a > 0 && !/ANIMALSPATH|parrot: /.test(OLDNB) && OLDNB.length < NBSRC.length && OLDNB.length > NBSRC.length - 1600 && !/ANIMALPICS/.test(OLDNB), "notebooks.js: one small ANIMALSPATH addition (ten animal pictures), and ANIMALPICS' five after it");
  const NB = load(NBSRC), OLD = load(OLDNB);
  const dates = { monday: "1", tuesday: "2", wednesday: "3", thursday: "4", friday: "5" };
  const gen = (L, items) => L.generate("julian", { weekNum: "week26", weekDates: "x", weekData: { dates, tasks: [] }, masteryItems: items });
  const LEFT = ["Penguin", "Turtle", "Whale", "Shark", "Deer"];   // ANIMALPICS (Andrew 2026-12-18) gave these five their picture after this path shipped: test_animal_pics.js
  const HAD = SEVENTEEN.filter(n => LEFT.indexOf(n) < 0);
  const base = HAD.map(n => ({ subject: "Animals", prompt: n, status: "active", tier: "weekly" }));
  const g1 = gen(NB, base), g0 = gen(OLD, base);
  ok(g1.student === g0.student && g1.parent === g0.parent, "a kid with the animal names that already had a picture: the notebook prints exactly as before");
  const nw = ["Sheep", "Cow", "Butterfly", "Parrot"].map(n => ({ subject: "Animals", prompt: n, status: "introduction" }));
  const body = (x) => x.student.replace(/<style[\s\S]*?<\/style>/g, "");
  const n1 = body(gen(NB, nw)), n0 = body(gen(OLD, nw));
  ok(["🐑", "🐮", "🦋", "🦜"].every(p => n1.indexOf(p) >= 0), "a kid on More animals: the sheep, cow, butterfly and parrot each print their own picture");
  ok(["🐑", "🦋", "🦜"].every(p => n0.indexOf(p) < 0) && n0.split("🦕").length > n1.split("🦕").length, "…where before the sheep, butterfly and parrot printed a dinosaur");
  const lc = {}; Object.keys(w.MAST_ANIMAL_EMOJI).forEach(k => { lc[k.toLowerCase()] = w.MAST_ANIMAL_EMOJI[k]; }); Object.keys(w.ANP_PIC).forEach(k => { lc[k.toLowerCase()] = w.ANP_PIC[k]; });
  const m = /var JU_ANIMAL_EMOJI = \{([\s\S]*?)\n  \};/.exec(NBSRC)[1], nbPic = {}; m.replace(/"?([a-z-]+)"?: "([^"]+)"/g, (x, k, v) => { nbPic[k] = v; });
  ok(MORE.every(n => nbPic[n.toLowerCase()] === lc[n.toLowerCase()]) && SEVENTEEN.every(n => nbPic[n.toLowerCase()] === lc[n.toLowerCase()]), "every More-animals animal has the app's picture in the notebook, and so do the 17", MORE.concat(SEVENTEEN).filter(n => nbPic[n.toLowerCase()] !== lc[n.toLowerCase()]));
}

console.log("\n6. The fixture");
ok(!/ANIMALSPATH|ANP_STAGES|ANP_PIC|anpPic|animals_path|Animal Homes|Animal Groups/.test(OLDHTML) && OLDHTML.length < HTML.length, "test_fixtures/animals_path_out.js takes every ANIMALSPATH change out");
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("animals_path_out.js") >= 0, "test_drill_pause.js takes it out (through test_fixtures/control_chain.js)");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
