// 🖼️ ARTPATH — the Art Path: art words and picture study of famous works as a unit with a drill, for every grade, and the
// notebooks' weekly Art page (look and tell, then draw). Andrew 2026-12-24, on the missing-subjects list of the 3rd–4th grade
// report ("send out tons of sessions and get all the things built and done"; the report: "An Art Path with two sides: art words,
// and picture study of famous works … Notebook page: look and tell, then draw with this week's element. Paintings old enough to
// be free to use can be shown") and his rule 2026-12-18 (everything a kid learns in the notebook comes from a unit that is on and
// feeds the drill). Made-up kids only. Run: node test_art_path.js
//   1. index.html: one ARTPATH block, dated, outside every other block; the registry row is set inside it
//   2. the unit: 15 stages, four decks, legal names, every card with a back
//   3. the Colors Path is its first branch: Stage 3 is the Colors Path's own mixing cards; colors_path itself is untouched
//   4. the pictures: free to use, shown from Wikimedia Commons; a card never shows its own answer
//   5. a new kid joins at stage 1, at stage 3 (with the mixing cards already learned) and at stage 6; targeted writes only
//   6. the notebooks: the Art page in the Pre-K / K, Lucy's and the library notebooks — only from the child's own cards
//   7. the fixture: test_fixtures/art_path_out.js takes ARTPATH out of both files (control_chain.js finds it)
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const A78 = require("./test_fixtures/art78_out.js");   // 🖼️ ART78 (2026-12-28, test_art78.js) adds the 7th–8th grade stages from inside these two blocks: taken out first, so this file tests the path as it was built
const HTML = A78.out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));
const NBSRC = A78.nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));
const FIX = require("./test_fixtures/art_path_out.js");
const OLDHTML = FIX.out(HTML), OLDNB = FIX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const A = "// ARTPATH_START", B = "// ARTPATH_END\n";
function boot(src) {
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const art = src.indexOf(A) < 0 ? "" : src.slice(src.indexOf(A), src.indexOf(B) + B.length);
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2);
  const G = { writes: [], masteryData: {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" } };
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
    ${art}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, unitStageFormOpen, unitStageFormSet, unitStageEnroll, sdoneIs, sdoneNext, COLP_STAGES,
      art: (typeof artDraw==="function") ? { artDraw, artPicUrl, artWordList, artPicList, ART_WORDS, ART_SETS, ART_CREDIT } : null };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_END") && HTML[HTML.indexOf(A) - 1] === "\n", "one ARTPATH block, after the starter units");
{ const marks = (t) => (t.match(/^\/\/ [A-Z0-9_]+_START\b/gm) || []).length;
  ok(marks(HTML) === marks(OLDHTML) + 2, "it brings two marked blocks (ARTPATH and the shared ARTDATA inside it)", [marks(OLDHTML), marks(HTML)]); }
ok(/2026-12-24/.test(blk) && /NOTES_app_blocks\.md § ARTPATH/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/## ARTPATH/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")) && /## NB_ARTPATH/.test(fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8")), "NOTES_app_blocks.md and NOTES_notebook_hub_blocks.md have their sections");
ok(HTML.replace(blk, "") === OLDHTML, "the block is the only change to index.html: no other app line is touched");
const w = boot(HTML), w0 = boot(OLDHTML), K = w.art, u = w.STARTER_UNITS.art_path && w.STARTER_UNITS.art_path();
ok(!w0.STARTER_UNITS.art_path && !w0.art, "without the block there is no art_path");
ok(J(Object.keys(w.STARTER_UNITS).filter(k => k !== "art_path")) === J(Object.keys(w0.STARTER_UNITS)), "every other starter unit keeps its place in the list");

console.log("\n2. The unit");
ok(u && u.id === "art_path" && u.starter === "art_path" && u.starterVer === 1 && u.nbInsert === false && u.title === "Art Path" && u.emoji, "a new starter path: art_path, starterVer 1");
const LABELS = ["Lines", "Shapes and texture", "Mixing colors", "Color families", "Kinds of art", "Picture study: Vincent van Gogh", "Picture study: Claude Monet", "Picture study: Mary Cassatt",
  "Value, pattern and balance", "Picture study: Katsushika Hokusai", "Picture study: Winslow Homer", "Art through time", "Famous pictures: the Renaissance", "Famous pictures: the 1600s", "Famous pictures: the 1800s"];
ok(J(u.stages.map(s => s.n)) === J(LABELS.map((x, i) => i + 1)) && J(u.stages.map(s => s.label)) === J(LABELS) && u.stages.every(s => s.weeklyFrom === 0), "15 stages in order: K–2nd words and artists, 3rd–4th words and artists, 5th–8th words and times in art", u.stages.map(s => s.n + " " + s.label));
const D = {}; u.decks.forEach(d => D[d.key] = d);
ok(u.family === "arts", "it sits in the Art and music family on the Units tab (family: arts)");
{ const gs = u.gradeStart || {}, has = n => u.decks.some(d => d.cards.some(c => c.stage === n));
  ok(J(Object.keys(gs).sort()) === J(["3", "4", "5", "6", "7", "8", "K", "PreK"]) && Object.keys(gs).every(g => has(gs[g].stage) && gs[g].what && !/\.$/.test(gs[g].what)), "a grade start for Pre-K, K and 3rd\u20138th, each on a stage that has cards, with plain words for what it starts with", Object.keys(gs));
  ok(!gs["1"] && !gs["2"], "1st and 2nd are left off: the 1st\u20132nd one-tap button reads those today and its first-day card count is pinned");
  ok(gs.PreK.stage === 1 && gs.K.stage === 1 && gs["3"].stage === 9 && gs["4"].stage === 9 && ["5", "6", "7", "8"].every(g => gs[g].stage === 12), "Pre-K and K start at Lines, 3rd\u20134th at Value, pattern and balance, 5th\u20138th at Art through time"); }
ok(J(u.decks.map(d => d.key)) === J(["Art Words", "Color Mixing", "Famous Pictures", "Artists"]) && u.decks.every(d => d.mode === "flip" && d.groupBy === "family"), "four flip decks: Art Words, Color Mixing, Famous Pictures, Artists");
ok(D["Famous Pictures"].flipFace === "name" && !D["Art Words"].flipFace && !D.Artists.flipFace && D["Famous Pictures"].introCap === 1 && D["Art Words"].introCap === 2, "a picture card shows the picture alone and its name is on the back; one new picture at a time, two new words");
const all = [].concat(...u.decks.map(d => d.cards.map(c => Object.assign({ deck: d.key }, c))));
ok(all.every(c => c.name && c.def && c.family && c.stage >= 1 && c.stage <= 15) && u.decks.every(d => new Set(d.cards.map(c => c.name)).size === d.cards.length), "every card has a name, a back, a family and a stage; names unique in their deck", all.length);
ok(all.every(c => !/[.$#\[\]\/]/.test(c.name) && c.name === c.name.trim() && !/['"<>&]/.test(c.name)), "every name is a legal key with no quote marks", all.filter(c => /[.$#\[\]\/'"<>&]/.test(c.name)).map(c => c.name));
{ const sorted = all.slice().sort((a, b) => a.order - b.order);
  ok(sorted.every((c, i) => c.order === i + 1 && (!i || c.stage >= sorted[i - 1].stage)) && u.stages.every(s => all.some(c => c.stage === s.n)), "the cards are numbered in stage order, and every stage has cards"); }
const st = n => all.filter(c => c.stage === n), per = u.stages.map(s => st(s.n).length);
const WORD_ST = [1, 2, 4, 5, 9, 12], PIC_ST = [6, 7, 8, 10, 11, 13, 14, 15];
ok(WORD_ST.every(n => st(n).every(c => c.deck === "Art Words")) && st(3).every(c => c.deck === "Color Mixing") && PIC_ST.every(n => st(n).every(c => c.deck === "Famous Pictures" || c.deck === "Artists")), "a word stage is all Art Words, stage 3 all Color Mixing, a picture stage is its pictures and their Artists cards");
ok(J(WORD_ST.map(n => st(n).length)) === J([9, 7, 5, 10, 13, 12]) && D["Art Words"].cards.length === 56, "56 art words: lines 9, shapes and texture 7, color families 5, kinds of art 10, value / pattern / balance 13, art through time 12", WORD_ST.map(n => st(n).length));
const words = K.artWordList();
ok(words.length === 56 && words.every(x => /[.!]$/.test(x.m) && x.m.length <= 150 && /^[A-Z]/.test(x.m)) && J(words.map(x => x.w)) === J(D["Art Words"].cards.map(c => c.name)) && words.every(x => D["Art Words"].cards.find(c => c.name === x.w).def === x.m), "each word's back is one or two plain sentences (150 letters at most)", words.filter(x => x.m.length > 150).map(x => x.w));
ok(J(K.ART_WORDS.map(s => s.kind)) === J(["line", "shape", "color", "kinds", "value", "time"]) && words.filter(x => x.p).every(x => /^(Draw|Look|Set) /.test(x.p) && /\.$|\?$/.test(x.p)) && words.filter(x => x.p).length >= 38, "most words carry a “then draw” for the notebook page", words.filter(x => x.p).length);
const H = w.STARTER_HOWTO;
ok(["Art Words", "Famous Pictures", "Artists"].every(k => H[k] && H[k].main.length <= 240 && H[k].kid.length <= 240) && J(H["Color Mixing"]) === J(w0.STARTER_HOWTO["Color Mixing"]), "a How-to for each new deck fits the box; Color Mixing's is left as it was");
ok(!w.UA_ATTACH.art_path && !w.uaLocked(u, "lucy"), "no hook-up row: every kid joins the plain way (Mom picks the stage)");
{ const other = [].concat(...Object.keys(w0.STARTER_UNITS).map(k => { try { const x = w0.STARTER_UNITS[k](); return ((x && x.decks) || []).map(d => d.key); } catch (e) { return []; } }));
  ok(["Art Words", "Famous Pictures", "Artists"].every(k => other.indexOf(k) < 0) && other.indexOf("Color Mixing") >= 0, "no other starter unit has an Art Words, Famous Pictures or Artists deck; Color Mixing is the Colors Path's"); }

console.log("\n3. The Colors Path is its first branch");
{ const cp = w.STARTER_UNITS.colors_path(), cp0 = w0.STARTER_UNITS.colors_path();
  ok(J(cp) === J(cp0), "colors_path itself is untouched: the same record with and without the Art Path");
  const mix = cp.decks.find(d => d.key === "Color Mixing").cards, mine = D["Color Mixing"].cards;
  ok(mine.length === 8 && J(mine.map(c => [c.name, c.def, c.family])) === J(mix.map(c => [c.name, c.def, c.family])) && mine.every(c => c.stage === 3), "Stage 3, Mixing colors, is the Colors Path's own 8 mixing cards: the same deck, names, backs and families", mine.map(c => c.name));
  ok(!Object.keys(u.visuals).some(k => /^Color Mixing_/.test(k)), "…and no picture of its own for them (the drill draws the two colors, as it does today)");
  // a child who learned mixing on the Colors Path: the stage is already done here and is passed over
  const onLadder = mix.map(c => ({ subject: "Color Mixing", prompt: c.name, status: "active" }));
  ok(w.sdoneIs(u, "kida", 3, onLadder) && w.sdoneNext(u, "kida", 2, onLadder).next.n === 4 && J(w.sdoneNext(u, "kida", 2, onLadder).skipped.map(s => s.n)) === J([3]), "a child with all 8 mixing cards on the ladder: stage 3 counts as done, and after stage 2 the next stage is 4");
  const part = onLadder.map((x, i) => i ? x : Object.assign({}, x, { status: "introduction" }));
  ok(!w.sdoneIs(u, "kida", 3, part) && w.sdoneNext(u, "kida", 2, part).next.n === 3 && w.sdoneNext(u, "kida", 2, []).next.n === 3, "a child still learning one of them, or with none, gets stage 3 as usual");
  ok(/first branch/.test(blk) && /Colors Path already has that stage/.test(u.desc), "the block and the unit's own words say so");
}

console.log("\n4. The pictures");
const pics = K.artPicList(), V = u.visuals;
ok(J(pics.map(p => p.t)) === J(D["Famous Pictures"].cards.map(c => c.name)) && pics.every(p => D["Famous Pictures"].cards.find(c => c.name === p.t).def === p.by + ", " + p.y), "one Famous Pictures card a picture; its saved back is the artist and the year", pics.length);
ok(J(PIC_ST.map(n => st(n).filter(c => c.deck === "Famous Pictures").length)) === J(K.ART_SETS.map(s => s.pics.length)) && K.ART_SETS.every(s => s.pics.length >= 3 && s.pics.length <= 6), "three to six pictures in each of the eight sets", K.ART_SETS.map(s => s.pics.length));
ok(J(K.ART_SETS.map(s => s.pics.length)) === J([5, 6, 3, 3, 3, 4, 4, 6]) && pics.length === 34, "34 pictures, the ones whose address was fetched and looked at on 2026-12-24", K.ART_SETS.map(s => s.pics.length));
// free to use: every maker died over 100 years before the day this was written (2026-12-24)
const DIED = { "Vincent van Gogh": 1890, "Claude Monet": 1926, "Mary Cassatt": 1926, "Katsushika Hokusai": 1849, "Winslow Homer": 1910, "Jan van Eyck": 1441, "Leonardo da Vinci": 1519, "Albrecht Dürer": 1528, "Raphael": 1520,
  "Pieter Bruegel the Elder": 1569, "Rembrandt van Rijn": 1669, "Diego Velázquez": 1660, "Johannes Vermeer": 1675, "Caspar David Friedrich": 1840, "J. M. W. Turner": 1851, "Emanuel Leutze": 1868, "James McNeill Whistler": 1903,
  "Pierre-Auguste Renoir": 1919, "Georges Seurat": 1891 };
ok(pics.every(p => DIED[p.by] && DIED[p.by] <= 1926 && parseInt(/\d{4}/.exec(p.y)[0], 10) <= 1906), "every picture is free to use: made by 1906, by an artist who died in 1926 or before", pics.filter(p => !DIED[p.by]).map(p => p.by));
ok(pics.every(p => { const f = decodeURIComponent(p.f), h = crypto.createHash("md5").update(f).digest("hex"); return p.h === h[0] + "/" + h.slice(0, 2) && /\.jpe?g$/i.test(f) && !/[ "'()]/.test(p.f); }), "each picture's Wikimedia Commons address is built the way Commons builds it (from its file name)");
ok(pics.every(p => { const v = V["Famous Pictures_" + p.t]; return v && v.imageUrl === K.artPicUrl(p) && [500, 960, 330].indexOf(p.w || 500) >= 0 && /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/thumb\/[0-9a-f]\/[0-9a-f]{2}\/[^\/]+\/(500|960|330)px-[^\/]+$/.test(v.imageUrl) && v.imageUrl.indexOf("/" + (p.w || 500) + "px-") > 0 && v.credit === K.ART_CREDIT; }), "every picture card has its picture, at the Commons width that was checked (500, or the row's own w), with a credit");
ok(Object.keys(V).every(k => { const v = V[k]; return !v.credit || (v.credit === "Public domain · Wikimedia Commons" && pics.every(p => v.credit.indexOf(p.by) < 0)); }), "the credit never names the artist (a card may be asking for it)");
ok(new Set(pics.map(p => p.f)).size === pics.length && pics.every(p => p.look && p.look.length >= 60 && p.look.length <= 260 && p.draw && /^Draw /.test(p.draw) && ["portrait", "landscape", "seascape", "still", "room", "town", "flowers", "people", "animal"].indexOf(p.kind) >= 0), "every picture has what to notice together, a “then draw” and its kind", pics.filter(p => !p.look || p.look.length > 260).map(p => p.t));
const who = D.Artists.cards;
ok(who.every(c => /\?$/.test(c.name) && c.name.toLowerCase().indexOf(String(c.def).toLowerCase()) < 0 && String(c.def).length <= 70), "every Artists card is a question that does not hold its own answer", who.filter(c => c.name.toLowerCase().indexOf(String(c.def).toLowerCase()) >= 0).map(c => c.name));
ok(K.ART_SETS.filter(s => s.who).every(s => { const by = s.pics[0].by; return s.pics.every(p => p.by === by) && s.label === "Picture study: " + by && s.who[0][1] === by && s.who.length >= 3 && s.who.every(c => c[0].indexOf(by) < 0 || c[1] !== by) && V["Artists_" + s.who[0][0]] && V["Artists_" + s.who[0][0]].imageUrl === K.artPicUrl(s.pics[0]); }) && K.ART_SETS.filter(s => s.who).length === 5,
  "a one-artist set (five of them): its first Artists card asks who made one or two of its pictures, and shows the set's first picture");
ok(K.ART_SETS.filter(s => s.who).every(s => { const q = s.who[0][0], named = s.pics.filter(p => q.indexOf(p.t) >= 0); return named.length === 1 || named.length === 2; }), "…and the pictures it names (one or two) are in the set");
ok(K.ART_SETS.filter(s => !s.who).every(s => s.pics.every(p => { const c = who.find(c => c.name === "Who painted " + p.t + "?"); return c && c.def === p.by && c.stage === s.n && V["Artists_" + c.name] && V["Artists_" + c.name].imageUrl === K.artPicUrl(p); })) && K.ART_SETS.filter(s => !s.who).length === 3,
  "a set that mixes artists (three of them): one “Who painted …?” card a picture, with that picture on its front");
ok(K.ART_SETS.filter(s => !s.who).every(s => s.pics.every((p, i) => !i || parseInt(/\d{4}/.exec(p.y)[0], 10) >= parseInt(/\d{4}/.exec(s.pics[i - 1].y)[0], 10))), "the times-in-art sets go in the order the pictures were made");
// the drawings
const drawn = words.filter(x => x.d);
ok(drawn.length >= 22 && drawn.every(x => { const s = K.artDraw(x.d, 400), v = V["Art Words_" + x.w]; return /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 200 120" width="400" height="240">.+<\/svg>$/.test(s) && !/<text|NaN|undefined/.test(s) && v && v.svg === "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s); }) && K.artDraw("nope", 10) === "",
  "an art word with a drawing shows it on the card: a code-drawn picture with no word on it", drawn.length);
ok(drawn.every(x => (K.artDraw(x.d, 100).match(/<[a-z]+ [^>]*>/g) || []).every(tag => { const at = (tag.match(/ [a-z-]+="/g) || []); return new Set(at).size === at.length; })), "every drawing is well-formed (no attribute twice in a tag)");
ok(new Set(drawn.map(x => K.artDraw(x.d, 100))).size === drawn.length && words.filter(x => !x.d).every(x => !V["Art Words_" + x.w]), "each drawing is its own; a word without one shows the word alone");
ok(Object.keys(V).every(k => !/[.$#\[\]\/]/.test(k)) && Object.keys(V).length === drawn.length + pics.length + K.ART_SETS.filter(s => s.who).length + K.ART_SETS.filter(s => !s.who).reduce((n, s) => n + s.pics.length, 0), "every picture key is a legal key, and there is none left over", Object.keys(V).length);

console.log("\n5. A new kid joins");
const WR = /^(mastery\/kid[abc](_custom_items|_visuals(\/[^\/]+)?|_settings\/(cat_modes|cat_intro_max|cat_face|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/art_path\/(kidStage|enrolled)\/kid[abc])$/;
{ w.G.unitStudies.art_path = u; const md = w.G.masteryData, mineOf = (k) => (md[k] || []).filter(i => ["Art Words", "Color Mixing", "Famous Pictures", "Artists"].indexOf(i.subject) >= 0);
  w.unitStageFormOpen("art_path", "kida"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
  ok(J(mineOf("kida").map(i => i.subject + ":" + i.prompt)) === J(["Art Words:Line", "Art Words:Straight line"]) && mineOf("kida").every(i => i.status === "introduction"), "stage 1: the first two line words start learning", mineOf("kida").map(i => i.subject + ":" + i.prompt));
  const defs = (md.kida_settings || {}).definitions || {};
  ok((md.kida_settings.cat_modes || {})["Art Words"] === "flip" && defs["Zigzag line"] === words.find(x => x.w === "Zigzag line").m && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "a flip deck with its backs saved; targeted writes only", w.G.writes.map(x => x[1]));
  ok(J(((md.kida_settings || {}).cat_instructions || {})["Art Words"]) === J(H["Art Words"].main), "the How-to rides along to the drill");
  // stage 3 for a kid who already has the mixing cards from the Colors Path: nothing is made twice
  w.G.writes.length = 0;
  const had = D["Color Mixing"].cards.map((c, i) => ({ id: "mix" + i, subject: "Color Mixing", prompt: c.name, status: "active" }));
  md.kidb = had.map(x => Object.assign({}, x));
  w.unitStageFormOpen("art_path", "kidb"); w.unitStageFormSet("stage", "3"); w.unitStageEnroll();
  ok(J(mineOf("kidb").map(i => [i.id, i.prompt, i.status])) === J(had.map(x => [x.id, x.prompt, x.status])), "stage 3 for a child who learned mixing on the Colors Path: the same 8 cards, none made twice, none sent back to learning", mineOf("kidb").map(i => i.prompt + ":" + i.status));
  ok(w.G.writes.every(x => WR.test(x[1])), "…targeted writes only", w.G.writes.map(x => x[1]));
  // stage 6: the first picture and the first Artists card
  w.G.writes.length = 0;
  w.unitStageFormOpen("art_path", "kidc"); w.unitStageFormSet("stage", "6"); w.unitStageEnroll();
  const s6 = mineOf("kidc");
  ok(J(s6.map(i => i.subject + ":" + i.prompt).sort()) === J(["Artists:" + K.ART_SETS[0].who[0][0], "Famous Pictures:" + K.ART_SETS[0].pics[0].t]) && s6.every(i => i.status === "introduction") && w.G.writes.every(x => WR.test(x[1])), "stage 6 (Vincent van Gogh): one picture and one Artists card start learning; targeted writes only", [s6.map(i => i.subject + ":" + i.prompt), w.G.writes.map(x => x[1])]);
  const pc = s6.find(i => i.subject === "Famous Pictures");
  ok(pc && (!pc.imageUrl || pc.imageUrl === K.artPicUrl(K.ART_SETS[0].pics[0])) && s6.every(i => !i.emoji), "the picture card carries the picture's address or none at all (the live picture comes from the unit)");
}

console.log("\n6. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_ARTPATH_START"), e = NBSRC.indexOf("  // NB_ARTPATH_END\n");
  ok(a > 0 && e > a && once(NBSRC, "// NB_ARTPATH_START") && /2026-12-24/.test(NBSRC.slice(a, e)) && !FB.test(NBSRC.slice(a, e)) && /NOTES_notebook_hub_blocks\.md § NB_ARTPATH/.test(NBSRC.slice(a, e)), "notebooks.js: one NB_ARTPATH block, dated, writes nothing");
  { const cut = (s, ind) => { const i = s.indexOf(ind + "// ARTDATA_START"), j = s.indexOf(ind + "// ARTDATA_END\n"); return (i < 0 || j < 0) ? null : s.slice(i, j).split("\n").map(l => l.slice(0, ind.length) === ind ? l.slice(ind.length) : l).join("\n"); };
    const ix = cut(HTML, ""), nbd = cut(NBSRC, "  ");
    ok(ix && nbd && ix === nbd && once(HTML, "// ARTDATA_START") && once(NBSRC, "// ARTDATA_START"), "the words, pictures and drawings (ARTDATA) are the same text in notebooks.js and index.html"); }
  ok((NBSRC.match(/^    (?:var artw = artWeek\(|if \(artw\) )[^\n]*\/\/ NB_ARTPATH[^\n]*\n/gm) || []).length === 5, "five hook-up lines, each marked NB_ARTPATH: one in the Pre-K / K notebook, two in Lucy's, two in the library's");
  const NB = load(NBSRC), OLD = load(OLDNB);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const C = (s, p, st) => ({ subject: s, prompt: p, status: st || "active" });
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, JSON.parse(J(extra || {})));
  const page = (h, lab) => { const i = h.indexOf('<div class="page-label">' + (lab || "Art — Week")); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const txt = (h) => h.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  const other = [C("Colors", "Red"), C("Calendar", "What day comes after Sunday?", "introduction"), C("Color Mixing", "Red + Yellow"), C("Color Mixing", "Yellow + Blue", "introduction")];
  const W = (list, learn) => list.map(x => C("Art Words", x, (learn || []).indexOf(x) >= 0 ? "introduction" : "active"));
  const upTo = (n, learn) => W(words.filter(x => x.n <= n).map(x => x.w), learn);
  const P = (t, st) => C("Famous Pictures", t, st);
  const wordsOf = (pg) => { const m = /<div class="art-words"[^>]*>([\s\S]*?)<\/div>/.exec(pg); return m ? txt(m[1]).replace("My art words", "").trim() : ""; };
  const ASK = { line: "What kinds of lines can you find?", shape: "What shapes can you find?", color: "Which colors did the artist use most?", kinds: "What kind of picture is it?", value: /Where is the lightest part\?|What is in the foreground\?/, time: "About when was it made?" };
  const asksOf = (pg) => Object.keys(ASK).filter(k => typeof ASK[k] === "string" ? pg.indexOf(ASK[k]) >= 0 : ASK[k].test(pg));
  const sn = pics.find(p => p.t === "The Starry Night"), sf = pics.find(p => p.t === "Sunflowers");
  const KIDS = [["the Pre-K / K notebook", "julian", {}, false], ["Lucy's", "lucy", {}, true], ["the library's (2nd grade)", "zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }, true],
    ["the library's (4th grade)", "zed", { kidName: "Andrew", grade: "4th grade", notebookType: "lib34" }, true], ["the library's (5th grade)", "zed", { kidName: "Andrew", grade: "5th grade", notebookType: "lib56" }, true],
    ["the library's (7th grade)", "zed", { kidName: "Andrew", grade: "7th grade", notebookType: "lib78" }, true]];
  KIDS.forEach(([label, kid, ex, write]) => {
    const g0 = NB.generate(kid, ctx(kid, other, ex)), o0 = OLD.generate(kid, ctx(kid, other, ex));
    ok(J(g0) === J(o0) && g0.student.indexOf("art-b") < 0 && !page(g0.student), label + ": with no Art Path cards (Colors Path mixing cards alone) the whole notebook is byte for byte as before");
    // a picture being learned, two line words being learned
    const g1 = NB.generate(kid, ctx(kid, other.concat(upTo(5, ["Zigzag line", "Wavy line"]), [P(sn.t, "introduction"), P(sf.t)]), ex)), pg = page(g1.student);
    ok(pg && g1.student.split('<div class="page-label">Art — Week').length === 2, label + ": one Art page for a kid with Art Path cards");
    ok(g1.student.split(pg).join("").replace(/\n+/g, "\n") === g0.student.replace(/\n+/g, "\n"), label + ": that page is the only difference in the child's book");
    ok(pg.indexOf('src="' + K.artPicUrl(sn).replace(/&/g, "&amp;") + '"') > 0 && (pg.match(/<img class="art-img"/g) || []).length === 1 && /class="art-name"[^>]*>The Starry Night <span[^>]*>· Vincent van Gogh · 1889<\/span>/.test(pg) && pg.indexOf("What is this picture called?") < 0,
      label + ": the picture being learned is the one shown, with its name, artist and year under it");
    ok(pg.indexOf("Look at the picture for one whole minute") > 0 && pg.indexOf("Cover it up") > 0 && pg.indexOf("Tell " + (write ? "someone" : "a grown-up") + " everything you remember") > 0, label + ": look and tell — look for a minute, cover it, tell all you remember");
    ok(wordsOf(pg) === "Zigzag line Wavy line" && pg.indexOf("Then draw") > 0 && /class="art-task"[^>]*>Draw (mountains or lightning using zigzag lines|a boat on the water\. Use wavy lines for the water)\.</.test(pg), label + ": the words being learned at the top; then draw uses one of them", wordsOf(pg));
    const asks = asksOf(pg);
    ok(asks.length === 3 && asks.indexOf("line") >= 0 && asks.every(k => ["line", "shape", "color", "kinds"].indexOf(k) >= 0), label + ": three asks about the picture, from the kinds the drill has reached, with lines (being learned) among them", asks);
    ok((pg.match(/class="art-line"/g) || []).length === (write ? asks.filter(k => k !== "kinds").length : 0), label + (write ? ": a line to write each answer on" : ": no writing lines — the child tells a grown-up"));
    if (asks.indexOf("kinds") >= 0) ok((pg.match(/class="art-pick"/g) || []).length === 5 && !/art-pick"[^>]*(checked|data-|font-weight:800)/.test(pg) && txt(pg).indexOf("portrait landscape seascape still life something else") > 0, label + ": the kinds of picture are all there to circle, drawn the same way");
    ok(txt(pg).indexOf(sn.look.slice(0, 30)) < 0 && words.every(x => txt(pg).indexOf(x.m) < 0), label + ": what to notice and the words' meanings are not on the child's page");
    // a learned picture: its name is asked for where there are lines to write on
    const g2 = NB.generate(kid, ctx(kid, upTo(5).concat([P(sn.t)]), ex)), p2 = page(g2.student);
    if (write) ok(p2.indexOf("What is this picture called?") > 0 && p2.indexOf("Who made it?") > 0 && txt(p2).indexOf("The Starry Night") < 0 && txt(p2).indexOf("van Gogh") < 0 && p2.indexOf("art-name\"") < 0, label + ": a learned picture asks for its name and its maker, and the page does not tell them");
    else ok(/class="art-name"[^>]*>The Starry Night/.test(p2) && p2.indexOf("What is this picture called?") < 0, label + ": a learned picture still carries its name (a grown-up reads the page)");
    ok(/class="art-task"[^>]*>Draw /.test(p2), label + ": with no word being learned, then draw still gives one thing to draw");
    // art words and no picture yet: the art word hunt
    const g3 = NB.generate(kid, ctx(kid, W(["Line", "Straight line", "Curved line", "Zigzag line"], ["Curved line", "Zigzag line"]), ex)), p3 = page(g3.student);
    ok(p3 && p3.indexOf("<img") < 0 && p3.indexOf("an art word hunt") > 0 && (p3.match(/class="art-find"/g) || []).length === 3 && p3.indexOf("Look at the picture") < 0 && asksOf(p3).length === 0, label + ": art words and no picture card yet → an art word hunt (three drawn lines to find), no picture asks");
    ok(["curved", "zigzag", "straight"].every(k => p3.indexOf(K.artDraw(k, 130)) > 0) && p3.indexOf(K.artDraw("zigzag", 130)) < p3.indexOf(K.artDraw("straight", 130)) && p3.indexOf(K.artDraw("wavy", 130)) < 0, label + ": the hunt shows the drill's own drawings, the words being learned first, and none the child has no card for");
    // the grown-up's side
    const par = g1.parent || "";
    if (kid !== "julian") ok(par.indexOf(sn.look.replace(/&/g, "&amp;")) > 0 && par.indexOf("The Starry Night, by Vincent van Gogh, 1889.") > 0 && par.indexOf("picture study the old way") > 0 && (g0.parent || "").indexOf("picture study") < 0, label + ": the grown-up's pages name the picture and say what to notice together");
    else ok(J(g1.parent) === J(g0.parent), label + ": the grown-up's guide is unchanged (the page itself carries the picture's name)");
  });
  // the asks follow the drill
  { const ex = KIDS[2][2], lib = (items, wk) => page(NB.generate("zed", ctx("zed", items, ex, wk)).student);
    ok(J(asksOf(lib(upTo(1).concat([P(sn.t, "introduction")])))) === J(["line", "shape", "color"]), "the asks reach as far as the child's furthest card: a picture card (stage 6) with only line words asks about lines, shapes and color", asksOf(lib(upTo(1).concat([P(sn.t, "introduction")]))));
    const seen = {}; for (let n = 1; n <= 12; n++) asksOf(lib(upTo(12).concat([P(sn.t)]), "week" + n)).forEach(k => seen[k] = 1);
    ok(J(Object.keys(seen).sort()) === J(["color", "kinds", "line", "shape", "time", "value"]), "a child through stage 12 is asked every kind over the weeks, three at a time", Object.keys(seen));
    ok(lib(upTo(4).concat([P(sn.t)])).indexOf("Are they warm or cool?") > 0 && lib(upTo(2).concat([C("Color Mixing", "Red + Yellow"), P(sn.t)]), "week1").indexOf("Are they warm or cool?") < 0, "“warm or cool?” is asked only once the child has those two cards");
    const turns = {}; for (let n = 1; n <= 8; n++) { const m = /src="[^"]*\/\d+px-([^"]+)"/.exec(lib(upTo(5).concat(K.ART_SETS[0].pics.map(p => P(p.t))), "week" + n)); if (m) turns[m[1]] = 1; }
    ok(Object.keys(turns).length === K.ART_SETS[0].pics.length, "learned pictures take turns by week: all of the set's pictures come round in eight weeks", Object.keys(turns).length);
    ok(!lib([C("Art Words", "A word of some other deck"), C("Famous Pictures", "My own picture"), C("Artists", "Who painted The Starry Night and Sunflowers?")]), "cards with these deck names that are not this unit's (and an Artists card alone) print no page");
    const g7 = NB.generate("zed", ctx("zed", upTo(12, ["Impressionism"]).concat([P("Mona Lisa", "introduction")]), KIDS[5][2])), p7 = page(g7.student);
    ok(/class="art-name"[^>]*>Mona Lisa <span[^>]*>· Leonardo da Vinci · about 1503</.test(p7) && asksOf(p7).indexOf("time") >= 0 && /class="art-task"[^>]*>Draw the view from a window with quick dabs of color/.test(p7), "7th grade: the Mona Lisa with its time asked about, and a then draw from Impressionism (being learned)", asksOf(p7));
    const gd = NB.generate("zed", ctx("zed", upTo(12).concat([P("Mona Lisa")]), KIDS[5][2]));
    ok(gd.parent.indexOf("A portrait: a picture of a person.") > 0 || asksOf(page(gd.student)).indexOf("kinds") < 0, "when the kind of picture is asked, the grown-up's page has it");
    ok(NB.generate("zed", ctx("zed", upTo(5).concat([P(sn.t, "introduction")]), ex)).parent.indexOf("Art — look and tell, then draw, from the 🖼️ Art Path drill cards") > 0, "the library's guide page lists the Art page and where it comes from");
    const gl = NB.generate("zed", ctx("zed", upTo(5).concat([P(sn.t, "introduction")]), ex)).student;
    ok(gl.indexOf("Art — Week") < gl.lastIndexOf('<div class="page-label">End of') && gl.indexOf("Art — Week") > 0, "the library notebook: End of week stays the last page", gl.match(/<div class="page-label">[^<]*/g).slice(-3)); }
  { const gj = NB.generate("julian", ctx("julian", upTo(1).concat([C("Animal Homes", "Where does a cow live?"), C("Animal Groups", "What is a mammal?")]), {})).student, labs = gj.match(/<div class="page-label">[^<]*/g) || [];
    ok(labs.length && /Animal Study/.test(labs[labs.length - 1]) && labs.some(l => /Art — Week/.test(l)), "the Pre-K / K notebook: the Animal study page stays last", labs.slice(-3)); }
}

console.log("\n7. The fixture");
ok(FIX.controlChain === "2026-12-24u" && OLDHTML.indexOf("ARTPATH") < 0 && OLDHTML.indexOf("art_path") < 0 && FIX.out(OLDHTML) === OLDHTML, "art_path_out.out takes the whole block out of index.html, and leaves a tree without it alone");
ok(!/\bartw\b|\bartWeek\b|ART_SETS|NB_ARTPATH/.test(OLDNB) && FIX.nb(OLDNB) === OLDNB && NBSRC.length - OLDNB.length > 20000, "art_path_out.nb takes the block and its five hook-up lines out of notebooks.js");
{ const chain = require("./test_fixtures/control_chain.js");
  ok(chain.stripNew(HTML).indexOf("ARTPATH") < 0, "control_chain.js finds it by itself"); }
ok(fs.readFileSync(__filename, "utf8").indexOf("/Users/" + "adriennehowe") < 0, "this test reads the index.html beside it");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
