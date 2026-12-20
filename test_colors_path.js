// 🎨 COLORSPATH — the Colors Path: what comes after a child knows the color names. Andrew's ask 2026-12-18 ("I feel like Julian
// pretty much knows all his colors now … maybe that is what colors make each color"; "Yes, please start making the colors a path").
// Made-up cards only. Run: node test_colors_path.js
//   1. index.html: one COLORSPATH block, dated; 3 stages (Color names → Light & dark → Mixing); every color has a swatch;
//      a mixing card only uses colors the child already met
//   2. a new kid joins at stage 1, and at stage 3 (Mixing: a flip deck with its backs); targeted writes only
//   3. 🔗 Hook up: a kid who already has the 11 color cards lands on Light & dark — no card is written, a stray card refuses
//   4. the drill card: two swatches on the front (never the answer), the color they make on the back; three hook lines
//   5. the notebook (the Pre-K engine): Light & dark names get their own swatch; a kid with only the 11 names prints exactly as before
//   6. the fixture: test_fixtures/colors_path_out.js takes COLORSPATH out of index.html (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/money_path_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // 🪙 MONEYPATH (a later path: it sits right under these blocks and added to the drill lines) comes out first
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const OLDHTML = require("./test_fixtures/colors_path_out.js").out(require("./test_fixtures/animals_path_out.js").out(require("./test_fixtures/singalong_out.js").out(require("./test_fixtures/stage_done_out.js").out(HTML))));   // ANIMALSPATH (newer) comes out first: it added to two of the drill lines this fixture looks for · 🎵 SINGALONG (names colors_path) before both
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const ELEVEN = ["Red", "Blue", "Yellow", "Green", "Orange", "Purple", "Pink", "Brown", "Black", "White", "Gray"];
const LD = ["Light blue", "Dark blue", "Light green", "Dark green", "Light purple", "Dark purple", "Light gray", "Dark gray"];
function boot(src, o) {
  o = o || {};
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2), CADD = (/\nif\(typeof COLP_HEX!=="undefined"\) Object\.assign\(MAST_COLOR_MAP,COLP_HEX\);/.exec(src) || [""])[0];
  const G = { writes: [], masteryData: o.mastery || {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; }
    let masteryKid="kida"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    ${CMAP}
    ${GATE}
    ${block}
    ${CADD}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, MAST_COLOR_MAP, uaLocked, uaPlanAttach, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus,
      COLP_HEX: typeof COLP_HEX!=="undefined"?COLP_HEX:null, colpHex: typeof colpHex==="function"?colpHex:null, colpMix: typeof colpMix==="function"?colpMix:null,
      colpMixVis: typeof colpMixVis==="function"?colpMixVis:null, colpMixBack: typeof colpMixBack==="function"?colpMixBack:null };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// COLORSPATH_START", B = "// COLORSPATH_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END"), "one COLORSPATH block, inside STARTER_UNITS");
