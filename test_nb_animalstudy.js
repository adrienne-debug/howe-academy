// 🐾 NB_ANIMALSTUDY — the weekly "Animal Study" page in the Pre-K / K notebooks: this week's Where-animals-live and Animal-groups
// questions (the Animals Path's stages 3 and 4), from the kid's own drill cards. Andrew 2026-12-18 (his rule: everything in the
// notebook is tied to a unit that is on and feeds the drill). Made-up kids only. Run: node test_nb_animalstudy.js
//   1. notebooks.js: one NB_ANIMALSTUDY block, dated, no Firebase, no names, no eval; two hook lines in generatePreK
//   2. byte for byte: a kid with no Animal Homes / Animal Groups cards prints exactly what the tree without the block prints
//   3. a kid with both: the page is last; the learning cards first, three at most; the animal, its question, a box or a line —
//      never the answer (no home, no group name anywhere on the page)
//   4. one deck → one part; every question card of the path has a picture on this page; a card that isn't the path's is left out
const fs = require("fs"), path = require("path"), vm = require("vm");
const SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"), HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const once = (s, a) => s.split(a).length === 2;
const NAMES = /\b(adrienne|julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;

console.log("\n1. notebooks.js");
const A = "  // NB_ANIMALSTUDY_START", B = "  // NB_ANIMALSTUDY_END\n";
const blk = SRC.slice(SRC.indexOf(A), SRC.indexOf(B) + B.length);
ok(once(SRC, A) && once(SRC, B) && SRC.indexOf(A) > SRC.indexOf("  // NB_WORDWORK_END"), "one NB_ANIMALSTUDY block, after Word work's");
ok(/2026-12-18/.test(blk) && /NOTES_notebook_hub_blocks\.md § NB_ANIMALSTUDY/.test(blk) && !FB.test(blk) && !NAMES.test(blk) && !/\beval\s*\(/.test(blk) && fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8").indexOf("\n## NB_ANIMALSTUDY\n") > 0, "dated, the notes pointer and its section; no Firebase or storage, no kid or family name, no eval");
const H1 = '    var astudy = asWeek(ctx); if (astudy) css += ((rplay || wwork) ? "" : RP_CSS) + AS_CSS;   // NB_ANIMALSTUDY: the weekly Animal study page (Animal Homes / Animal Groups cards), else null → nothing new\n';
const H2 = '    if (astudy) parts.push(nbTag(ctx, asPage(weekNum, weekDates, astudy, P), "week", "Animal study"));   // NB_ANIMALSTUDY: after Word work, so no page moves\n';
ok(once(SRC, H1) && once(SRC, H2) && SRC.indexOf(H2) + H2.length === SRC.indexOf('    parts.push("</body>\\n</html>");', SRC.indexOf(H2)), "two hook lines in generatePreK (its CSS, its page last in the book)");
const OLDSRC = require("./test_fixtures/miss_back_out.js").nb(SRC).replace(blk, "").replace(H1, "").replace(H2, "");
ok(!/NB_ANIMALSTUDY|asWeek|AS_CSS|Animal Homes/.test(OLDSRC), "taken out, nothing of it is left");
function load(src) { const c = { window: {}, console }; vm.createContext(c); vm.runInContext(src, c); return c.window.HoweNotebooks; }
const NEW = load(SRC), OLD = load(OLDSRC);
const GEN = NEW.GENERATORS, kids = Object.keys(GEN);
const preK = kids.find((k) => GEN[k].prek && GEN[k].prek.ownPlanner), kinder = kids.find((k) => GEN[k].prek && !GEN[k].prek.ownPlanner);
const DATES = { monday: "Dec 21", tuesday: "Dec 22", wednesday: "Dec 23", thursday: "Dec 24", friday: "Dec 25" };
const card = (subject, prompt, status) => ({ id: subject.slice(0, 3) + "_" + prompt, subject, prompt, status: status || "active", tier: status === "introduction" ? "daily" : "weekly", drop_count: 0 });
const base = [].concat(["A", "B", "C"].map((l) => card("Letters", l)), ["1", "2"].map((n) => card("Numbers", n)), [card("Shapes", "Circle"), card("Animals", "Cow"), card("Animals", "Penguin")], [card("Letter Teams", "sh sound"), card("Blends", "st blend")]);
const ctxOf = (items, extra) => Object.assign({ kidName: "Sam", weekNum: "week16", weekDates: "Dec 21–25, 2026", weekData: { dates: DATES, tasks: [] }, masteryItems: items, letterSounds: {}, reviewCap: 2, extraPages: {} }, extra || {});
const WHO = [["sam", { notebookTheme: "shark" }], ["pip", { notebookTheme: "dino" }], [kinder, {}], [preK, {}]].filter(x => x[0]);

console.log("\n2. Byte for byte without the new cards");
{ let same = 0; const diff = [];
  WHO.forEach(([kid, extra]) => [base, [], base.concat([card("Animals", "Where does a cow live?")])].forEach((items, n) => { const a = NEW.generate(kid, ctxOf(items, extra)), b = OLD.generate(kid, ctxOf(items, extra)); if (a.student === b.student && a.parent === b.parent) same++; else diff.push(kid + "#" + n); }));
  ok(same === WHO.length * 3 && !diff.length, "every Pre-K / K kid and look, with no Animal Homes or Animal Groups card: the same notebook (" + same + " books)", diff);
}

console.log("\n3. A kid with both decks");
const HOMES = ["Farm", "Forest", "Grassland", "Ocean", "Jungle", "Pond"], GROUPS = ["Mammal", "Bird", "Reptile", "Amphibian", "Insect"];
const both = base.concat([card("Animal Homes", "Where does a cow live?"), card("Animal Homes", "Where does a bear live?", "introduction"), card("Animal Homes", "Where does a pig live?", "introduction"), card("Animal Homes", "Where does an owl live?", "introduction"), card("Animal Homes", "Where does a whale live?", "introduction"),
  card("Animal Groups", "What is a bird?"), card("Animal Groups", "What kind of animal is a penguin?", "introduction"), card("Animal Groups", "What kind of animal is an elephant?", "introduction")]);
WHO.forEach(([kid, extra]) => {
  const g = NEW.generate(kid, ctxOf(both, extra)), o = OLD.generate(kid, ctxOf(both, extra));
  const pages = g.student.split('<div class="page-label">'), last = pages[pages.length - 1], body = last.replace(/<[^>]+>/g, " ");
  ok(/^Animal Study — Week 16/.test(last) && pages.length === o.student.split('<div class="page-label">').length + 1 && g.student.replace(/<style[\s\S]*?<\/style>/, "").indexOf(o.student.replace(/<style[\s\S]*?<\/style>/, "").replace(/<\/body>\n<\/html>$/, "")) === 0, kid + ": one new page, last in the book; every page before it is unchanged");
  ok(["bear", "pig", "an owl"].every(a => body.indexOf("Where does " + (a === "an owl" ? a : "a " + a) + " live?") >= 0) && body.indexOf("whale") < 0 && body.indexOf("a cow live") < 0 && (last.match(/class="as-draw"/g) || []).length === 3, kid + ": the three home cards being learned (not a fourth, not the known one), each with a box to draw in");
  ok(/What kind of animal is a penguin\?/.test(body) && /What kind of animal is an elephant\?/.test(body) && last.indexOf("🐧") > 0 && last.indexOf("🐘") > 0 && (last.match(/class="as-clues"/g) || []).length === 2 && (last.match(/class="as-line"/g) || []).length === 2 && body.indexOf("What is a bird?") < 0, kid + ": the two group cards being learned, each with its picture, the clues to circle and a line");
  ok(!new RegExp("\\b(" + HOMES.concat(GROUPS).join("|") + ")\\b").test(body.replace(/Animal Study/g, "")) && !/\bbird\b|\bmammal\b|\bforest\b|\bfarm\b/i.test(body), kid + ": no home and no group name is printed (the child gives the answer)", body.slice(0, 300));
});

console.log("\n4. Parts and pictures");
{ const kid = WHO[0][0], extra = WHO[0][1], lastOf = (items) => { const p = NEW.generate(kid, ctxOf(items, extra)).student.split('<div class="page-label">'); return p[p.length - 1]; };
  const h = lastOf(base.concat([card("Animal Homes", "Where does a frog live?")])), gq = lastOf(base.concat([card("Animal Groups", "What is an insect?", "introduction")]));
  ok(/Where do they live\?/.test(h) && !/What kind of animal is it\?/.test(h) && h.indexOf("🐸") > 0, "only home cards → only the homes part (a known card shows as review)");
  ok(/What kind of animal is it\?/.test(gq) && !/Where do they live\?/.test(gq) && /What is an insect\?/.test(gq) && /draw one you know/.test(gq) && gq.indexOf("as-clues") < 0, "a “What is an insect?” card: tell a grown-up and draw one — no clues, no answer");
  const odd = lastOf(base.concat([card("Animal Homes", "Where does a dragon live?"), card("Animal Groups", "Something else")]));
  ok(!/^Animal Study/.test(odd), "cards that aren't the path's questions: no page");
  // every question card of the path draws on this page
  const a = HTML.indexOf("// ANIMALSPATH_START"), b = HTML.indexOf("// ANIMALSPATH_END"), am = HTML.indexOf("const MAST_ANIMAL_EMOJI={");
  const decks = new Function(HTML.slice(am, HTML.indexOf("};", am) + 2) + HTML.slice(a, b) + "; return _anpDecks();")();
  const c = { window: {}, console }; vm.createContext(c); vm.runInContext(SRC.replace("  window.HoweNotebooks", "  window.__as = { asCard: asCard, asWeek: asWeek };\n  window.HoweNotebooks"), c);
  const asCard = c.window.__as && c.window.__as.asCard;
  const qs = decks.filter(d => d.key === "Animal Homes" || d.key === "Animal Groups").reduce((l, d) => l.concat(d.cards.map(x => x.name)), []);
  const bad = asCard ? qs.filter(q => { const x = asCard({ prompt: q, status: "active" }); return !x || (!x.what && !x.pic); }) : ["no asCard"];
  ok(qs.length === 50 && !bad.length, "all 50 home and group cards of the Animals Path are understood here, each animal with its picture (penguin, turtle, whale, shark, deer too)", bad);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
