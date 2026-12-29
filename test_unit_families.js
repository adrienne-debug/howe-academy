// 🗂 UNITFAM — the Units tab and the 📚 Starter units list show units grouped under family names (Andrew 2026-12-24, piece 17 of
//   the 3rd–4th readiness report: "display and start order only. No child's cards or place move").
//   Runs the REAL UNITSTAB + UNITFAM blocks and the real _starterUnitsHtml over a small family.
//   · the block never writes, starts nothing, reads no child's cards, names no child
//   · every ready-made unit in the app today has a family; the families come in the listed order
//   · a new unit joins with one word on its own record (family:"…"), and familyOrder places it; a saved copy without the word
//     is looked up from the code's record; a family's own unit stays under Ours, a book's unit under Book companions
//   · 📚 All units, a child's tab and 📚 Starter units draw the headings; without the block each draws exactly as before
//   run: node test_unit_families.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = require("./test_fixtures/unit_look_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // UNITLOOK (2026-12-29) redraws the Units pages one child at a time: taken out first, so this checks the older page it falls back to; test_unit_look.js checks the new one
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("markers " + a); return src.slice(i, j); };
const fn = name => { const i = src.indexOf("function " + name + "("); if (i < 0) throw new Error("no " + name); let d = 0, j = i, seen = false; for (; j < src.length; j++) { const c = src[j]; if (c === "{") { d++; seen = true; } else if (c === "}") { d--; if (seen && d === 0) break; } } return src.slice(i, j + 1); };
const once = (s, x) => s.split(x).length === 2;
const A = "// UNITFAM_START", B = "// UNITFAM_END\n";
const UTS = cut("// UNITSTAB_START", "// UNITSTAB_END"), BLK = cut(A, B), CODE = BLK.replace(/\/\/.*$/gm, "");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x) : "")); } };