ok(/2026-12-18/.test(blk) && /NOTES_app_blocks\.md § COLORSPATH/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
const w = boot(HTML), u = w.STARTER_UNITS.colors_path && w.STARTER_UNITS.colors_path();
ok(u && u.starterVer === 1 && u.nbInsert === false && u.title === "Colors Path", "a new starter path: colors_path, starterVer 1");
ok(J(u.stages.map(s => s.label)) === J(["Color names", "Light & dark", "Mixing"]), "3 stages: Color names → Light & dark → Mixing");
const col = u.decks[0], mix = u.decks[1];
ok(u.decks.length === 2 && col.key === "Colors" && col.mode === "flash" && col.introCap === 2 && mix.key === "Color Mixing" && mix.mode === "flip" && mix.introCap === 2, "two decks: Colors (flash) and Color Mixing (flip), two at a time");
const s = (d, n) => d.cards.filter(c => c.stage === n).map(c => c.name);
ok(J(s(col, 1).slice().sort()) === J(ELEVEN.slice().sort()) && s(mix, 1).length === 0, "stage 1 = the same 11 names the Colors deck always had", s(col, 1));
{ const m = /\n  Colors:(\[[^\]]*\])/.exec(HTML); ok(m && J(JSON.parse(m[1]).sort()) === J(ELEVEN.slice().sort()), "…which is the app's own built-in Colors list"); }
ok(J(s(col, 2)) === J(LD) && s(mix, 2).length === 0 && s(col, 3).length === 0, "stage 2 = light & dark of blue, green, purple, gray; no name card in stage 3", s(col, 2));
ok(s(mix, 3).length === 8 && mix.cards.every(c => c.stage === 3 && / \+ /.test(c.name) && c.def), "stage 3 = 8 mixing cards, each with its back");
ok(col.cards.every(c => /^#[0-9a-f]{6}$/.test(w.colpHex(c.name))) && LD.every(n => w.MAST_COLOR_MAP[n] === w.COLP_HEX[n]) && J(Object.keys(w.COLP_HEX)) === J(LD), "every color card has a swatch; the Light & dark swatches are in the app's color map (= COLP_HEX)");
const known = new Set(col.cards.map(c => c.name));
ok(mix.cards.every(c => { const m = w.colpMix(c.name); return m && known.has(m[0]) && known.has(m[1]) && known.has(m[2]) && m[2] === c.def && m[0] !== m[1]; }), "a mixing card uses only colors from stages 1–2, and its back is one of them too", mix.cards.map(c => c.name + "=" + c.def));
ok(J(mix.cards.slice(0, 3).map(c => c.name + "=" + c.def)) === J(["Red + Yellow=Orange", "Yellow + Blue=Green", "Red + Blue=Purple"]), "mixing starts with the three everyone learns first: orange, green, purple");
const names = col.cards.concat(mix.cards).map(c => c.name);
const all = [].concat(...Object.keys(w.STARTER_UNITS).filter(k => k !== "colors_path").map(k => { try { const x = w.STARTER_UNITS[k](); return [].concat(...((x && x.decks) || []).map(d => (d.cards || []).map(c => d.key + "|" + c.name))); } catch (e) { return []; } }));
ok(new Set(names).size === names.length && !col.cards.some(c => all.indexOf("Colors|" + c.name) >= 0) && !mix.cards.some(c => all.indexOf("Color Mixing|" + c.name) >= 0) && names.every(n => !/[.$#\[\]\/]/.test(n)), "names unique, no other starter deck has them, legal keys");
const H = w.STARTER_HOWTO["Color Mixing"];
ok(H && H.main.length <= 240 && H.kid.length <= 240 && !/\b(orange|green|purple|pink)\b/i.test(H.kid), "the mixing How-to fits the box and never says an answer to the kid", H && H.main.length);
const old = boot(OLDHTML);
ok(!old.STARTER_UNITS.colors_path && J(Object.keys(w.STARTER_UNITS).filter(k => k !== "colors_path" && k !== "animals_path")) === J(Object.keys(old.STARTER_UNITS)), "every other starter unit is the same list as before");
ok(Object.keys(old.STARTER_UNITS).every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }), "…and each one's record is unchanged");

console.log("\n2. A new kid joins");
const WR = /^(mastery\/kid[ab](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/colors_path\/(kidStage|enrolled)\/kid[ab])$/;
{ w.G.unitStudies.colors_path = u; const md = w.G.masteryData;
  w.unitStageFormOpen("colors_path", "kida"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
  const it = (md.kida || []).filter(i => i.subject === "Colors");
  ok(J(it.map(i => i.prompt)) === J(["Red", "Blue"]) && it.every(i => i.status === "introduction") && !(md.kida || []).some(i => i.subject === "Color Mixing"), "stage 1: Red and Blue start learning; no mixing card yet", it.map(i => i.prompt));
  ok((md.kida_settings.cat_modes || {}).Colors === "flash" && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "flash deck; targeted writes only", w.G.writes.map(x => x[1]));
  w.G.writes.length = 0;
  w.unitStageFormOpen("colors_path", "kidb"); w.unitStageFormSet("stage", "3"); w.unitStageEnroll();
  const mx = (md.kidb || []).filter(i => i.subject === "Color Mixing");
  ok(J(mx.map(i => i.prompt)) === J(["Red + Yellow", "Yellow + Blue"]) && mx.every(i => i.status === "introduction"), "stage 3: “Red + Yellow” and “Yellow + Blue” start learning", (md.kidb || []).map(i => i.subject + ":" + i.prompt));
  const defs = (md.kidb_settings || {}).definitions || {};
  ok((md.kidb_settings.cat_modes || {})["Color Mixing"] === "flip" && Object.keys(defs).some(k => defs[k] === "Orange") && w.G.writes.every(x => WR.test(x[1])), "a flip deck with its backs saved (… → Orange); targeted writes only", [md.kidb_settings.cat_modes, defs, w.G.writes.map(x => x[1])]);
}

console.log("\n3. 🔗 Hook up a kid who already knows the color names");
const card = (n, i) => ({ id: "c" + i, subject: "Colors", prompt: n, status: "active", tier: "monthly", review_mode: "flash" });
function hooked(extra) {
  const items = ELEVEN.map(card).concat(extra || []).concat([{ id: "s1", subject: "Shapes", prompt: "Circle", status: "active", tier: "weekly" }]);
  const h = boot(HTML, { mastery: { julian: items, julian_custom_items: [{ cat: "Shapes", name: "Circle" }], julian_settings: { cat_modes: { Colors: "flash" }, cat_intro_max: { Colors: 3 } }, kida: [] } });
  h.G.unitStudies.colors_path = h.STARTER_UNITS.colors_path(); h.before = J(items); h.items = items; return h;
}
{ const h = hooked(), sp = h.UA_ATTACH.colors_path;
  ok(sp && J(Object.keys(sp)) === J(["julian"]) && sp.julian.stage === 2 && sp.julian.fill === true && !sp.julian.strayOk && h.UA_ATTACH.shapes_path.julian.stage === 2 && h.UA_ATTACH.letters_path.julian.stage === 1, "one new hook-up row: stage 2 (Light & dark), fill; the Shapes and Letters rows as they were");
  ok(h.uaLocked(h.G.unitStudies.colors_path, "julian") && !h.uaLocked(h.G.unitStudies.colors_path, "kida"), "his plain join is closed (he hooks up instead); any other kid's is open");
  const P = h.uaPlanAttach("colors_path", "julian", 1);
  const paths = P.writes.map(x => x.path);
  ok(P.ok && P.sum.earlier === 11 && P.sum.stray.length === 0 && J(P.sum.added) === J(LD), "the plan: his 11 color cards kept as they are (earlier stage), the 8 Light & dark names added to his list", [P.ok, P.why, P.sum]);
  ok(paths.length === 10 && paths[0] === "unitStudies/colors_path/enrolled/julian" && paths[1] === "unitStudies/colors_path/kidStage/julian" && P.writes[1].value.stage === 2 && paths.slice(2).every(p => /^mastery\/julian_custom_items\/\d+$/.test(p)) && P.writes.slice(2).every(x => x.value.cat === "Colors" && J(Object.keys(x.value)) === J(["cat", "name"])), "writes: enrolled + the stage marker + 8 list entries — never a card, a setting, or a mixing card", paths);
  ok(J(h.items) === h.before && h.G.writes.length === 0, "planning writes nothing and changes no card");
  const t = hooked([card("Teal", 99)]), PT = t.uaPlanAttach("colors_path", "julian", 1);
  ok(!PT.ok && PT.writes.length === 0 && /Teal/.test(PT.why) && /Nothing was changed/.test(PT.why), "a color card the path doesn't have (Teal): refused, named, nothing written", PT.why);
  const l = hooked([Object.assign(card("Light blue", 98), { status: "introduction" })]), PL = l.uaPlanAttach("colors_path", "julian", 1);
  ok(PL.ok && PL.sum.liveKept === 1 && PL.sum.added.length === 7 && PL.sum.added.indexOf("Light blue") < 0, "a Light & dark card he already has is kept, not added twice", [PL.why, PL.sum]);
}

console.log("\n4. The drill card");
{ const v = w.colpMixVis("Red + Yellow"), b = w.colpMixBack("Red + Yellow"), R = w.MAST_COLOR_MAP;
  ok(v.indexOf(R.Red) >= 0 && v.indexOf(R.Yellow) >= 0 && v.indexOf(R.Red) < v.indexOf(">+<") && v.indexOf(">+<") < v.indexOf(R.Yellow), "front: the red swatch, a plus, the yellow swatch");
  ok(v.indexOf(R.Orange) < 0 && !/orange/i.test(v), "front: never the color they make (the child says it)");
  ok(b.indexOf(R.Orange) >= 0 && />Orange</.test(b), "back: the orange swatch with its name");
  const lb = w.colpMixBack("Blue + White"); ok(lb.indexOf(w.COLP_HEX["Light blue"]) >= 0 && />Light blue</.test(lb) && /#9ca3af/.test(w.colpMixVis("Blue + White")), "blue + white → light blue; the white swatch has an edge you can see");
  ok(w.colpMixVis("Red") === null && w.colpMixBack("Red") === "" && w.colpMix("2 + 3") === null, "any other card: nothing");
  ok(once(HTML, 'if(!bigVis&&cat==="Color Mixing"&&typeof colpMixVis==="function") bigVis=colpMixVis(it.prompt)||"";') && once(HTML, '(cat==="Color Mixing"&&typeof colpMixBack==="function"&&colpMixBack(it.prompt))||') && once(HTML, 'cat==="Tens and Ones"||cat==="Color Mixing")?\'the answer\''), "three hook lines in the drill: the front picture, the back, and “tap to see the answer”");
}

console.log("\n5. The notebook");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("    // COLORSPATH (Andrew 2026-12-18"), e = NBSRC.indexOf("  };", a);
  const OLDNB = NBSRC.slice(0, a).replace(/"#6b7280",\n$/, '"#6b7280"\n') + NBSRC.slice(e);
  ok(a > 0 && !/COLORSPATH|light blue/.test(OLDNB) && OLDNB.length < NBSRC.length, "notebooks.js: one small COLORSPATH addition (eight swatch colors)");
  const NB = load(NBSRC), OLD = load(OLDNB);
  const dates = { monday: "1", tuesday: "2", wednesday: "3", thursday: "4", friday: "5" };
  const gen = (L, items) => L.generate("julian", { weekNum: "week26", weekDates: "x", weekData: { dates, tasks: [] }, masteryItems: items });
  const base = ELEVEN.map(n => ({ subject: "Colors", prompt: n, status: "active", tier: "weekly" }));
  const g1 = gen(NB, base), g0 = gen(OLD, base);
  ok(g1.student === g0.student && g1.parent === g0.parent, "a kid with only the 11 color names: the notebook prints exactly as before");
  const ld = [{ subject: "Colors", prompt: "Light blue", status: "introduction" }, { subject: "Colors", prompt: "Dark green", status: "introduction" }];
  const body = (x) => x.student.replace(/<style[\s\S]*?<\/style>/g, "");
  const n1 = body(gen(NB, ld)), n0 = body(gen(OLD, ld));
  ok(/Color it Light blue/.test(n1) && n1.indexOf("background:#93c5fd") >= 0 && n1.indexOf("background:#166534") >= 0, "a kid on Light & dark: “Color it Light blue” with a light blue swatch, dark green with a dark green one");
  ok(n0.indexOf("#93c5fd") < 0 && n0.indexOf("background:#6b7280") >= 0, "…where before it printed a plain gray dot");
  const cm = HTML.indexOf("const MAST_COLOR_MAP={"), M = w.MAST_COLOR_MAP;
  ok(LD.every(n => NBSRC.indexOf('"' + n.toLowerCase() + '": "' + M[n] + '"') > 0), "the notebook's eight swatches are the app's");
}

console.log("\n6. The fixture");
ok(!/COLORSPATH|COLP_STAGES|COLP_HEX|colpMix|colors_path|Color Mixing|Light blue/.test(OLDHTML) && OLDHTML.length < HTML.length, "test_fixtures/colors_path_out.js takes every COLORSPATH change out");
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("colors_path_out.js") >= 0, "test_drill_pause.js takes it out (through test_fixtures/control_chain.js)");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
