// 🐧 ANIMALPICS — every animal in the Animals Path's two name stages has its own picture as the Pre-K notebook's Animal of the Day.
// Andrew's go-ahead 2026-12-18 ("could you get all of them started and fixed, please?"). Before, Penguin, Turtle, Whale, Shark and
// Deer had no picture in notebooks.js, so on their day the page printed the look's fallback (a dinosaur) beside the word.
// Made-up cards only. Run: node test_animal_pics.js
//   1. notebooks.js: one small dated ANIMALPICS addition; cut it out and the file is the old one
//   2. every animal of the path's "Animals" deck (stages 1–2 in index.html ANP_STAGES) has the drill's own picture in the notebook
//   3. the pages: the five print their picture where a dinosaur printed; a week with none of the five is byte for byte the old week
//   4. a look's own picture for a name still wins, and an unknown animal still prints the look's fallback
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const FIVE = { Penguin: "🐧", Turtle: "🐢", Whale: "🐳", Shark: "🦈", Deer: "🦌" };

console.log("1. notebooks.js");
const a = NBSRC.indexOf("    // ANIMALPICS (Andrew 2026-12-18"), e = NBSRC.indexOf("\n  };", a);
const DESERT = '    camel: "🐫", lizard: "🦎", scorpion: "🦂", gorilla: "🦍",\n';   // the Desert home's four (2026-12-20) sit between the parrot and this block; they come out too
const OLDSRC = NBSRC.slice(0, a).replace(DESERT, "").replace(/parrot: "🦜",\n$/, 'parrot: "🦜"') + NBSRC.slice(e);
ok(a > 0 && NBSRC.split("ANIMALPICS").length === 2, "one ANIMALPICS addition, dated, inside the animal picture list");
ok(!/ANIMALPICS/.test(OLDSRC) && OLDSRC.length < NBSRC.length && OLDSRC.length > NBSRC.length - 700 && /parrot: "🦜"\n  \};/.test(OLDSRC), "cut out, the list ends at the parrot as it did");
ok(!/db\.ref|firebase|localStorage/i.test(NBSRC.slice(a, e)), "pictures only: nothing is saved anywhere");

console.log("\n2. Every Animals Path animal has the drill's picture");
const grab = (name) => { const i = HTML.indexOf("const " + name + "="); return new Function("return " + HTML.slice(HTML.indexOf("=", i) + 1, HTML.indexOf(";\n", i)))(); };
const APP = Object.assign({}, grab("MAST_ANIMAL_EMOJI"), grab("ANP_PIC")), STAGES = grab("ANP_STAGES").concat(grab("ANP_LATER"));
const NAMES = []; STAGES.filter(s => s.deck === "Animals").forEach(s => s.fams.forEach(f => f[1].forEach(n => NAMES.push(n))));
const m = /var JU_ANIMAL_EMOJI = \{([\s\S]*?)\n  \};/.exec(NBSRC)[1], nbPic = {}; m.replace(/"?([a-z-]+)"?: "([^"]+)"/g, (x, k, v) => { nbPic[k] = v; });
ok(NAMES.length === 37 && Object.keys(FIVE).every(n => NAMES.indexOf(n) >= 0), "the path's Animals deck is 37 names (17 + 16 + the Desert home's 4), the five among them", NAMES.length);
ok(NAMES.every(n => nbPic[n.toLowerCase()] && nbPic[n.toLowerCase()] === APP[n]), "each one has a picture in the notebook, the same one the drill card shows", NAMES.filter(n => nbPic[n.toLowerCase()] !== APP[n]));
ok(Object.keys(FIVE).every(n => nbPic[n.toLowerCase()] === FIVE[n]), "penguin, turtle, whale, shark and deer are themselves");
ok(new Set(NAMES.map(n => nbPic[n.toLowerCase()])).size === NAMES.length, "no two animals share a picture");

console.log("\n3. The pages");
const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
const NB = load(NBSRC), OLD = load(OLDSRC);
const dates = { monday: "1", tuesday: "2", wednesday: "3", thursday: "4", friday: "5" };
const gen = (L, kid, names) => L.generate(kid, { weekNum: "week26", weekDates: "x", weekData: { dates, tasks: [] }, masteryItems: names.map(n => ({ subject: "Animals", prompt: n, status: "active", tier: "weekly" })) });
const body = (x) => x.student.replace(/<style[\s\S]*?<\/style>/g, "");
const count = (s, p) => s.split(p).length - 1;
const n1 = body(gen(NB, "julian", Object.keys(FIVE))), n0 = body(gen(OLD, "julian", Object.keys(FIVE)));
ok(Object.keys(FIVE).every(n => n1.indexOf(FIVE[n]) >= 0), "a week of Penguin, Turtle, Whale, Shark, Deer: each prints its own picture");
ok(Object.keys(FIVE).every(n => n0.indexOf(FIVE[n]) < 0) && count(n0, "🦕") > count(n1, "🦕"), "…where before each printed the dinosaur", [count(n0, "🦕"), count(n1, "🦕")]);
{ const strip = (s) => { Object.keys(FIVE).forEach(n => { s = s.split(FIVE[n]).join("🦕"); }); return s; };
  ok(strip(n1) === n0, "put the dinosaur back in their place and the old week returns, character for character"); }
const REST = NAMES.filter(n => !FIVE[n] && DESERT.indexOf(n.toLowerCase() + ":") < 0);   // not the Desert four either: OLD has them cut out
{ const g1 = gen(NB, "julian", REST), g0 = gen(OLD, "julian", REST);
  ok(g1.student === g0.student && g1.parent === g0.parent, "a kid with the other 28 animals: the notebook prints exactly as before"); }
{ const g1 = gen(NB, "julian", []), g0 = gen(OLD, "julian", []);
  ok(g1.student === g0.student && g1.parent === g0.parent, "a kid with no animal cards: exactly as before"); }

console.log("\n4. Looks");
ok(/\(opt && opt\.animalEmoji && opt\.animalEmoji\[a\.toLowerCase\(\)\]\) \|\| JU_ANIMAL_EMOJI\[a\.toLowerCase\(\)\] \|\| \(opt && opt\.animalFallback\) \|\| "🦕"/.test(NBSRC), "the order is unchanged: the look's own picture, then this list, then the look's fallback");
{ const g = body(gen(NB, "julian", ["Okapi"])), g0 = body(gen(OLD, "julian", ["Okapi"]));
  ok(g.indexOf("🦕") >= 0 && Object.keys(FIVE).every(n => g.indexOf(FIVE[n]) < 0) && g === g0, "an animal the list does not know still prints, with the look's fallback picture"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