const KIDS = ["taylor", "makenzie"];
function units() {
  const st = (id, title, extra) => Object.assign({ id, starter: id, title, emoji: "📘", enrolled: {}, stages: [{ n: 1, label: "One" }], decks: [{ key: title, cards: [{ name: "a", stage: 1 }] }] }, extra || {});
  // saved in a jumbled order on purpose
  return {
    clock_path: st("clock_path", "Clock Path"),
    thanksgiving: { id: "thanksgiving", title: "Thanksgiving", emoji: "🦃", enrolled: { taylor: true }, author: { first: "Sara" }, decks: [{ key: "Thanksgiving", cards: [{ name: "x" }] }] },
    addsub_path: st("addsub_path", "Bigger Adding & Subtracting Path", { enrolled: { taylor: true } }),
    times_path: st("times_path", "Multiplying Path", { family: "numbers", familyOrder: 0.5 }),   // a new unit: one word on its record, placed between the two listed ones
    fractions_path: st("fractions_path", "Fractions Path"),                                      // an older saved copy without the word: the code's record names it
    letters_path: st("letters_path", "Letters Path", { enrolled: { taylor: true } }),
    rs4k_4: { id: "rs4k_4", title: "RS4K Book 4", emoji: "🔬", enrolled: {}, decks: [{ key: "RS4K Book 4", gate: { subject: "rs4k" }, cards: [{ name: "ecosystem" }] }] },
    mystery_path: st("mystery_path", "Mystery Path"),                                            // a ready-made unit nobody gave a family
    math_fluency_path: st("math_fluency_path", "Math Fluency Path", { enrolled: { taylor: true } }),
    poems: { id: "poems", title: "Our Poems", emoji: "🧠", enrolled: {}, author: { first: "Sara" }, family: "memory", decks: [{ key: "Poems", cards: [{ name: "x" }] }] }   // a family's own unit that names a family
  };
}
function world(o) {
  o = o || {}; const us = o.units || units(); let made = 0;
  const mk = (id, title, extra) => () => { made++; return Object.assign({ id, starter: id, title, emoji: "📗", desc: "d", decks: [{ key: title, cards: [{ name: "a" }] }] }, extra || {}); };
  const ctx = { console, JSON, Object, Array, String, Number, Math, Set, Map, RegExp, Date, parseInt, isNaN, isFinite,
    unitStudies: us, ROSTER: KIDS.slice(), KID_COLOR: {}, momHere: () => o.mom !== false, _dryRun: () => false, db: null,
    cap: s => s ? s[0].toUpperCase() + s.slice(1) : s, masteryData: {}, notebookSettings: {},
    STARTER_UNITS: o.starters || {
      zebra_path: mk("zebra_path", "Zebra Path"),                                   // no family → More units
      us_path: mk("us_path", "United States Path", { _shell: true }),
      money_path: mk("money_path", "Money Path"),
      fractions_path: mk("fractions_path", "Fractions Path", { family: "numbers" }),
      blends_path: mk("blends_path", "Blends Path"),
      art_path: mk("art_path", "Art Path", { family: "arts" }),
      geography_path: mk("geography_path", "Geography Path"),
      shapes_path: mk("shapes_path", "Shapes Path"),
      sight_words_path: mk("sight_words_path", "Sight Words Path") },
    get made() { return made; },
    _unitMomLockHtml: () => "", openUnit: () => {}, unitOpenId: null, renderUnits: () => {}, document: { getElementById: () => null },
    unitStageStatus: () => null, _unitStagedEnrollPending: u => !!(u && u.stages), nbUnitDays: () => ({}) };
  vm.createContext(ctx);
  vm.runInContext(UTS + "\n" + fn("_starterUnitsHtml") + "\n" + (o.noBlock ? "" : BLK + "\nthis.UFAM_LIST=UFAM_LIST;this.UFAM_UNITS=UFAM_UNITS;this.UFAM_AFTER=UFAM_AFTER;") + "\nObject.defineProperty(this,'utsTab',{get:()=>utsTab,set:v=>{utsTab=v;}});", ctx);
  return ctx;
}
const heads = h => (h.match(/<div data-ufam-head="1"[^>]*>([^<]*)<\/div>/g) || []).map(x => x.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&"));
const rows = h => (h.match(/data-uts-row="([^"]*)"/g) || []).map(x => x.slice(14, -1));
// what the page shows from top to bottom: headings and unit titles
const flow = (h, titles) => { const out = []; const re = new RegExp('<div data-ufam-head="1"[^>]*>([^<]*)</div>|(' + titles.map(t => t.replace(/[&]/g, "&amp;").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "g"); let m; while ((m = re.exec(h))) { const v = (m[1] || m[2]).replace(/&amp;/g, "&"); if (out[out.length - 1] !== v) out.push(v); } return out; };

console.log("── the block: display only ──");
{
  ok("one UNITFAM block, right after UNITDEL (not inside the starter units' own block)", once(src, A) && once(src, B) && src.indexOf("// UNITDEL_END\n" + A) > 0 && src.indexOf(A) > src.indexOf("// STARTER_UNITS_END"));
  ok("it never writes and starts nothing: no db, no set / update / remove / transaction, no enroll, no stage write", !/\bdb\b|\.set\(|\.update\(|\.remove\(|\.transaction\(|unitEnroll|_ustApply|_ustWrite|starterUnitAdd|kidStage|HA_LS|localStorage/.test(CODE));
  ok("it reads no child's cards and names no child", !/masteryData|masteryFromApp|notebookSettings/.test(CODE) && !/lincoln|ellis|lucy|julian|taylor|makenzie|caleb/i.test(CODE));
  ok("no listener and no timer is added", !/\.on\(|addEventListener|setTimeout|setInterval/.test(CODE));
  ok("the hooks are guarded, one line each: 📚 All units, a child's two lists, the starter list's order and heading",
    once(src, 'if(typeof ufamLibraryHTML==="function") h+=ufamLibraryHTML(units,isMom);') && once(src, 'const units=(typeof ufamOrder==="function")?ufamOrder(utsUnits()):utsUnits(), mine=') &&
    once(src, 'if(typeof ufamHeadAt==="function") h+=ufamHeadAt(mine,_fi,true);') && once(src, 'if(typeof ufamHeadAt==="function") h+=ufamHeadAt(others,_fi,true);') &&
    once(src, 'if(typeof ufamStarterIds==="function") ids=ufamStarterIds(ids);') && once(src, 'if(typeof ufamStarterHead==="function") h+=ufamStarterHead(ids,_fi);'));
  const FX = require("./test_fixtures/unit_families_out.js"), OLD = FX.out(require("./test_fixtures/unit_subject_out.js").out(require("./test_fixtures/unit_flow_out.js").out(require("./test_fixtures/survey_map_out.js").out(src))));   // 🧭 UNITFLOW, USUBJ and SURVEYMAP (all newer; each reads the list of families) come out first
  ok("test_fixtures/unit_families_out.js takes every UNITFAM line out and is in the control chain", !/ufam|UFAM|UNITFAM(?!ILY\))/.test(OLD) && OLD.length < src.length && FX.out(OLD) === OLD && require("./test_fixtures/control_chain.js").files().indexOf("unit_families_out.js") >= 0);
  ok("no shuffle emoji in index.html", src.indexOf("\u{1F500}") < 0);
}

console.log("\n── the families ──");
const c0 = world();
{
  const L = c0.UFAM_LIST, U = c0.UFAM_UNITS;
  ok("twelve families, each a key, a picture and a name, no key twice", L.length === 12 && L.every(f => f.length === 3 && /^[a-z]+$/.test(f[0]) && f[1] && f[2]) && new Set(L.map(f => f[0])).size === 12);
  ok("the report's eight come first-to-last in teaching order, reading on top", L.map(f => f[0]).filter(k => U[k]).join() === "reading,words,language,stories,numbers,measure,science,world");
  ok("every list is for a real family and no unit is in two families", Object.keys(U).every(k => c0.ufamKnown(k)) && (() => { const all = [].concat(...Object.values(U)); return new Set(all).size === all.length; })());
  // every ready-made unit in the app today (the 27 with cards in the code)
  const TODAY = ["math_fluency_path", "letters_path", "shapes_path", "word_families_path", "colors_path", "calendar_path", "animals_path", "money_path", "geography_path", "us_path", "blends_path", "clock_path", "addsub_path", "measure_path", "all_about_spelling", "sight_words_path", "story_words_path", "construction_machines", "cats_house_and_wild", "rocks_gems_minerals", "syllables_path", "word_roots", "science_starters", "language_arts", "la_first_path", "nc_envirothon", "first_words", "first_vocabulary"];
  const miss = TODAY.filter(id => !c0.ufamPlace(null, id) || src.indexOf('"' + id + '"') < 0);
  ok("every ready-made unit in the app today has a family (" + TODAY.length + ")", miss.length === 0, miss);
  const ghosts = [].concat(...Object.values(U)).map(nm => nm.replace(/ /g, "_")).filter(id => TODAY.indexOf(id) < 0 && TODAY.indexOf(id + "_path") < 0);
  ok("and the lists name no unit that is not in the app", ghosts.length === 0, ghosts);
  ok("the lists hold plain names (spaces for underscores, no _path ending), so a unit's own test that looks for its id elsewhere in the app still finds none", [].concat(...Object.values(U)).every(nm => !/_/.test(nm)) && c0.ufamPlace(null, "clock_path").key === "measure" && c0.ufamPlace(null, "clock").key === "measure");
  ok("reading runs letters → word families → sight words → first 100 words → blends → syllables → the spelling book", U.reading.join() === "letters,word families,sight words,first words,blends,syllables,all about spelling");
  ok("math facts come before bigger adding; First Steps before Language Arts; Science Starters leads science", U.numbers.join() === "math fluency,addsub" && U.language.join() === "la first,language arts" && U.science[0] === "science starters");
}

console.log("\n── how a unit finds its family ──");
{
  const c = world(), us = c.unitStudies;
  ok("a listed unit: by its id", c.ufamPlace(us.clock_path).key === "measure" && c.ufamPlace(us.letters_path).key === "reading" && c.ufamPlace(us.letters_path).ord === 0);
  ok("a NEW unit joins with one word on its own record, and familyOrder places it", c.ufamPlace(us.times_path).key === "numbers" && c.ufamPlace(us.times_path).ord === 0.5);
  ok("a unit that names its family but no place goes after the listed ones", c.ufamPlace({ id: "x", starter: "x", family: "numbers" }).ord === c.UFAM_AFTER && c.UFAM_AFTER > 20);
  const before = c.made;
  ok("a saved copy without the word is looked up from the code's record", c.ufamPlace(us.fractions_path).key === "numbers");
  c.ufamPlace(us.fractions_path); c.ufamPlace(us.fractions_path);
  ok("…and the code's record is asked only once", c.made === before + 1, [before, c.made]);
  ok("the record's own word wins over the list", c.ufamPlace({ id: "clock_path", starter: "clock_path", family: "science" }).key === "science");
  ok("a word that is not a family is passed over (the list still places it)", c.ufamPlace({ id: "clock_path", starter: "clock_path", family: "nope" }).key === "measure" && c.ufamPlace({ id: "q", starter: "q", family: { a: 1 } }) === null);
  ok("a family's own unit, a book's unit and an unknown ready-made unit have no family", c.ufamPlace(us.thanksgiving) === null && c.ufamPlace(us.rs4k_4) === null && c.ufamPlace(us.mystery_path) === null);
  ok("…and go under Ours, Book companions and More units", c.ufamSection(us.thanksgiving).label === "Ours" && c.ufamSection(us.rs4k_4).label === "Book companions" && c.ufamSection(us.mystery_path).label === "More units");
  ok("a family's own unit that names a family goes there", c.ufamSection(us.poems).id === "f:memory");
  const sh = world({ starters: { lazy_path: () => ({ id: "lazy_path", _shell: true }) } }); let n = 0; sh.STARTER_UNITS.lazy_path = () => { n++; return n < 2 ? { id: "lazy_path", _shell: true } : { id: "lazy_path", family: "world" }; };
  ok("a lazy unit whose shell names no family is asked again once it has loaded", sh.ufamPlace(null, "lazy_path") === null && sh.ufamPlace(null, "lazy_path").key === "world");
  const bad = world({ starters: { boom: () => { throw new Error("x"); } } });
  ok("a unit record that throws is just left under More units", bad.ufamSection(null, "boom").label === "More units");
}

console.log("\n── the order and the groups ──");
{
  const c = world(), us = c.unitStudies, list = Object.keys(us).map(k => us[k]), keys0 = list.map(u => u.id).join();
  const o = c.ufamOrder(list).map(u => u.id);
  ok("Ours, Book companions, then the families in order, More units last; inside a family the teaching order", o.join() === "thanksgiving,rs4k_4,letters_path,math_fluency_path,times_path,addsub_path,fractions_path,clock_path,poems,mystery_path", o);
  ok("the list handed in is left as it was, and nothing is dropped", list.map(u => u.id).join() === keys0 && o.length === list.length);
  const g = c.ufamGroups(list);
  ok("ufamGroups (for any other screen that lists units): labels in order, empty families left out", g.map(x => x.label + ":" + x.units.length).join(" | ") === "Ours:1 | Book companions:1 | 📖 Reading:1 | 🔢 Numbers and operations:4 | 📏 Measuring and shapes:1 | 🧠 Memory work:1 | More units:1", g.map(x => x.label + ":" + x.units.length));
  ok("empty, missing and holey lists are fine", c.ufamOrder([]).length === 0 && c.ufamOrder(null).length === 0 && c.ufamGroups([null, us.clock_path]).length === 1);
  ok("the same list twice gives the same order (stable)", c.ufamOrder(c.ufamOrder(list)).map(u => u.id).join() === o.join());
}

console.log("\n── 📚 All units ──");
{
  const c = world(); c.utsTab = "all"; const h = c.utsPageHTML().split("\u{1F4DA} Starter units")[0];
  ok("the headings, each with its count", heads(h).join(" | ") === "Ours · 1 | Book companions · 1 | 📖 Reading · 1 | 🔢 Numbers and operations · 4 | 📏 Measuring and shapes · 1 | 🧠 Memory work · 1 | More units · 1", heads(h));
  ok("every unit has exactly one row, in family order", rows(h).join() === "thanksgiving,rs4k_4,letters_path,math_fluency_path,times_path,addsub_path,fractions_path,clock_path,poems,mystery_path", rows(h));
  ok("the old single Starter group is gone; a row is what it was (title, decks, who is on it)", !/Starter · \d/.test(h) && /Bigger Adding &amp; Subtracting Path/.test(h) && /✓ Taylor/.test(h));
  const old = world({ noBlock: true }); old.utsTab = "all"; const h0 = old.utsPageHTML();
  ok("without the block the page draws as before (Ours · Starter · Book companions) with the very same rows", /Ours · 2/.test(h0) && /Starter · 7/.test(h0) && /Book companions · 1/.test(h0) && heads(h0).length === 0 && rows(h0).slice().sort().join() === rows(h).slice().sort().join());
  ok("a unit's own row is byte for byte the row it had", ["letters_path", "addsub_path", "thanksgiving", "mystery_path"].every(id => { const r = c.utsRowHTML(c.unitStudies[id], true); return r.length > 200 && h.indexOf(r) > 0 && h0.indexOf(r) > 0; }));
  const kid = world({ mom: false }); kid.utsTab = "all";
  ok("a kid sees the same headings (no editor)", heads(kid.utsPageHTML()).length === 7 && !/unitToggleNbInsert/.test(kid.utsPageHTML()));
  const none = world({ units: {} }); none.utsTab = "all";
  ok("no units: 'No unit studies yet.' and no heading", /No unit studies yet\./.test(none.utsPageHTML()) && heads(none.utsPageHTML().split("Starter units")[0]).length === 0);
}

console.log("\n── a child's tab ──");
{
  const c = world(); c.utsTab = "taylor"; const h = c.utsPageHTML();
  const T = ["Thanksgiving", "RS4K Book 4", "Letters Path", "Math Fluency Path", "Multiplying Path", "Bigger Adding & Subtracting Path", "Fractions Path", "Clock Path", "Our Poems", "Mystery Path"];
  const mine = h.slice(h.indexOf("Their units"), h.indexOf("Not enrolled yet")), rest = h.slice(h.indexOf("Not enrolled yet"));
  ok("Their units: under Ours, Reading, Numbers and operations, in teaching order", flow(mine, T).join(" | ") === "Ours · 1 | Thanksgiving | 📖 Reading · 1 | Letters Path | 🔢 Numbers and operations · 2 | Math Fluency Path | Bigger Adding & Subtracting Path", flow(mine, T));
  ok("Not enrolled yet: the rest, under their own headings with their own counts", flow(rest, T).join(" | ") === "Book companions · 1 | RS4K Book 4 | 🔢 Numbers and operations · 2 | Multiplying Path | Fractions Path | 📏 Measuring and shapes · 1 | Clock Path | 🧠 Memory work · 1 | Our Poems | More units · 1 | Mystery Path", flow(rest, T));
  ok("the two list titles still count every unit", /Their units · 4/.test(h) && /Not enrolled yet · 6/.test(h));
  const old = world({ noBlock: true }); old.utsTab = "taylor"; const h0 = old.utsPageHTML();
  ok("without the block the child's tab has no family heading and the same units", heads(h0).length === 0 && /Their units · 4/.test(h0) && /Not enrolled yet · 6/.test(h0));
  const m = world(); m.utsTab = "makenzie"; const hm = m.utsPageHTML();
  ok("a child in no unit: 'Not in any unit yet.' and every unit under Not enrolled yet", /Not in any unit yet\./.test(hm) && /Not enrolled yet · 10/.test(hm) && heads(hm.slice(0, hm.indexOf("Not enrolled yet"))).length === 0);
}

console.log("\n── 📚 Starter units (not added yet) ──");
{
  const c = world({ units: {} }), h = c._starterUnitsHtml();
  const T = ["Zebra Path", "United States Path", "Money Path", "Fractions Path", "Blends Path", "Art Path", "Geography Path", "Shapes Path", "Sight Words Path"];
  ok("the cards come under family headings, in family order and teaching order", flow(h, T).join(" | ") === "📖 Reading · 2 | Sight Words Path | Blends Path | 🔢 Numbers and operations · 1 | Fractions Path | 📏 Measuring and shapes · 2 | Shapes Path | Money Path | 🌍 Our country and world · 2 | Geography Path | United States Path | 🎨 Art and music · 1 | Art Path | More units · 1 | Zebra Path", flow(h, T));
  ok("every card is still there once, with its ＋ Add button", Object.keys(c.STARTER_UNITS).every(id => once(h, "starterUnitAdd('" + id + "')")));
  const old = world({ units: {}, noBlock: true }), h0 = old._starterUnitsHtml();
  ok("without the block: the old order, no heading", heads(h0).length === 0 && flow(h0, T).join() === T.join());
  const card = (H, id) => { const j = H.indexOf("starterUnitAdd('" + id + "')"), i = H.lastIndexOf('<div style="background:#faf8f5', j); return H.slice(i, H.indexOf("</div></div>", j)); };
  ok("a card is byte for byte the card it was", Object.keys(c.STARTER_UNITS).every(id => card(h, id).length > 100 && card(h, id) === card(h0, id)));
  const some = world({ units: { money_path: { id: "money_path" }, shapes_path: { id: "shapes_path" } } }), hs = some._starterUnitsHtml();
  ok("a unit the family has added leaves the list, and a family with none left leaves no heading", !/Money Path|Shapes Path/.test(hs) && heads(hs).every(x => !/Measuring/.test(x)) && heads(hs).length === 5);
  ok("kids see nothing; a family that has them all sees nothing", world({ mom: false })._starterUnitsHtml() === "" && world({ starters: {} })._starterUnitsHtml() === "");
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
