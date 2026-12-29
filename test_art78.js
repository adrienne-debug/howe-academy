// 🖼️ ART78 — the Art Path goes on for 7th and 8th grade: the art of the 1900s, as six more stages (16 to 21) in the decks the
// path already has, and the notebooks' weekly Art page following them. Adrienne 2026-12-28: 7th–8th grade notebooks done the way
// 3rd–4th and 5th–6th were ("let's get that rolling"); piece 17 of the 7th–8th build list: "New stages on the Art Path. 1900s
// art. Many pictures from then are not free to use, so the choice of pictures is limited". Her rule 2026-12-18: everything a kid
// learns in the notebook comes from a unit that is on and feeds the drill. Made-up kids only. Run: node test_art78.js
//   1. index.html: one ART78 block, the last thing inside ARTPATH; taking it out is the fixture
//   2. the unit: 21 stages; nothing below stage 16 changes; starterVer 2
//   3. the pictures: every one clearly free to use, by a rule the test can check; the artists left out have no picture
//   4. a new kid joins at stage 16, 17, 19 and 21; targeted writes only
//   5. the notebooks: no card from stage 16 on → every page as before; the style / mood ask; the Look it up box
//   6. in a browser (skipped without Playwright or with NO_CHROME=1): the fullest page stays on its sheet
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FIX = require("./test_fixtures/art78_out.js");
const OLDHTML = FIX.out(HTML), OLDNB = FIX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const A = "// ARTPATH_START", B = "// ARTPATH_END\n", A78 = "// ART78_START", B78 = "// ART78_END\n";
function boot(src) {
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const art = src.slice(src.indexOf(A), src.indexOf(B) + B.length);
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
    return { STARTER_UNITS, STARTER_HOWTO, unitStageFormOpen, unitStageFormSet, unitStageEnroll, sdoneNext,
      art: { artDraw, artPicUrl, artWordList, artPicList, ART_WORDS, ART_SETS, ART_CREDIT, FROM: (typeof ART78_FROM !== "undefined") ? ART78_FROM : 0, know: (typeof art78Know === "function") ? art78Know() : [] } };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const blk = HTML.slice(HTML.indexOf(A78), HTML.indexOf(B78) + B78.length);
ok(once(HTML, A78) && once(HTML, B78) && HTML.indexOf(A78) > HTML.indexOf(A) && HTML.slice(HTML.indexOf(B78) + B78.length).indexOf(B) === 0 && HTML[HTML.indexOf(A78) - 1] === "\n", "one ART78 block, the last thing inside ARTPATH");
ok(/Adrienne 2026-12-28/.test(blk) && /2026-12-18/.test(blk) && /NOTES_app_blocks\.md § ART78/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with her words and the notes pointer; no Firebase in the block; no 🔀");
ok(/## ART78/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")) && /## NB_ART78/.test(fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8")), "NOTES_app_blocks.md and NOTES_notebook_hub_blocks.md have their sections");
ok(HTML.replace(blk, "") === OLDHTML && !/ART78|art78/.test(OLDHTML) && FIX.out(OLDHTML) === OLDHTML, "the block is the whole change to index.html: the fixture takes it out, and nothing outside it names its pieces");
ok(!/STAGEDONE|light blue|GRADE78|GRADE56/.test(blk), "it keeps out of the words other tests look for");
const w = boot(HTML), w0 = boot(OLDHTML), K = w.art, u = w.STARTER_UNITS.art_path(), u0 = w0.STARTER_UNITS.art_path();

console.log("\n2. The unit");
const NEW = [[16, "Modern art: new ways to see"], [17, "Famous pictures: a new century"], [18, "Famous pictures: shape and color set free"], [19, "Famous pictures: America in paint and photographs"], [20, "Art since 1945"], [21, "Artists to know: the 1900s"]];
ok(u.stages.length === 21 && J(u.stages.map(s => s.n)) === J(u.stages.map((s, i) => i + 1)) && J(u.stages.slice(15).map(s => [s.n, s.label])) === J(NEW) && u.stages.every(s => s.weeklyFrom === 0) && K.FROM === 16, "21 stages in order; the six new ones are 16 to 21", u.stages.slice(15).map(s => s.n + " " + s.label));
ok(J(u.stages.slice(0, 15)) === J(u0.stages), "stages 1 to 15 keep their numbers and labels");
const D = {}, D0 = {}; u.decks.forEach(d => D[d.key] = d); u0.decks.forEach(d => D0[d.key] = d);
ok(J(u.decks.map(d => d.key)) === J(u0.decks.map(d => d.key)) && u.decks.every(d => { const o = D0[d.key], c = Object.assign({}, d), c0 = Object.assign({}, o); delete c.cards; delete c0.cards; return J(c) === J(c0); }), "the same four decks, set up the same way: no new deck");
ok(u.decks.every(d => J(d.cards.filter(c => c.stage < 16).map(c => [c.name, c.def, c.family, c.stage])) === J(D0[d.key].cards.map(c => [c.name, c.def, c.family, c.stage]))), "every card below stage 16 is as it was: name, back, family and stage");
{ const old = [].concat(...u0.decks.map(d => d.cards)).sort((a, b) => a.order - b.order), now = [].concat(...u.decks.map(d => d.cards)).sort((a, b) => a.order - b.order);
  ok(J(now.slice(0, old.length).map(c => [c.name, c.order])) === J(old.map(c => [c.name, c.order])) && now.every((c, i) => c.order === i + 1 && (!i || c.stage >= now[i - 1].stage)), "the old cards keep their order numbers; the new cards are numbered after them, in stage order"); }
ok(u.starterVer === 2 && u0.starterVer === 1 && u.desc.indexOf(u0.desc) === 0 && /7th and 8th grade/.test(u.desc) && /still under copyright/.test(u.desc), "starterVer 2 (a family that has the path gets ＋ Add the new stages); the unit's own words say what is new");
ok(J(u.gradeStart) === J(u0.gradeStart) && u.family === "arts" && u.id === "art_path" && u.nbInsert === false, "the grade starts, the family and the id are not touched (the 7th–8th one-tap start has its own block)");
const all = [].concat(...u.decks.map(d => d.cards.map(c => Object.assign({ deck: d.key }, c)))), fresh = all.filter(c => c.stage >= 16), st = n => fresh.filter(c => c.stage === n);
ok(fresh.every(c => c.name && c.def && c.family && !/[.$#\[\]\/'"<>&]/.test(c.name) && c.name === c.name.trim()) && u.decks.every(d => new Set(d.cards.map(c => c.name)).size === d.cards.length), "every new card has a name, a back and a family; a legal key with no quote marks; unique in its deck", fresh.filter(c => /[.$#\[\]\/'"<>&]/.test(c.name)).map(c => c.name));
ok([16, 20].every(n => st(n).length && st(n).every(c => c.deck === "Art Words")) && [17, 18, 19].every(n => st(n).every(c => c.deck === "Famous Pictures" || c.deck === "Artists")) && st(21).every(c => c.deck === "Artists") && !fresh.some(c => c.deck === "Color Mixing"),
  "stages 16 and 20 are Art Words, 17 to 19 are pictures with their Artists cards, 21 is Artists cards alone");
ok(J([16, 17, 18, 19, 20, 21].map(n => st(n).length)) === J([18, 10, 12, 12, 16, 16]), "84 new cards: 18 words, 5 + 6 + 6 pictures with a who card each, 16 words, 16 artists", [16, 17, 18, 19, 20, 21].map(n => st(n).length));
const words = K.artWordList().filter(x => x.n >= 16);
ok(words.length === 34 && words.every(x => /[.!]$/.test(x.m) && x.m.length <= 150 && /^[A-Z]/.test(x.m) && x.kind === "modern" && !x.d), "34 new art words, each back one or two plain sentences (150 letters at most), all of the kind “modern”", words.filter(x => x.m.length > 150).map(x => x.w + " " + x.m.length));
ok(words.filter(x => x.p).every(x => /^(Draw|Look|Set) /.test(x.p) && /\.$|\?$/.test(x.p)) && words.filter(x => x.p).length >= 22, "most of them carry a “then draw” for the notebook page", words.filter(x => x.p).length);
ok(["Fauvism", "Expressionism", "Cubism", "Surrealism", "Regionalism", "Harlem Renaissance", "Abstract Expressionism", "Pop art", "Collage", "Mural", "Copyright", "Public domain"].every(x => words.some(y => y.w === x)), "the styles and ways of making of the 1900s are there, and so are copyright and public domain");

console.log("\n3. The pictures");
const pics = K.artPicList().filter(p => p.n >= 16), SETS = K.ART_SETS.filter(s => s.n >= 16), rows = [].concat(...SETS.map(s => s.pics)), V = u.visuals;
ok(pics.length === 17 && J(SETS.map(s => s.pics.length)) === J([5, 6, 6, 0]), "17 pictures in three sets; the last set has none", SETS.map(s => s.pics.length));
// free to use, two plain ways. "old": the maker died in 1955 or before (70 years gone by 2026) AND the work was made in 1930 or before (95 years gone by 2026).
const DIED = { "Edvard Munch": 1944, "Henri Rousseau": 1910, "Paul Cézanne": 1906, "Henri Matisse": 1954, "Umberto Boccioni": 1916, "Franz Marc": 1916, "Juan Gris": 1927, "Wassily Kandinsky": 1944, "Kazimir Malevich": 1935, "Paul Klee": 1940,
  "Piet Mondrian": 1944, "Alfred Stieglitz": 1946, "George Bellows": 1925, "Lewis Hine": 1940, "Grant Wood": 1942 };
const USGOV = { "Migrant Mother": "Dorothea Lange", "The Tetons and the Snake River": "Ansel Adams" };   // made on the government's payroll: the Resettlement Administration (1936) and the National Park Service (1942)
const yr = p => parseInt(/\d{4}/.exec(p.y)[0], 10);
ok(rows.every(p => p.free === "old" || p.free === "usgov") && rows.filter(p => p.free === "old").every(p => DIED[p.by] && DIED[p.by] <= 1955 && yr(p) <= 1930) && rows.filter(p => p.free === "old").length === 15,
  "15 are free the “old” way: the maker died in 1955 or before and the picture was made in 1930 or before", rows.filter(p => p.free === "old" && !(DIED[p.by] <= 1955 && yr(p) <= 1930)).map(p => p.t));
ok(J(rows.filter(p => p.free === "usgov").map(p => [p.t, p.by])) === J(Object.keys(USGOV).map(t => [t, USGOV[t]])) && rows.filter(p => p.free === "usgov").every(p => p.v === "photo"), "2 are free the “usgov” way: photographs made for the United States government");
ok(K.know.length === 16 && K.know.every(c => !rows.some(p => p.by === c[1]) && !K.artPicList().some(p => p.by === c[1])) && ["Pablo Picasso", "Salvador Dalí", "Frida Kahlo", "Georgia O’Keeffe", "Edward Hopper", "Jacob Lawrence", "Jackson Pollock", "Andy Warhol"].every(n => K.know.some(c => c[1] === n)),
  "16 artists still under copyright are question cards with no picture: none of them has a picture anywhere on the path");
ok(Object.keys(V).filter(k => /^Artists_/.test(k)).every(k => !K.know.some(c => "Artists_" + c[0] === k)), "…and no Stage 21 card carries a picture");
ok(pics.every(p => { const f = decodeURIComponent(p.f), h = crypto.createHash("md5").update(f).digest("hex"); return p.h === h[0] + "/" + h.slice(0, 2) && /\.jpe?g$/i.test(f) && !/[ "'()]/.test(p.f); }), "each picture's Wikimedia Commons address is built the way Commons builds it (from its file name)", pics.filter(p => !/\.jpe?g$/i.test(decodeURIComponent(p.f))).map(p => p.f));
ok(pics.every(p => { const v = V["Famous Pictures_" + p.t]; return v && v.imageUrl === K.artPicUrl(p) && [500, 960, 330].indexOf(p.w || 500) >= 0 && /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/thumb\/[0-9a-f]\/[0-9a-f]{2}\/[^\/]+\/(500|960|330)px-[^\/]+$/.test(v.imageUrl) && v.credit === K.ART_CREDIT; }), "every picture card has its picture, at the Commons width that was checked, with the credit that never names the maker");
ok(new Set(K.artPicList().map(p => p.f)).size === K.artPicList().length && new Set(K.artPicList().map(p => p.t)).size === K.artPicList().length, "no picture or picture name is on the path twice");
const KINDS = ["portrait", "landscape", "seascape", "still", "room", "town", "flowers", "people", "animal", "abstract", "photo"];
ok(pics.every(p => p.look && p.look.length >= 60 && p.look.length <= 260 && p.draw && /^Draw /.test(p.draw) && KINDS.indexOf(p.kind) >= 0), "every picture has what to notice together, a “then draw” and its kind", pics.filter(p => !p.look || p.look.length > 260 || p.look.length < 60).map(p => p.t + " " + (p.look || "").length));
ok(SETS.every(s => s.pics.every((p, i) => !i || yr(p) >= yr(s.pics[i - 1]))) && yr(rows[0]) === 1893 && yr(rows[rows.length - 1]) === 1942, "each set goes in the order the pictures were made, 1893 to 1942");
const who = D.Artists.cards.filter(c => c.stage >= 16);
ok(who.every(c => /\?$/.test(c.name) && c.name.toLowerCase().indexOf(String(c.def).toLowerCase()) < 0 && String(c.def).length <= 70), "every new Artists card is a question that does not hold its own answer", who.filter(c => c.name.toLowerCase().indexOf(String(c.def).toLowerCase()) >= 0).map(c => c.name));
ok(rows.every(p => { const q = (p.v === "photo" ? "Who took the photograph " : "Who painted ") + p.t + "?", c = who.find(x => x.name === q); return c && c.def === p.by && V["Artists_" + q] && V["Artists_" + q].imageUrl === K.artPicUrl(p); }) && rows.filter(p => p.v === "photo").length === 4,
  "one who card a picture, with the picture on its front; a photograph's card asks who took it (four of them)");
ok(J(D.Artists.cards.filter(c => c.stage < 16).map(c => c.name)) === J(D0.Artists.cards.map(c => c.name)), "the older “Who painted …?” cards read as they did");
ok(J(Object.keys(V).filter(k => !/^(Famous Pictures|Artists)_/.test(k) || Object.keys(u0.visuals).indexOf(k) >= 0).sort()) === J(Object.keys(u0.visuals).sort()) && Object.keys(V).length === Object.keys(u0.visuals).length + 34 && Object.keys(V).every(k => !/[.$#\[\]\/]/.test(k)), "34 new picture keys (a picture and its who card), every one a legal key; the old ones are all still there");

console.log("\n4. A new kid joins");
const WR = /^(mastery\/kid[a-d](_custom_items|_visuals(\/[^\/]+)?|_settings\/(cat_modes|cat_intro_max|cat_face|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/art_path\/(kidStage|enrolled)\/kid[a-d])$/;
{ w.G.unitStudies.art_path = u; const md = w.G.masteryData, mineOf = (k) => (md[k] || []).filter(i => ["Art Words", "Color Mixing", "Famous Pictures", "Artists"].indexOf(i.subject) >= 0);
  const join = (kid, n) => { w.G.writes.length = 0; w.unitStageFormOpen("art_path", kid); w.unitStageFormSet("stage", String(n)); w.unitStageEnroll(); return mineOf(kid).map(i => i.subject + ":" + i.prompt).sort(); };
  ok(J(join("kida", 16)) === J(["Art Words:Modern art", "Art Words:Style"]) && mineOf("kida").every(i => i.status === "introduction") && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "stage 16: the first two modern art words start learning; targeted writes only", [mineOf("kida").map(i => i.prompt), w.G.writes.map(x => x[1])]);
  ok(((md.kida_settings || {}).definitions || {}).Cubism === words.find(x => x.w === "Cubism").m, "…with the backs saved for the flip");
  ok(J(join("kidb", 17)) === J(["Artists:Who painted The Scream?", "Famous Pictures:The Scream"]) && w.G.writes.every(x => WR.test(x[1])), "stage 17: The Scream and its who card start learning; targeted writes only", mineOf("kidb").map(i => i.prompt));
  ok(J(join("kidc", 19)) === J(["Artists:Who took the photograph The Steerage?", "Famous Pictures:The Steerage"]) && w.G.writes.every(x => WR.test(x[1])), "stage 19: The Steerage and “Who took the photograph …?”", mineOf("kidc").map(i => i.prompt));
  ok(J(join("kidd", 21)) === J(["Artists:" + K.know[0][0]]) && w.G.writes.every(x => WR.test(x[1])) && mineOf("kidd").every(i => !i.imageUrl), "stage 21: the first artist to know, one card, with no picture", mineOf("kidd").map(i => i.prompt));
  ok(w.sdoneNext(u, "kida", 15, []).next.n === 16 && w.sdoneNext(u, "kida", 20, []).next.n === 21 && !w.sdoneNext(u, "kida", 21, []).next, "after stage 15 comes 16; after 21 the path is done");
}

console.log("\n5. The notebooks");
const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
const C = (s, p, st) => ({ subject: s, prompt: p, status: st || "active" });
const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, JSON.parse(J(extra || {})));
const page = (h) => { const i = h.indexOf('<div class="page-label">Art — Week'); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
const txt = (h) => h.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const L7 = { kidName: "Andrew", grade: "7th grade", notebookType: "lib78" }, L8 = { kidName: "Andrew", grade: "8th grade", notebookType: "lib78" };
const allWords = K.artWordList(), upTo = (n, learn) => allWords.filter(x => x.n <= n).map(x => C("Art Words", x.w, (learn || []).indexOf(x.w) >= 0 ? "introduction" : "active"));
const P = (t, s) => C("Famous Pictures", t, s), AR = (i, s) => C("Artists", K.know[i][0], s);
let NB, OLD;
{ const a = NBSRC.indexOf("  // NB_ART78_START"), e = NBSRC.indexOf("  // NB_ART78_END\n"), nblk = NBSRC.slice(a, e);
  ok(a > 0 && e > a && once(NBSRC, "// NB_ART78_START") && NBSRC.slice(e + "  // NB_ART78_END\n".length).indexOf("  // NB_ARTPATH_END\n") === 0 && /Adrienne 2026-12-28/.test(nblk) && !FB.test(nblk) && /NOTES_notebook_hub_blocks\.md § NB_ART78/.test(nblk), "notebooks.js: one NB_ART78 block, the last thing inside NB_ARTPATH, dated, writes nothing");
  ok(!/ART78|art78/.test(OLDNB) && FIX.nb(OLDNB) === OLDNB && OLDNB.length === NBSRC.length - nblk.length - "  // NB_ART78_END\n".length, "the fixture takes out exactly the block: there is no hook-up line anywhere else");
  ok(!/PAGETURNS|NBLIB|GEOVOL|OLDERUNITS|FIRSTFILL|MISSBACK|asWeek/.test(nblk), "it keeps out of the words other tests look for");
  const cut = (s, ind) => { const i = s.indexOf(ind + "// ART78DATA_START"), j = s.indexOf(ind + "// ART78DATA_END\n"); return (i < 0 || j < 0) ? null : s.slice(i, j).split("\n").map(l => l.slice(0, ind.length) === ind ? l.slice(ind.length) : l).join("\n"); };
  const ix = cut(HTML, ""), nbd = cut(NBSRC, "  ");
  ok(ix && nbd && ix === nbd && once(HTML, "// ART78DATA_START") && once(NBSRC, "// ART78DATA_START"), "the new words, pictures and people (ART78DATA) are the same text in notebooks.js and index.html");
  NB = load(NBSRC); OLD = load(OLDNB);
}
// no card from stage 16 on: every notebook as before
{ const sn = "The Starry Night", KIDS = [["the Pre-K / K notebook", "julian", {}], ["Lucy's", "lucy", {}], ["the library's (2nd grade)", "zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }], ["the library's (5th grade)", "zed", { kidName: "Andrew", grade: "5th grade", notebookType: "lib56" }], ["the library's (7th grade)", "zed", L7]];
  const SETUPS = [upTo(5, ["Zigzag line"]).concat([P(sn, "introduction")]), upTo(12).concat([P("Mona Lisa"), P(sn), C("Artists", "Who painted Mona Lisa?")]), upTo(15, ["Impressionism"]).concat(K.artPicList().filter(p => p.n < 16).map(p => P(p.t))), upTo(1)];
  KIDS.forEach(([label, kid, ex]) => ok(SETUPS.every(items => ["week3", "week16", "week21"].every(wk => J(NB.generate(kid, ctx(kid, items, ex, wk))) === J(OLD.generate(kid, ctx(kid, items, ex, wk))))), label + ": a child with no card from stage 16 on gets the whole notebook byte for byte as before (4 sets of cards, 3 weeks)"));
}
// the new words and pictures join the page; the style / mood ask
{ const g = NB.generate("zed", ctx("zed", upTo(16, ["Cubism", "Futurism"]).concat([P("American Gothic", "introduction")]), L7)), pg = page(g.student);
  ok(pg && /class="art-name"[^>]*>American Gothic <span[^>]*>· Grant Wood · 1930</.test(pg) && pg.indexOf('src="' + K.artPicUrl(pics.find(p => p.t === "American Gothic")).replace(/&/g, "&amp;") + '"') > 0, "7th grade: a new picture being learned is the one shown, with its name, maker and year");
  ok(/My art words[\s\S]*Cubism[\s\S]*Futurism/.test(pg) && /class="art-task"[^>]*>Draw (a cup from the front|something moving fast)/.test(pg), "the modern words being learned are at the top, and then draw uses one of them");
  ok(/What style is it\? What in the picture tells you so\?|What mood does it give you\? What in the picture makes that mood\?/.test(pg) && (pg.match(/class="art-ask"/g) || []).length === 3, "one of the three asks is the new one: its style, or its mood");
  ok(words.every(x => txt(pg).indexOf(x.m) < 0) && txt(pg).indexOf("Iowa") < 0 && pg.indexOf("art78-look") < 0, "the words' meanings and what to notice are not on the child's page; no Look it up box without a Stage 21 card");
  ok(g.parent.indexOf("American Gothic, by Grant Wood, 1930.") > 0 && g.parent.indexOf("Iowa farmhouse") > 0, "the grown-up's page names the picture and says what to notice");
  const seen = {}; for (let n = 1; n <= 12; n++) { const p = page(NB.generate("zed", ctx("zed", upTo(16).concat([P("American Gothic")]), L7, "week" + n)).student); if (/What style is it\?/.test(p)) seen.style = 1; if (/What mood does it give you\?/.test(p)) seen.mood = 1; }
  ok(seen.style && seen.mood, "over the weeks both the style ask and the mood ask come round");
  const kinds = {}; for (let n = 1; n <= 12; n++) { const gg = NB.generate("zed", ctx("zed", upTo(16).concat([P("Migrant Mother"), P("Black Square")]), L7, "week" + n)); if (gg.parent.indexOf("Something else: a photograph.") > 0) kinds.photo = 1; if (gg.parent.indexOf("Something else: abstract art. It does not show a real thing.") > 0) kinds.abstract = 1; }
  ok(kinds.photo && kinds.abstract, "when the kind of picture is asked, the grown-up's page says a photograph is a photograph and abstract art is abstract");
}
// the Look it up box
{ const base = upTo(20).concat([P("American Gothic")]);
  const g1 = NB.generate("zed", ctx("zed", base.concat([AR(0), AR(10, "introduction")]), L8)), p1 = page(g1.student);
  ok((p1.match(/class="art78-look"/g) || []).length === 1 && /🔎 Look it up — <span class="art78-name"[^>]*>Andy Warhol<\/span>/.test(p1) && txt(p1).indexOf(K.know[10][0]) < 0, "an artist still being learned is named in the Look it up box (the card's question is not printed beside its answer)", txt(p1).slice(0, 400));
  ok(p1.indexOf("find one in a library book or on a museum’s website") > 0 && p1.indexOf("The picture I found:") > 0 && p1.indexOf("What I noticed first:") > 0 && p1.indexOf("art78-look") < p1.indexOf('class="art-draw"') && p1.indexOf("art78-look") > p1.indexOf('class="art-look"'), "it sends the child to a book or a museum's website with a grown-up, with lines for the picture found and what was noticed; it sits between Look and tell and Then draw");
  ok((p1.match(/class="art-ask"/g) || []).length === 2 && (p1.match(/<img /g) || []).length === 1, "with the box on the page there are two asks under the picture, and still only the one free picture is printed");
  ok(g1.parent.indexOf("Look it up") > 0 && g1.parent.indexOf("Andy Warhol. The card asks: " + K.know[10][0]) > 0 && g1.parent.indexOf("some modern art is not for every age") > 0, "the grown-up's page names the artist, says why there is no picture, and says to look first");
  const g2 = NB.generate("zed", ctx("zed", base.concat([AR(10)]), L8)), p2 = page(g2.student);
  ok(p2.indexOf(K.know[10][0]) > 0 && txt(p2).indexOf("Andy Warhol") < 0 && p2.indexOf("art78-name") < 0 && g2.parent.indexOf("Andy Warhol") > 0, "a learned artist is asked for by the card's own question, and the child's page does not give the name (the grown-up's does)");
  const turns = {}; for (let n = 1; n <= 16; n++) { const m = /class="art78-row"[^>]*><span[^>]*>([^<]+\?)<\/span>/.exec(page(NB.generate("zed", ctx("zed", base.concat(K.know.map((c, i) => AR(i))), L8, "week" + n)).student)); if (m) turns[m[1]] = 1; }
  ok(Object.keys(turns).length === 16, "learned artists take turns by week: all sixteen come round in sixteen weeks", Object.keys(turns).length);
  const g3 = NB.generate("zed", ctx("zed", [AR(2, "introduction")], L8)), p3 = page(g3.student), g30 = OLD.generate("zed", ctx("zed", [AR(2, "introduction")], L8));
  ok(p3 && /art78-name"[^>]*>Frida Kahlo</.test(p3) && p3.indexOf("<img") < 0 && /class="art-task"/.test(p3) && !page(g30.student), "a child whose only Art Path card is a Stage 21 artist still gets an Art page: Look it up, then draw");
  ok(!page(NB.generate("zed", ctx("zed", [C("Artists", "Who painted The Starry Night and Sunflowers?"), C("Artists", "Some other question?")], L8)).student), "an older Artists card alone, or one that is not this unit's, still prints no page");
  const gj = NB.generate("julian", ctx("julian", upTo(1).concat([AR(3, "introduction")]), {})), pj = page(gj.student);
  ok(/art78-name"[^>]*>Diego Rivera</.test(pj) && pj.indexOf("Tell a grown-up what you noticed first.") > 0 && (pj.match(/class="art-line"/g) || []).length === 0, "in a notebook with no writing lines the box has none either: the child tells a grown-up");
  ok(g1.parent.indexOf("There is a Look it up box too") > 0, "the library's guide page says the box is there");
}

console.log("\n6. In a browser");
(async function () {
  let chromium = null; try { if (!process.env.NO_CHROME) chromium = require("playwright").chromium; } catch (e) { chromium = null; }
  if (!chromium) { console.log("  skip - no browser here (Playwright missing or NO_CHROME set)"); return; }
  let b;
  try {
    b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 900, height: 1200 } });
    await pg.route(/upload\.wikimedia\.org/, (r) => r.fulfill({ status: 200, contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="500" height="620"><rect width="500" height="620" fill="#999"/></svg>' }));   // a tall stand-in: the page must hold the tallest picture
    const fits = async (label, kid, items, ex) => {
      const g = NB.generate(kid, ctx(kid, items, ex)); await pg.setContent(g.student, { waitUntil: "load" });
      const r = await pg.evaluate(() => { const lab = Array.from(document.querySelectorAll(".page-label")).find(x => /^Art — Week/.test(x.textContent)); let p = lab && lab.nextElementSibling; while (p && !p.classList.contains("page")) p = p.nextElementSibling; if (!p) return null;
        const R = p.getBoundingClientRect(), d = p.querySelector(".art-draw").getBoundingClientRect(), box = p.querySelector(".art-draw > div:last-child").getBoundingClientRect(); let low = 0; p.querySelectorAll(".art-b *").forEach(x => { low = Math.max(low, x.getBoundingClientRect().bottom); });
        return { over: Math.round(low - R.bottom), draw: Math.round(d.height), room: Math.round(box.height), scroll: p.scrollHeight - p.clientHeight }; });
      ok(r && r.over <= 0 && r.scroll <= 1 && r.room >= 60, label + ": nothing runs off the sheet, and the drawing box keeps room to draw in", r);
    };
    const full = upTo(20, ["Abstract Expressionism", "Action painting", "Color field painting", "Pop art"]).concat([P("Composition with Red, Blue and Yellow", "introduction")]);
    await fits("7th grade, a picture, three asks", "zed", full, L7);
    await fits("8th grade, a picture, two asks and Look it up with the longest question", "zed", full.concat([AR(2)]), L8);
    await fits("8th grade, a learned picture (two lines to name it) and Look it up", "zed", upTo(20).concat([P("The Tetons and the Snake River"), AR(6)]), L8);
    await fits("Lucy's notebook, a picture and Look it up", "lucy", full.concat([AR(2)]), {});
    await fits("8th grade, no picture card: Look it up alone", "zed", [AR(2, "introduction")], L8);
  } catch (e) { ok(false, "the browser check ran", String(e && e.message || e)); }
  finally { if (b) await b.close(); }
})().then(function () {
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
});
