// 🌎 ⚡ EARTHPHYS — Earth science and Physical science, two high school CLASSES built the way Algebra 1 was (Adrienne
// 2026-12-29: "Yes, build all 17"; her rule the same day, "Yes, move those 38": the drills hold only what is memorized, and a
// how-to or thinking question is taught on the class's notebook page; her rule 2026-12-28: touchy topics by the "Same rule" as
// 7th and 8th grade, where Earth's history is a parent's choice; her rule 2026-12-18: everything on a notebook page comes from
// a unit that is on for the child; her standing rule 2026-12-24: a new unit joins every place that builds from the unit list).
// Made-up kids only. Run: node test_earth_phys.js
//   1. index.html: one EARTHPHYS block, dated, with her words; it writes nothing
//   2. two classes, each its own unit: 11 stages, one flip deck, cards that are words, facts and formulas only
//   3. earlier work counts: 229 twins, each word for word its home card, on the same-cards table; no other name is taken
//   4. Earth's history is a parent's choice: a side stage the gate holds, and its words are in no other stage or box
//   5. the class picker: both classes join by their own records; a tick starts stage 1
//   6. the notebook: the card list is the same text in both files; a page prints only from the class's own cards
//   7. every answer on the parent guide is right (worked out again here), and every sorted thing is under its true heading
//   8. the how-to lines
//   9. the fixture, and nothing changes for a child without the classes (the Howe children's own notebooks print the same)
"use strict";
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FX = require("./test_fixtures/earth_phys_out.js"), OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const A = "// EARTHPHYS_START", B = "// EARTHPHYS_END\n", blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const NA = "  // NB_EARTHPHYS_START", NB = "  // NB_EARTHPHYS_END\n", nblk = NBSRC.slice(NBSRC.indexOf(NA), NBSRC.indexOf(NB) + NB.length);
const IDS = { E: "earth_science_class", P: "physical_science_class" }, DECKS = { E: "Earth Science", P: "Physical Science" }, NAMES = { E: "Earth science", P: "Physical science" }, HOME = "Science";
// the words that belong to the parent's-choice stage only
const SENS = /\bevolution|\bevolv|natural selection|ancestor|descended|darwin|billion|million years|big bang|geologic|\bera\b|\beras\b|\beon|universe began|half-life|radiometric|carbon-14|fossil record|years old/i;
// the 5th–6th test's boot (its helper, read from its file so the two never drift), with the class list's block run after the units
const T56 = fs.readFileSync(path.join(__dirname, "test_grade56.js"), "utf8");
let bootSrc = T56.slice(T56.indexOf("const J ="), T56.indexOf('const A = "// GRADE56_START"'));
const HOOK = "return { STARTER_UNITS,";
if (!once(bootSrc, HOOK)) throw new Error("test_earth_phys: the 5th–6th boot changed shape");
bootSrc = bootSrc.replace(HOOK, "${o.after || \"\"}\n    return { ev: (s) => eval(s), hsc: (typeof hscAll===\"function\") ? { hscAll, hscOf, hscOpen, hscTick, hscSave, hscPartState, st: () => _hsc } : null, STARTER_UNITS,");
const SETW = 'set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },';
if (!once(bootSrc, SETW)) throw new Error("test_earth_phys: the 5th–6th boot's stand-in database changed shape");
bootSrc = bootSrc.replace(SETW, SETW + ' remove() { G.writes.push(["remove", p]); return Promise.resolve(); },');
const boot0 = new Function("require", "__dirname", bootSrc + "\nreturn boot;")(require, __dirname);
const HA = "// HSCOURSES_START", HB = "// HSCOURSES_END\n", hcode = HTML.slice(HTML.indexOf(HA), HTML.indexOf(HB) + HB.length).split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const PRE = `const NB_LEVEL_CHOICES=["PreK","K","1","2","3","4","5","6","7","8"]; function keepScroll(sel,fn){ fn(); }\n`;
function boot(o) {
  o = Object.assign({}, o || {}); o.extra = PRE + (o.extra || ""); o.after = hcode;
  const w = boot0(o.src || HTML, o);
  Object.assign(w.G.grade, { nine: { key: "9", from: "family" }, ten: { key: "10", from: "family" } });
  return w;
}
const tick = () => new Promise((r) => setTimeout(r, 0));
const allCards = (w) => { const out = []; Object.keys(w.STARTER_UNITS).forEach((id) => { let u = null; try { u = w.STARTER_UNITS[id](); } catch (e) { } if (!u || !u.decks) return; u.decks.forEach((d) => (d.cards || []).forEach((c) => out.push({ unit: id, deck: d.key, name: c.name, def: c.def, stage: c.stage }))); }); return out; };

// ── this test's own arithmetic and its own facts ──
const num = (s) => Number(String(s).replace(/,/g, "").replace(/−/g, "-"));
const near = (a, b) => typeof a === "number" && typeof b === "number" && isFinite(a) && isFinite(b) && Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const X = "(−?[\\d,]+(?:\\.\\d+)?)";
const rx = (s) => new RegExp(s.replace(/#/g, X));
const Z = { H: 1, He: 2, Li: 3, C: 6, N: 7, O: 8, F: 9, Ne: 10, Na: 11, Mg: 12, Al: 13, Si: 14, P: 15, S: 16, Cl: 17, Ar: 18, K: 19, Ca: 20, Fe: 26, Zn: 30, Ag: 47, Au: 79 };
const METALS = ["Li", "Na", "Mg", "Al", "K", "Ca", "Fe", "Zn", "Ag", "Au"];
const MIN = { halite: 2.2, calcite: 2.7, fluorite: 3.2, pyrite: 5, magnetite: 5.2, galena: 7.6, gold: 19.3 };
const UNIT = { "km>m": 1000, "m>cm": 100, "cm>mm": 10, "kg>g": 1000, "L>mL": 1000, "m>km": 1 / 1000, "g>kg": 1 / 1000, "mL>L": 1 / 1000, "cm>m": 1 / 100, "mm>cm": 1 / 10 };
const AU = { Mercury: 0.4, Venus: 0.7, Mars: 1.5, Jupiter: 5.2, Saturn: 9.5, Uranus: 19, Neptune: 30 };
const SUBS = "₀₁₂₃₄₅₆₇₈₉";
function atoms(side) { const tot = {}; side.split(" + ").forEach((t) => { const m = /^(?:(\d+) )?(\S+)$/.exec(t.trim()), k = m[1] ? +m[1] : 1; m[2].replace(/([A-Z][a-z]?)([₀-₉]*)/g, (q, el, sub) => { const n = sub ? +sub.split("").map((c) => SUBS.indexOf(c)).join("") : 1; if (Z[el] == null) throw new Error("element " + el); tot[el] = (tot[el] || 0) + k * n; return q; }); }); return tot; }
const gcd = (a, b) => b ? gcd(b, a % b) : a;
// one problem and its printed answer → true when the answer is right (worked out here, from the problem's own words)
function right(key, q, a) {
  let m;
  const one = (v, unit) => { const mm = new RegExp("^" + X + (unit ? " " + unit.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&") : "") + "$").exec(a); return !!mm && near(num(mm[1]), v); };
  if (key === "P2.a") { m = rx("^# (\\w+) = \\? (\\w+)$").exec(q); const f = UNIT[m[2] + ">" + m[3]], mm = rx("^# (\\w+) = # (\\w+)$").exec(a); return !!f && !!mm && mm[1] === m[1] && mm[2] === m[2] && mm[4] === m[3] && near(num(mm[3]), num(m[1]) * f); }
  if (key === "P2.b") {
    if ((m = rx("mass of # g and a volume of # cm³\\. What is its density").exec(q))) return one(num(m[1]) / num(m[2]), "g/cm³");
    if ((m = rx("density of # g/cm³\\. What is the mass of # cm³").exec(q))) return one(num(m[1]) * num(m[2]), "g");
    if ((m = rx("mass of # g\\. It raises the water in a cylinder from # mL to # mL").exec(q))) { const v = num(m[3]) - num(m[2]), mm = rx("^volume # cm³, density # g/cm³$").exec(a); return v > 0 && !!mm && near(num(mm[1]), v) && near(num(mm[2]), num(m[1]) / v); } return false; }
  if (key === "P3.a") { m = /^(\w+) \((\w+)\): atomic number (\d+), mass number (\d+)\./.exec(q); const mm = /^(\w+): (\d+) protons, (\d+) neutrons, (\d+) electrons$/.exec(a); return !!m && !!mm && Z[m[2]] === +m[3] && mm[1] === m[1] && +mm[2] === +m[3] && +mm[4] === +m[3] && +mm[3] === m[4] - m[3] && +mm[3] >= 0; }
  if (key === "P4.a") { const s = a.split(" → "), l = atoms(s[0]), r = atoms(s[1]), ks = a.split(/ → | \+ /).map((t) => { const mm = /^(\d+) /.exec(t); return mm ? +mm[1] : 1; });
    return J(Object.keys(l).sort().map((k) => [k, l[k]])) === J(Object.keys(r).sort().map((k) => [k, r[k]])) && ks.reduce(gcd) === 1 && a.split(/ → | \+ /).map((t) => t.replace(/^\d+ /, "")).join("|") === q.split(/ → | \+ /).map((t) => t.replace(/^__ /, "")).join("|") && q.split("__ ").length - 1 === ks.length; }
  if (key === "P5.a") {
    if ((m = rx("fills # L at # atm\\. The temperature stays the same and the pressure changes to # atm").exec(q))) return one(num(m[1]) * num(m[2]) / num(m[3]), "L");
    if ((m = rx("at # atm fills # L\\. It is squeezed into # L").exec(q))) return one(num(m[1]) * num(m[2]) / num(m[3]), "atm"); return false; }
  if (key === "P6.a") {
    if ((m = rx("runner goes # m in # s").exec(q))) return one(num(m[1]) / num(m[2]), "m/s");
    if ((m = rx("drives at # km/h for # hours").exec(q))) return one(num(m[1]) * num(m[2]), "km");
    if ((m = rx("rides # m at # m/s").exec(q))) return one(num(m[1]) / num(m[2]), "s");
    if ((m = rx("walks # km in # hours, then # km in # hours").exec(q))) return num(m[3]) > 0 && one((num(m[1]) + num(m[3])) / (num(m[2]) + num(m[4])), "km/h"); return false; }
  if (key === "P6.b") {
    if ((m = rx("(speeds up|slows) from # m/s to # m/s in # s").exec(q))) return one((num(m[3]) - num(m[2])) / num(m[4]), "m/s²") && (m[1] === "slows") === (num(m[3]) < num(m[2]));
    if ((m = rx("falling after # s\\? \\(g = 9\\.8 m/s²\\)").exec(q))) return one(9.8 * num(m[1]), "m/s"); return false; }
  if (key === "P7.a") {
    if ((m = rx("gives a # kg cart an acceleration of # m/s²").exec(q))) return one(num(m[1]) * num(m[2]), "N");
    if ((m = rx("force of # N pushes a # kg box").exec(q))) return one(num(m[1]) / num(m[2]), "m/s²");
    if ((m = rx("force of # N gives a sled an acceleration of # m/s²").exec(q))) return one(num(m[1]) / num(m[2]), "kg");
    if ((m = rx("weight on Earth of a # kg crate\\? \\(g = 9\\.8 m/s²\\)").exec(q))) return one(9.8 * num(m[1]), "N"); return false; }
  if (key === "P7.b") {
    if ((m = rx("momentum of a # kg dog running at # m/s").exec(q))) return one(num(m[1]) * num(m[2]), "kg·m/s");
    if ((m = rx("A # kg ball has a momentum of # kg·m/s").exec(q))) return one(num(m[2]) / num(m[1]), "m/s");
    if ((m = rx("to the right with # N\\. Friction pushes to the left with # N").exec(q))) return num(m[1]) > num(m[2]) && a === (num(m[1]) - num(m[2])) + " N to the right";
    if ((m = rx("one with # N to the left and one with # N to the right").exec(q))) { const d = num(m[1]) - num(m[2]); return d === 0 ? a === "0 N: the forces are balanced" && !/which way/.test(q) : d > 0 && a === d + " N to the left" && /which way/.test(q); } return false; }
  if (key === "P8.a") {
    if ((m = rx("push a crate with # N for # m").exec(q))) return one(num(m[1]) * num(m[2]), "J");
    if ((m = rx("does # J of work in # s").exec(q))) return one(num(m[1]) / num(m[2]), "W");
    if ((m = rx("lift a # N box # m in # s").exec(q))) { const mm = rx("^# J, # W$").exec(a); return !!mm && near(num(mm[1]), num(m[1]) * num(m[2])) && near(num(mm[2]), num(m[1]) * num(m[2]) / num(m[3])); }
    if ((m = rx("^# J of work moves a cart with a force of # N").exec(q))) return one(num(m[1]) / num(m[2]), "m"); return false; }
  if (key === "P8.b") {
    if ((m = rx("push of # N lifts a load of # N").exec(q))) return one(num(m[2]) / num(m[1]));
    if ((m = rx("put # J of work into a pulley and get # J").exec(q))) return num(m[2]) < num(m[1]) && one(100 * num(m[2]) / num(m[1]), "percent");
    if ((m = rx("ramp is # m long and # m high").exec(q))) return one(num(m[1]) / num(m[2])); return false; }
  if (key === "P9.a") {
    if ((m = rx("kinetic energy of a # kg cart moving at # m/s").exec(q))) return one(0.5 * num(m[1]) * num(m[2]) ** 2, "J");
    if ((m = rx("potential energy of a # kg rock on a cliff # m high\\? \\(g = 9\\.8").exec(q))) return one(9.8 * num(m[1]) * num(m[2]), "J");
    if ((m = rx("a # kg ball at # m/s, or a # kg ball at # m/s").exec(q))) { const k1 = 0.5 * num(m[1]) * num(m[2]) ** 2, k2 = 0.5 * num(m[3]) * num(m[4]) ** 2, mm = rx("^the # kg ball: # J against # J$").exec(a); return k1 > k2 && !!mm && mm[1] === m[1] && near(num(mm[2]), k1) && near(num(mm[3]), k2); }
    if ((m = rx("A # kg book falls from a shelf # m high").exec(q))) { const mm = rx("^# J and # J$").exec(a), e = 9.8 * num(m[1]) * num(m[2]); return !!mm && near(num(mm[1]), e) && near(num(mm[2]), e); } return false; }
  if (key === "P10.a") {
    if ((m = rx("frequency of # Hz and a wavelength of # m\\. What is its speed").exec(q))) return one(num(m[1]) * num(m[2]), "m/s");
    if ((m = rx("travels at 340 m/s with a frequency of # Hz").exec(q))) return one(340 / num(m[1]), "m");
    if ((m = rx("travels at # m/s and has a wavelength of # m").exec(q))) return one(num(m[1]) / num(m[2]), "Hz");
    if ((m = rx("frequency of # Hz\\. What is its period").exec(q))) return one(1 / num(m[1]), "s"); return false; }
  if (key === "P11.a") {
    if ((m = rx("current of # A flows through a # Ω").exec(q))) return one(num(m[1]) * num(m[2]), "V");
    if ((m = rx("A # V battery is joined to a # Ω bulb").exec(q))) return one(num(m[1]) / num(m[2]), "A");
    if ((m = rx("A # V supply drives # A").exec(q))) return one(num(m[1]) / num(m[2]), "Ω");
    if ((m = rx("on a # V outlet draws # A").exec(q))) return one(num(m[1]) * num(m[2]), "W"); return false; }
  if (key === "E2.b") { m = rx("mass of # g and a volume of # cm³").exec(q); const mm = rx("^# g/cm³: (\\w+)$").exec(a); return !!m && !!mm && near(num(mm[1]), num(m[1]) / num(m[2])) && MIN[mm[2]] === num(mm[1]); }
  if (key === "E3.b") {
    if ((m = rx("moves # cm a year\\. How far does it move in # years").exec(q))) return one(num(m[1]) * num(m[2]) / 100, "m");
    if ((m = rx("pulled # cm apart in # years").exec(q))) return one(num(m[1]) / num(m[2]), "cm a year");
    if ((m = rx("moves # cm a year\\. How long does it take to move # m").exec(q))) return one(100 * num(m[2]) / num(m[1]), "years"); return false; }
  if (key === "E4.a") {
    if ((m = rx("in a magnitude # earthquake than in a magnitude # earthquake").exec(q))) return num(m[1]) > num(m[2]) && one(10 ** (num(m[1]) - num(m[2])), "times");
    if ((m = rx("station is # km from an earthquake\\. P waves travel at 6 km/s and S waves at 4 km/s").exec(q))) { const d = num(m[1]), mm = rx("^P waves # s, S waves # s, # s apart$").exec(a); return !!mm && near(num(mm[1]), d / 6) && near(num(mm[2]), d / 4) && near(num(mm[3]), d / 4 - d / 6); }
    if ((m = rx("S waves arrive # s after the P waves\\. At these speeds the S waves fall 1 second behind for every 12 km").exec(q))) { const d = num(a.replace(/ km$/, "")); return / km$/.test(a) && near(d / 4 - d / 6, num(m[1])); } return false; }
  if (key === "E5.b") {
    if ((m = rx("contour interval of # m\\. A trail crosses # contour lines").exec(q))) return one(num(m[1]) * num(m[2]), "m");
    if ((m = rx("drops from # m to # m over # km").exec(q))) return num(m[1]) > num(m[2]) && one((num(m[1]) - num(m[2])) / num(m[3]), "m per km");
    if ((m = rx("marked # m and # m\\. There are 4 thin lines between them").exec(q))) return one((num(m[2]) - num(m[1])) / 5, "m"); return false; }
  if (key === "E6.a") {
    if ((m = rx("salinity of # parts per thousand\\. How many grams of salt are in # kg").exec(q))) return one(num(m[1]) * num(m[2]), "g");
    if ((m = rx("boil away # kg of seawater and # g of salt").exec(q))) return one(num(m[2]) / num(m[1]), "parts per thousand");
    if ((m = rx("holds # cm³ of sand\\. You can pour # cm³ of water").exec(q))) return one(100 * num(m[2]) / num(m[1]), "percent"); return false; }
  if (key === "E7.a") {
    if ((m = rx("Air holds # g of water vapor in each cubic meter\\. At this temperature it could hold # g").exec(q))) return num(m[1]) <= num(m[2]) && one(100 * num(m[1]) / num(m[2]), "percent");
    if ((m = rx("Air at # percent relative humidity could hold # g").exec(q))) return one(num(m[1]) * num(m[2]) / 100, "g");
    if (/is all that the air can hold\. What is the relative humidity now, and what is this temperature called/.test(q)) return a === "100 percent: the dew point"; return false; }
  if (key === "E9.a") {
    if ((m = rx("^(\\w+) is about # AU from the sun").exec(q))) return AU[m[1]] === num(m[2]) && a === "about " + (Math.round(num(m[2]) * 150 * 10) / 10).toLocaleString("en-US") + " million km";
    if ((m = rx("comet is # million km from the sun").exec(q))) return one(num(m[1]) / 150, "AU");
    if ((m = rx("spacecraft # AU from the sun").exec(q))) return a === "about " + 8 * num(m[1]) + " minutes"; return false; }
  if (key === "E10.b") {
    if ((m = rx("star is # light-years away").exec(q))) return a === m[1] + " years ago";
    if ((m = rx("Star A has an apparent magnitude of # and star B has one of #").exec(q))) return num(m[1]) !== num(m[2]) && a === (num(m[1]) < num(m[2]) ? "star A" : "star B");
    if ((m = rx("How far does it go in # seconds").exec(q))) return one(300000 * num(m[1]), "km"); return false; }
  if (key === "E11.a") { const W = { 2: "one fourth", 3: "one eighth" };
    if ((m = rx("holds # g of a radioactive element with a half-life of # years\\. How much of it is left after # years").exec(q))) return Number.isInteger(num(m[3]) / num(m[2])) && one(num(m[1]) / 2 ** (num(m[3]) / num(m[2])), "g");
    if ((m = rx("half-life of about 5,730 years\\. What fraction of it is left in a bone after # years").exec(q))) return a === W[num(m[1]) / 5730];
    if ((m = rx("Only (one fourth|one eighth) of a radioactive element is left in a sample\\. Its half-life is # years").exec(q))) return a === num(m[2]) * (m[1] === W[2] ? 2 : 3) + " years"; return false; }
  if (key === "E11.b") {   // the bottom layer is the oldest; whatever cuts a layer is younger than it; what lies on a worn-off top is youngest
    if ((m = /layers are (\w+), (\w+) and (\w+)\. A dike of igneous rock cuts through the (\w+) and the (\w+) but not the (\w+)\./.exec(q))) return m[4] === m[1] && m[5] === m[2] && m[6] === m[3] && a === [m[1], m[2], "the dike", m[3]].join(", ");
    if ((m = /layers are (\w+), (\w+) and (\w+)\. A fault cuts through all three\./.exec(q))) return a === [m[1], m[2], m[3], "the fault"].join(", ");
    if ((m = /layers are (\w+) and (\w+)\. A dike of igneous rock cuts through both\. Later the top was worn flat, and (\w+) was laid down on it\./.exec(q))) return new Set([m[1], m[2], m[3]]).size === 3 && a === [m[1], m[2], "the dike", m[3]].join(", "); return false; }
  return false;
}
// this test's own answers for every sorting box: thing → the first word(s) of its true heading
const TRUE_SORT = {
  "E1.a": { geosphere: ["a mountain", "a sand dune", "bedrock", "a canyon wall", "the mantle"], hydrosphere: ["a river", "a glacier", "groundwater", "the oceans", "a lake"], atmosphere: ["the wind", "the ozone layer", "the jet stream", "oxygen in the air", "an air mass"], biosphere: ["a forest", "a whale", "bacteria in soil", "a coral", "people"] },
  "E2.a": { igneous: ["granite", "basalt", "obsidian", "pumice"], sedimentary: ["sandstone", "shale", "limestone", "conglomerate"], metamorphic: ["marble", "slate", "gneiss", "quartzite"] },
  "E3.a": { convergent: ["the Himalayas, pushed up where two plates collide", "an ocean trench", "a subduction zone", "the volcanoes of the Andes"], divergent: ["the Mid-Atlantic Ridge", "a rift valley", "new sea floor forming", "Iceland, slowly splitting apart"], transform: ["the San Andreas Fault", "two plates sliding past each other", "a boundary where crust is neither made nor destroyed", "a strike-slip fault at the edge of a plate"] },
  "E4.b": { "P wave": ["arrives first", "the fastest of the three", "squeezes and stretches the rock", "passes through the liquid outer core"], "S wave": ["arrives second", "shakes the rock from side to side", "cannot pass through liquid", "is stopped by the outer core"], "surface wave": ["the slowest of the three", "travels along the ground", "does the most damage to buildings", "arrives last"] },
  "E5.a": { mechanical: ["frost wedging", "tree roots prying a rock apart", "sand blasting a cliff", "a rock cracking as it heats and cools", "animals digging burrows"], chemical: ["rust forming on rock that holds iron", "acid rain dissolving limestone", "a cave forming in limestone", "feldspar turning into clay", "acids from lichens eating into rock"] },
  "E6.b": { "water passes": ["loose sand", "gravel", "sandstone", "cracked limestone"], "water is held": ["clay", "solid granite", "shale", "pavement"] },
  "E7.b": { "high-pressure": ["sinking air", "clear skies", "fair, dry weather", "winds blow outward from its center"], "low-pressure": ["rising air", "clouds and rain", "a hurricane", "winds blow in toward its center"] },
  "E8.a": { tropical: ["a rain forest near the equator", "hot all year, with a wet season and a dry season", "heavy rain most days and no winter"], dry: ["a desert", "a dry grassland", "more water can evaporate than falls as rain"], polar: ["an ice cap", "the tundra", "no true summer"] },
  "P1.a": { physical: ["ice melting", "sugar dissolving in tea", "paper being torn", "water boiling", "a can being crushed", "glass breaking"], chemical: ["wood burning", "iron rusting", "bread baking", "milk turning sour", "a firework exploding", "food being digested"] },
  "P1.b": { kinetic: ["a rolling ball", "a flying bird", "a moving car", "the wind", "a waterfall"], potential: ["a rock at the top of a cliff", "a stretched rubber band", "a battery on a shelf", "water held behind a dam", "food on a plate"] },
  "P3.b": { metal: ["iron", "copper", "sodium", "gold", "aluminum", "calcium"], nonmetal: ["oxygen", "carbon", "sulfur", "chlorine", "nitrogen", "helium"], metalloid: ["silicon", "boron", "arsenic", "germanium"] },
  "P9.b": { conduction: ["a spoon getting hot in soup", "a hand on a warm mug", "ice melting in your palm", "a pan heating on a burner"], convection: ["warm air rising from a heater", "water rolling as it boils", "a sea breeze", "hot rock creeping in the mantle"], radiation: ["the sun warming your face", "a campfire warming you from the side", "a heat lamp over food", "a hot stove coil felt from across the room"] },
  "P11.b": { conductor: ["copper", "aluminum", "silver", "salt water", "gold", "iron"], insulator: ["rubber", "glass", "plastic", "dry wood", "air", "ceramic"] }
};
const TRUE_ORDER = {
  "the life of a star like the sun, first to last": ["nebula", "protostar", "main sequence star", "red giant", "white dwarf"],
  "the life of a very massive star, first to last": ["nebula", "protostar", "main sequence star", "supernova", "neutron star or black hole"],
  "from smallest to largest": ["a planet", "a star", "a star cluster", "a galaxy", "the universe"],
  "the electromagnetic spectrum, from the longest wavelength to the shortest": ["radio waves", "microwaves", "infrared", "visible light", "ultraviolet", "X-rays", "gamma rays"],
  "the colors of light, from the longest wavelength to the shortest": ["red", "orange", "yellow", "green", "blue", "violet"],
  "how fast sound travels through it, from slowest to fastest": ["air", "water", "steel"]
};
// one box checked → "" when every answer is right, else what was wrong
function checkBox(bx) {
  const key = bx.k + bx.stage + "." + bx.v, parts = bx.ans.split(" · "), page = text(bx.cells.join(" ")), bad = [];
  if (bx.kind === "calc") {
    if (!bx.probs || bx.probs.length !== parts.length || parts.length < 2) return key + ": " + parts.length + " answers for " + (bx.probs || []).length + " problems";
    bx.probs.forEach((qa, i) => { let good = false; try { good = right(key, qa[0], qa[1]); } catch (e) { good = false; }
      if (page.indexOf(text(qa[0])) < 0) bad.push(key + " #" + i + " is not on the page");
      if (parts[i].replace(/^\d+\) /, "") !== qa[1]) bad.push(key + " #" + i + " is not on the guide");
      if (!good) bad.push(key + " #" + i + ": " + qa[0] + " → " + qa[1]); });
  } else if (bx.kind === "sort") {
    parts.forEach((p) => { const at = p.indexOf(": "), head = p.slice(0, at), things = p.slice(at + 2).split("; ");
      things.forEach((t) => {
        if (page.indexOf(t) < 0) bad.push(key + ": " + t + " is not on the page");
        if (key === "P4.b") { const ionic = METALS.some((el) => new RegExp(el + "(?![a-z])").test(t)); if ((head === "ionic") !== ionic || !/^(ionic|covalent)$/.test(head)) bad.push(key + ": " + t + " under " + head); }
        else { const T = TRUE_SORT[key] || {}, h = Object.keys(T).filter((k) => head.indexOf(k) === 0).sort((x, y) => y.length - x.length)[0]; if (!h || T[h].indexOf(t) < 0) bad.push(key + ": " + t + " under " + head); } });
      if (things.length < 2 || new Set(things).size !== things.length) bad.push(key + ": " + head + " has " + things.length); });
    if (parts.length < 2) bad.push(key + ": one heading");
  } else if (bx.kind === "order") {
    parts.forEach((p) => { const at = p.indexOf(": "), title = p.slice(0, at); if (J(p.slice(at + 2).split(", ")) !== J(TRUE_ORDER[title]) || page.indexOf(title) < 0) bad.push(key + ": " + p); });
    if (parts.length !== 2 || parts[0] === parts[1]) bad.push(key + ": " + parts.length + " lists");
  } else if (bx.kind === "ask") {
    parts.forEach((p) => { const q = p.slice(0, p.indexOf("?") + 1) , an = p.slice(q.length).trim(); if (page.indexOf(q) < 0 || an.length < 15 || page.indexOf(an) >= 0) bad.push(key + ": " + p); });
    if (parts.length !== 3) bad.push(key + ": " + parts.length + " questions");
  } else bad.push(key + ": no kind");
  return bad.join(" | ");
}

(async () => {
  console.log("\n1. the block");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// SCISTART_END\n") + "// SCISTART_END\n".length === HTML.indexOf(A), "one EARTHPHYS block, right after the science unit's");
  const words = blk.replace(/\n\/\/\s*/g, " ");
  ok(/2026-12-29/.test(blk) && /"Yes, build all 17"/.test(words) && /Beside their courses/.test(words) && /So have that freedom/.test(words) && /"Yes, move those 38"/.test(words) && /"I like the parent choice"/.test(words) && /2026-12-18/.test(blk) && /2026-12-24/.test(blk), "dated, with her words and her rules");
  ok(HTML.indexOf("\u{1F500}") < 0, "no 🔀");
  ok(!/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS|innerHTML|document\./i.test(code), "the block writes nothing and draws nothing");
  ok(!/_path\b|_starters\b/.test(code) && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(code), "no other unit's id and no child's or family's name in its code");

  console.log("\n2. two classes, each its own unit");
  const w = boot(), every = allCards(w), U = { E: w.STARTER_UNITS[IDS.E](), P: w.STARTER_UNITS[IDS.P]() }, C = { E: U.E.decks[0].cards, P: U.P.decks[0].cards };
  ok(["E", "P"].every((k) => U[k].id === IDS[k] && U[k].starter === IDS[k] && U[k].title === DECKS[k] && U[k].family === "science" && U[k].nbInsert === false && !U[k].gradeStart && !U[k].flowAfter), "two records of their own, in the science family, with no grade start and no unit path (a class is picked, never started by a grade)");
  ok(["E", "P"].every((k) => U[k].stages.length === 11 && J(U[k].stages.map((s) => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]) && /^Catch-up: /.test(U[k].stages[0].label) && U[k].stages.every((s) => s.label && !/[<>]/.test(s.label))), "eleven stages each, in order, the first a catch-up");
  ok(J(U.E.stages.map((s) => s.label)) === J(["Catch-up: inside Earth, water and air", "Minerals and rocks", "Plate tectonics", "Earthquakes and volcanoes", "Weathering, erosion and landforms", "Water and oceans", "The atmosphere and weather", "Climate", "Earth, moon and sun", "Stars and galaxies", "Earth’s history (a parent’s choice)"]), "Earth science's stages", U.E.stages.map((s) => s.label));
  ok(J(U.P.stages.map((s) => s.label)) === J(["Catch-up: matter, energy and motion words", "Measuring in science", "Atoms and the periodic table", "Bonds and reactions", "States of matter and solutions", "Motion", "Forces and Newton’s laws", "Work, power and machines", "Energy and heat", "Waves, sound and light", "Electricity and magnetism"]), "Physical science's stages", U.P.stages.map((s) => s.label));
  ok(["E", "P"].every((k) => U[k].decks.length === 1 && U[k].decks[0].key === DECKS[k] && U[k].decks[0].mode === "flip" && U[k].decks[0].introCap === 2 && U[k].decks[0].groupBy === "family"), "one flip deck each, two new cards at a time");
  ok(C.E.length === 254 && C.P.length === 252 && ["E", "P"].every((k) => new Set(C[k].map((c) => c.name)).size === C[k].length && C[k].every((c, i) => c.order === i + 1 && c.family && typeof c.def === "string" && c.def.length > 0)), "254 and 252 cards, every front once in its deck, every one with a back", [C.E.length, C.P.length]);
  ok(["E", "P"].every((k) => U[k].stages.every((s) => { const n = C[k].filter((c) => c.stage === s.n).length; return n >= 17 && n <= 32; }) && C[k].every((c, i) => !i || c.stage >= C[k][i - 1].stage)), "17 to 32 cards a stage, in stage order", ["E", "P"].map((k) => U[k].stages.map((s) => C[k].filter((c) => c.stage === s.n).length)));
  const allMine = C.E.concat(C.P);
  ok(allMine.every((c) => !/[.\/#$\[\]<]/.test(c.name) && !/</.test(c.def) && c.name.length <= 45), "a front is a legal key (no . / # $ [ ]) and no card has a < sign", allMine.filter((c) => /[.\/#$\[\]<]/.test(c.name) || /</.test(c.def) || c.name.length > 45).map((c) => c.name));
  // words, facts and formulas only: a thing to say by heart, never a how-to, a thinking question or a problem to work out
  const NOTCARD = /\?$|^(how|why|when|which|what happens|can |is |does |solve|find|work out|calculate|explain|compare|write)\b/i;
  ok(allMine.every((c) => !NOTCARD.test(c.name)), "no front is a question, a how-to or a problem: each is a word, a law, a formula or a fact to say by heart", allMine.filter((c) => NOTCARD.test(c.name)).map((c) => c.name));
  ok(allMine.every((c) => !/\d/.test(c.name) || /carbon-14/.test(c.name)), "no front carries a number to work with");
  const def = (k, n) => (C[k].find((c) => c.name === n) || {}).def;
  ok(def("P", "density formula") === "density = mass ÷ volume: D = m ÷ V" && def("P", "speed formula") === "speed = distance ÷ time: v = d ÷ t" && def("P", "force formula") === "force = mass × acceleration: F = ma" && def("P", "weight formula") === "weight = mass × the acceleration of gravity: W = mg" && def("P", "momentum formula") === "momentum = mass × velocity: p = mv" && def("P", "work formula") === "work = force × distance: W = Fd" && def("P", "power formula") === "power = work ÷ time: P = W ÷ t" && /^KE = ½mv²/.test(def("P", "kinetic energy formula")) && /^PE = mgh/.test(def("P", "gravitational potential energy formula")) && def("P", "wave speed formula") === "wave speed = frequency × wavelength: v = fλ" && def("P", "Ohm’s law formula") === "voltage = current × resistance: V = IR" && def("P", "electric power formula") === "power = voltage × current: P = VI" && /^acceleration = change in velocity ÷ time/.test(def("P", "acceleration formula")), "the formulas a physical science class asks by heart are there, and they are right");
  ok(/9\.8 meters per second squared/.test(def("P", "acceleration of gravity")) && /0 kelvin, about −273 degrees Celsius/.test(def("P", "absolute zero")) && /1 gram per cubic centimeter/.test(def("P", "density of water")) && /mass number minus the atomic number/.test(def("P", "neutrons in an atom")) && /from 1, talc, to 10, diamond/.test(def("E", "Mohs scale")) && /about 35 grams in each 1,000 grams/.test(def("E", "salinity")) && /ten times more shaking/.test(def("E", "earthquake magnitude")) && /proposed continental drift in 1912/.test(def("E", "Alfred Wegener")) && /smaller number means brighter/.test(def("E", "apparent magnitude")), "and the facts with numbers in them are right");
  { const cr = U.E.course, cp = U.P.course;
    ok(cr && cr.key === "earth_science" && cr.name === NAMES.E && cr.subject === "science" && J(cr.usual) === J([]) && J(cr.after) === J([]) && cr.stage === 1 && cr.what.length > 20 && J(cr.needs) === J(["math/ratio/rate"]), "Earth science's course record: science, no usual year, starts at stage 1, and what the catch-up check asks", cr);
    ok(cp && cp.key === "physical_science" && cp.name === NAMES.P && cp.subject === "science" && J(cp.usual) === J(["9"]) && J(cp.after) === J([]) && cp.stage === 1 && cp.what.length > 20 && J(cp.needs) === J(["math/algebra/equation", "math/ratio/rate"]), "Physical science's course record: science, usual in 9th, starts at stage 1, and what the catch-up check asks", cp);
    ok(cr.needs.concat(cp.needs).every((n) => HTML.indexOf('"' + n + '"') >= 0 && /^[a-z]+\/[a-z]+\/[A-Za-z]+$/.test(n)), "the catch-up needs are steps the app knows"); }
  ok(["E", "P"].every((k) => { const h = w.ev("STARTER_HOWTO")[DECKS[k]]; return h && /by heart/.test(h.main) && h.main.indexOf("notebook\u2019s " + NAMES[k] + " page") > 0; }), "each deck's how-to says: by heart here, the work in the notebook");
  ok(["E", "P"].every((k) => /goes beside your own book or class/.test(U[k].desc) && /answers are on the parent guide/.test(U[k].desc) && !/credit/i.test(U[k].desc)) && /is a parent\u2019s choice: none of its cards goes in until a parent has read them and said yes/.test(U.E.desc), "the units' own words say they go beside the family's course, never a credit, and Earth science says what waits for a parent");

  console.log("\n3. earlier work counts");
  const twins = w.ev("epcTwins()"), tn = { E: {}, P: {} };
  twins.forEach((r) => r.slice(1).forEach((x) => { tn[x[0] === DECKS.E ? "E" : "P"][x[1]] = 1; }));
  ok(twins.length === 227 && Object.keys(tn.E).length === 101 && Object.keys(tn.P).length === 128 && twins.every((r) => r[0][0] === HOME && r.every((x) => x[1] === r[0][1]) && r.slice(1).every((x) => x[0] === DECKS.E || x[0] === DECKS.P)), "229 twin cards in 227 rows, each [the earlier deck, front] and [a class's deck, the same front]", [twins.length, Object.keys(tn.E).length, Object.keys(tn.P).length]);
  ok(J(twins.filter((r) => r.length === 3).map((r) => r[0][1]).sort()) === J(["nuclear fusion", "universal gravitation"]) && twins.every((r) => r.length === 2 || r.length === 3), "the two cards both classes hold are one row of three");
  const wrong = twins.filter((r) => { const home = every.filter((c) => c.deck === HOME && c.name === r[0][1] && c.unit !== IDS.E && c.unit !== IDS.P); return home.length !== 1 || r.slice(1).some((x) => def(x[0] === DECKS.E ? "E" : "P", x[1]) !== home[0].def); });
  ok(wrong.length === 0, "each twin is word for word a card of the earlier science unit: the same front and the same back", wrong.map((r) => r[0][1]));
  { const TW = w.ev("SAME_TWINS"), key = w.ev("sameKey");
    ok(twins.every((r) => r.every((a) => r.filter((b) => b !== a).every((b) => (TW[key(a[0], a[1])] || []).indexOf(key(b[0], b[1])) >= 0))), "every twin is on the same-cards table, every way round"); }
  const lowerAll = {}; every.filter((c) => c.unit !== IDS.E && c.unit !== IDS.P).forEach((c) => { lowerAll[String(c.name).toLowerCase()] = 1; });
  const taken = ["E", "P"].map((k) => C[k].filter((c) => !tn[k][c.name] && lowerAll[c.name.toLowerCase()]).map((c) => c.name));
  ok(taken[0].length === 0 && taken[1].length === 0, "no other front of either class is the name of any other unit's card (a back is kept by the card's name)", taken);
  ok(C.E.filter((c) => C.P.some((p) => p.name === c.name)).every((c) => tn.E[c.name] && tn.P[c.name]), "a front in both classes is a twin in both");
  ok(["E", "P"].every((k) => U[k].stages.every((s) => C[k].filter((c) => c.stage === s.n && !tn[k][c.name]).length >= 2)), "every stage has cards that are new here, so a teen who knows every twin still gets cards at each stage");
  const reg = w.ev("HS_CLASS_REG");
  ok(reg.ids.indexOf(IDS.E) >= 0 && reg.ids.indexOf(IDS.P) >= 0 && reg.decks[DECKS.E] === 1 && reg.decks[DECKS.P] === 1 && twins.every((r) => reg.twins.indexOf(r) >= 0 || reg.twins.some((x) => J(x) === J(r))), "the classes tell the shared lists their units, their decks and their twins");
  ok((code.match(/HS_CLASS_REG/g) || []).length === 6 && /var HS_CLASS_REG=\(typeof HS_CLASS_REG==="object"&&HS_CLASS_REG\)\|\|\{ids:\[\],decks:\{\},twins:\[\]\};/.test(code) && !/HSCLASS/.test(blk), "they only push onto the shared lists (the same first line as every class), and change no shared line");

  console.log("\n4. Earth's history is a parent's choice");
  { const s11 = U.E.stages[10], gateRx = /function pcgIs\(u,n\)\{[^\n]*?return (\/[^\n]*?\/i)\.test/.exec(HTML);
    ok(s11.sideOnly === true && s11.openFrom === 2 && U.E.stages.slice(0, 10).every((s) => !s.sideOnly && s.openFrom == null) && U.P.stages.every((s) => !s.sideOnly && s.openFrom == null), "Stage 11 is a side stage, offered from Stage 2; no other stage of either class is");
    ok(!!gateRx && new Function("return " + gateRx[1])().test(s11.label) && U.E.stages.concat(U.P.stages).filter((s) => new Function("return " + gateRx[1])().test(s.label)).length === 1, "its label carries the words the see-it-first gate holds a stage by, and it is the only one");
    const hist = C.E.filter((c) => c.stage === 11), rest = C.E.filter((c) => c.stage !== 11).concat(C.P);
    ok(["age of Earth", "big bang theory", "geologic time scale", "radiometric dating", "half-life", "era", "age of the universe", "carbon-14 dating", "fossil record", "geologic time", "index fossil", "superposition"].every((n) => hist.some((c) => c.name === n)) && hist.length === 32, "the ages, the time scale, dating by measurement and the big bang theory are in Stage 11", hist.length);
    const leak = rest.filter((c) => SENS.test(c.name + " " + c.def));
    ok(leak.length === 0, "none of those words is on a card of any other stage, in either class", leak.map((c) => c.name + ": " + c.def));
    const plainSrc = HTML.slice(HTML.indexOf("const PCG_PLAIN=["), HTML.indexOf("const PCG_PLAIN_SET="));
    if (plainSrc.length > 100) { const PL = new Function(plainSrc + "; return PCG_PLAIN;")(), look = hist.filter((c) => PL.indexOf(c.name) < 0);
      ok(look.length >= 20 && ["age of Earth", "big bang theory", "age of the universe", "radiometric dating", "geologic time scale", "expanding universe", "breakup of Pangaea", "uniformitarianism"].every((n) => look.some((c) => c.name === n)), "the gate shows a parent every card that needs a look (" + look.length + " of 32), the ages first among them"); }
    else ok(true, "(the gate's block is not in this tree)");
    if (w.ev("typeof geoxNext") === "function") { const nx = w.ev("geoxNext")(U.E, { stage: 10 }, null, "nine"); ok(nx == null || nx.n !== 11, "➡ from Stage 10 never goes to the parent's-choice stage"); } else ok(true, "(➡'s side-stage rule is not in this boot)"); }

  console.log("\n5. the class picker");
  { const h = w.hsc, all = h.hscAll(), ce = all.find((x) => x.key === "earth_science"), cp = all.find((x) => x.key === "physical_science");
    ok(ce && cp && ce.name === NAMES.E && cp.name === NAMES.P && ce.parts.length === 1 && ce.parts[0].id === IDS.E && cp.parts[0].id === IDS.P && ce.parts[0].stage === 1 && cp.parts[0].stage === 1, "both classes are on the class list by their own records");
    ok(all.filter((x) => x.subject === "science").length >= 2 && new Set(all.map((x) => x.key)).size === all.length, "they sit with the science classes, and no key is used twice");
    const G = w.G; h.hscOpen("nine"); const s0 = G.content.innerHTML;
    ok(/Earth science<\/span>/.test(s0) && /Physical science<\/span>/.test(s0) && /rocks and minerals, plate tectonics/.test(s0) && /measuring, atoms and the periodic table/.test(s0), "the sheet shows both with their plain words");
    h.hscTick("earth_science"); h.hscTick("physical_science"); h.hscSave(); await tick(); await tick();
    const us = w.units(), items = G.masteryData.nine || [];
    ok(["E", "P"].every((k) => us[IDS[k]] && us[IDS[k]].enrolled.nine === true && us[IDS[k]].kidStage.nine.stage === 1), "a tick and Save adds each unit and puts the teen on stage 1");
    ok(["E", "P"].every((k) => { const mine = items.filter((it) => it.subject === DECKS[k]); return mine.length === 2 && mine.every((it) => it.status === "introduction" && C[k].some((c) => c.stage === 1 && c.name === it.prompt && c.def === it.answer)); }), "the first two stage 1 cards of each class are in the teen's drills, backs and all", items.map((it) => it.subject + ": " + it.prompt));
    ok(!items.some((it) => C.E.some((c) => c.stage === 11 && c.name === it.prompt)), "no Earth's history card comes in with the class");
    ok(G.writes.every((x) => !/^(mastery|unitStudies|notebookSettings)$/.test(x[1])) && G.writes.some((x) => x[0] === "set" && x[1] === "notebookSettings/nine/courses/earth_science") && G.writes.some((x) => x[0] === "set" && x[1] === "notebookSettings/nine/courses/physical_science"), "targeted writes only", G.writes.map((x) => x[0] + " " + x[1])); }
  { // "ten" came up through the younger grades' science: every twin's home card is on the ladder
    const mast = { ten: twins.map((r, i) => ({ id: "t" + i, subject: r[0][0], prompt: r[0][1], status: "active", tier: "weekly" })) };
    const w2 = boot({ mastery: mast }), h = w2.hsc, G = w2.G;
    ok(["earth_science", "physical_science"].every((key) => h.hscPartState("ten", h.hscAll().find((x) => x.key === key).parts[0]) === "open"), "holding the earlier unit's cards does not look like \"already taking this class\"");
    h.hscOpen("ten"); h.hscTick("earth_science"); h.hscTick("physical_science"); h.hscSave(); await tick(); await tick();
    const items = G.masteryData.ten, bank = G.masteryData.ten_custom_items || [];
    ok(["E", "P"].every((k) => { const mine = items.filter((it) => it.subject === DECKS[k]); return w2.units()[IDS[k]].kidStage.ten.stage === 1 && mine.length === 2 && mine.every((it) => !tn[k][it.prompt]); }), "each class starts, and the cards that come in are new ones: no twin is given twice", items.filter((it) => it.subject === DECKS.E || it.subject === DECKS.P).map((it) => it.prompt));
    ok(!bank.some((b) => (b.cat === DECKS.E && tn.E[b.name]) || (b.cat === DECKS.P && tn.P[b.name])), "no twin waits in the word bank either"); }
  ok(w.gruGrade("nine") === "" && !w.gruRows().some((r) => (r.id === IDS.E || r.id === IDS.P) && r.at && Object.keys(r.at).length), "the 🌱 start button and the weekly feed never start either class");
  { const sv = HTML.slice(HTML.indexOf("const SVM_NOSTART={"), HTML.indexOf("function svmPlain(")), pl = HTML.slice(HTML.indexOf("const PLC_NOCHECK={"), HTML.indexOf("const PLC_PATHS="));
    const r1 = new Function("HS_CLASS_REG", sv + "; return SVM_NOSTART;")(reg), r2 = new Function("HS_CLASS_REG", pl + "; return PLC_NOCHECK;")(reg);
    ok(["earth science class", "physical science class"].every((n) => /high school class/.test(r1[n] || "") && /high school class/.test(r2[n] || "")), "the set-up survey and the placement checks know both as high school classes, by the shared lists"); }

  console.log("\n6. the notebook pages");
  const dataOf = (src, a, b) => src.slice(src.indexOf(a), src.indexOf(b) + b.length).split("\n").map((l) => l.replace(/^\s+/, "")).join("\n");
  const D1 = dataOf(HTML, "// EPSDATA_START", "// EPSDATA_END"), D2 = dataOf(NBSRC, "// EPSDATA_START", "// EPSDATA_END");
  ok(D1.length > 40000 && D1 === D2 && once(HTML, "// EPSDATA_START") && once(NBSRC, "// EPSDATA_START"), "the card list is the same text in index.html and notebooks.js");
  ok(once(NBSRC, NA) && once(NBSRC, NB) && NBSRC.indexOf("  // NB_SCI78_END\n") + "  // NB_SCI78_END\n".length === NBSRC.indexOf(NA) && /2026-12-29/.test(nblk) && /"Yes, build all 17"/.test(nblk.replace(/\n\s*\/\/\s*/g, " ")) && /"Yes, move those 38"/.test(nblk.replace(/\n\s*\/\/\s*/g, " ")), "one NB_EARTHPHYS block, dated, with her words");
  const ncode = nblk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
  ok(!/db\.ref|firebase|localStorage|\.set\(|\.update\(/.test(nblk) && !/PT_EVERY|PT_BAND|PT_REF|HSCLASS/.test(nblk) && (ncode.match(/HS_CLASS_PAGES/g) || []).length === 4, "it writes nothing, leaves pages a day to the high school notebook, and only pushes onto the classes' page list");
  const P = new Function("lbPage", "lbEsc", "lbT", "WPD_EMOJI", nblk + "\n return { epnBox, epnWeek, epnStage, epnLbGuide, epnLbPage, EPN_VARS, EPN_HOW, EPN_SORT, EPN_ORDER, EPN_ASK, EPS_CLASSES, HS_CLASS_PAGES, WPD_EMOJI };")(
    (title, sub, head, wk, dates, body) => '<div class="page">' + title + "|" + head + "|" + body + "</div>", (s) => String(s), () => ({ GM: "#0f766e", GL: "#cbd5e1" }), {});
  ok(["E", "P"].every((k) => C[k].every((c) => P.epnStage(k, DECKS[k], c.name) === c.stage) && P.epnStage(k, DECKS[k], "capital of France") === 0 && P.epnStage(k, HOME, C[k][0].name) === 0 && P.epnStage(k, DECKS[k === "E" ? "P" : "E"], C[k][0].name) === 0), "epnStage reads every card's stage, and only on the class's own deck");
  const it = (k, n, st) => C[k].filter((c) => st ? c.stage === n : (c.stage < n && c.stage !== 11)).map((c) => ({ subject: DECKS[k], prompt: c.name, answer: c.def, status: st ? "introduction" : "active" }));
  const held = (k, n) => it(k, n, 0).concat(it(k, n, 1).slice(0, 2));
  const homeItems = twins.map((r) => ({ subject: r[0][0], prompt: r[0][1], status: "active" }));
  ok(["E", "P"].every((k) => P.epnWeek(k, { masteryItems: [] }, "week3") === null && P.epnWeek(k, {}, "week3") === null && P.epnWeek(k, { masteryItems: homeItems }, "week3") === null && P.epnWeek(k, { masteryItems: held(k === "E" ? "P" : "E", 5) }, "week3") === null), "no card of the class → no page (an 8th grader with the earlier unit's cards gets none, and one class's cards make no page of the other)");
  ok(P.epnWeek("P", { masteryItems: it("P", 1, 1).slice(0, 2).map((x) => Object.assign({}, x, { status: "parked" })) }, "week3") === null, "parked cards do not count");
  { let good = true; const why = [];
    ["E", "P"].forEach((k) => { for (let n = 1; n <= (k === "E" ? 10 : 11); n++) for (let wn = 1; wn <= 12; wn++) { const wk = P.epnWeek(k, { masteryItems: held(k, n) }, "week" + wn), st = wk.boxes.map((b) => b.stage);
      if (wk.top !== n || st.some((s) => s > n) || st[0] !== n || st[1] !== n || wk.boxes[0].v === wk.boxes[1].v || (n > 1 ? (wk.boxes.length !== 3 || st[2] >= n) : wk.boxes.length !== 2)) { good = false; why.push([k, n, wn, st]); } } });
    ok(good, "at every stage and week: the two kinds of box of the newest stage, then one looking back, never a stage ahead of the drill", why.slice(0, 5)); }
  { // the page stays on the paper: every kind of box has its measured height, and no week's boxes are taller than the room
    const T = new Function("lbPage", "lbEsc", "lbT", "WPD_EMOJI", nblk + "\n return { EPN_TALL, EPN_ROOM };")(0, 0, 0, {}), keys = [];
    ["E", "P"].forEach((k) => { for (let n = 1; n <= 11; n++) P.EPN_VARS.forEach((v) => keys.push(k + n + "." + v)); });
    ok(keys.length === 44 && keys.every((x) => Array.isArray(T.EPN_TALL[x]) && T.EPN_TALL[x][0] >= T.EPN_TALL[x][1] && T.EPN_TALL[x][1] > 100) && Object.keys(T.EPN_TALL).length === 44 && T.EPN_ROOM > 800 && T.EPN_ROOM < 944, "every kind of box has its height, as written and with one writing line fewer");
    let over = [], slim = 0, all = 0;
    ["E", "P"].forEach((k) => { for (let n = 1; n <= 11; n++) for (let wn = 1; wn <= 40; wn++) { const items = k === "E" && n === 11 ? held("E", 10).concat(it("E", 11, 1).slice(0, 2)) : held(k, n), wk = P.epnWeek(k, { masteryItems: items }, "week" + wn);
      const h = wk.boxes.reduce((t, b) => t + T.EPN_TALL[k + b.stage + "." + b.v][wk.slim ? 1 : 0] + 12, -12); all++; if (wk.slim) slim++; if (h > T.EPN_ROOM || (n > 1 && wk.boxes.length !== 3)) over.push([k, n, wn, h]);
      const full = P.epnBox(k, wk.boxes[0].stage, wk.boxes[0].v, wn * 97 + wk.boxes[0].stage); if (full.ans !== wk.boxes[0].ans) over.push([k, n, wn, "answers changed"]); } });
    ok(over.length === 0 && slim > 0 && slim < all / 3, "no week's three boxes are taller than the page; a heavy week keeps all three boxes and every problem, with one writing line fewer (" + slim + " of " + all + " weeks)", over.slice(0, 5)); }
  { const seen = {}; for (let wn = 1; wn <= 40; wn++) P.epnWeek("P", { masteryItems: held("P", 9) }, "week" + wn).boxes.slice(2).forEach((b) => { seen[b.stage + b.v] = 1; });
    ok(Object.keys(seen).length === 16, "the looking-back box takes every earlier stage and both its kinds in turn", Object.keys(seen)); }
  { const a = P.epnWeek("P", { masteryItems: held("P", 7) }, "week5"), b = P.epnWeek("P", { masteryItems: held("P", 7) }, "week5"), c = P.epnWeek("P", { masteryItems: held("P", 7) }, "week6");
    ok(J(a) === J(b) && J(a.boxes.map((x) => x.ans)) !== J(c.boxes.map((x) => x.ans)), "the same week prints the same page; the next week has new numbers"); }
  { // Earth's history boxes print only for a teen who holds one of its cards
    let any = false; for (let wn = 1; wn <= 30; wn++) for (let n = 2; n <= 10; n++) if (P.epnWeek("E", { masteryItems: held("E", n) }, "week" + wn).boxes.some((b) => b.stage === 11)) any = true;
    const withIt = held("E", 6).concat(C.E.filter((c) => c.stage === 11).slice(0, 3).map((c) => ({ subject: DECKS.E, prompt: c.name, answer: c.def, status: "active" }))); let seen11 = false;
    for (let wn = 1; wn <= 30; wn++) if (P.epnWeek("E", { masteryItems: withIt }, "week" + wn).boxes.some((b) => b.stage === 11)) seen11 = true;
    ok(!any && seen11, "an Earth's history box prints only once the teen holds one of its cards (after a parent's yes)"); }
  { const leak = []; ["E", "P"].forEach((k) => { for (let n = 1; n <= 11; n++) { if (k === "E" && n === 11) continue; P.EPN_VARS.forEach((v) => { for (let seed = 1; seed <= 1500; seed += 53) { const bx = P.epnBox(k, n, v, seed), t = text(bx.label + " " + bx.how + " " + bx.note + " " + bx.cells.join(" ") + " " + bx.ans); if (SENS.test(t)) leak.push(bx.concept + ": " + t.match(SENS)[0]); } }); } });
    ok(leak.length === 0, "no box outside Earth's history names an age of Earth, a time scale, dating by measurement or the big bang theory", leak.slice(0, 5)); }
  { const wk = P.epnWeek("P", { masteryItems: held("P", 8) }, "week21"), page = P.epnLbPage("P", { name: "Sam", grade: "9th Grade", wn: 21, weekDates: "" }, wk), g = P.epnLbGuide("P", wk);
    ok(/^<div class="page">Physical science — Week 21\|Physical science\|/.test(page) && (page.match(/class="epn-box" data-epn="physical_science\.s\d+\.[ab]"/g) || []).length === wk.boxes.length, "the page is titled as the class and each box carries its concept");
    const gAns = []; wk.boxes.forEach((b, i) => b.ans.split(" · ").forEach((a) => gAns.push("<b>Box " + (i + 1) + "</b> · " + a)));
    ok(Array.isArray(g) && g[0][0] === "⚡" && /^Physical science — /.test(g[0][1]) && /drill cards hold the words, facts and formulas/.test(g[0][1]) && J(g.slice(1).map((r) => r[1])) === J(gAns) && g.slice(1).every((r) => r[0] === "") && g.length >= 8, "the parent guide has every answer on a line of its own, box by box");
    ok(wk.boxes.filter((b) => b.kind === "calc").every((b) => b.probs.every((qa) => text(page).indexOf("Answer: " + qa[1]) < 0)) && !/<b>Box/.test(page), "the page never shows an answer");
    ok(g.every((r) => !/<(?!\/?b>)/.test(r[1])) && wk.boxes.every((b) => !/<(?!\/?(div|span)\b)/.test(b.cells.join(""))), "no stray < on the page or the guide");
    const e = P.epnLbPage("E", { name: "Sam", grade: "9th Grade", wn: 4, weekDates: "" }, P.epnWeek("E", { masteryItems: held("E", 4) }, "week4"));
    ok(/^<div class="page">Earth science — Week 4\|Earth science\|/.test(e) && /data-epn="earth_science\.s4\.[ab]"/.test(e), "and so for Earth science"); }
  ok(P.WPD_EMOJI[NAMES.E] === "🌎" && P.WPD_EMOJI[NAMES.P] === "⚡" && P.HS_CLASS_PAGES.length === 2 && J(P.HS_CLASS_PAGES.map((x) => x.name)) === J([NAMES.E, NAMES.P]) && P.HS_CLASS_PAGES.every((x) => typeof x.week === "function" && typeof x.page === "function" && typeof x.guide === "function"), "the classes tell the notebook their two pages");
  ok(typeof P.epnBox("P", 7, "a", 12345).concept === "string" && J(P.epnBox("P", 7, "a", 5)) === J(P.epnBox("P", 7, "a", 5)) && P.epnBox("P", 7, "a", 5).ans !== P.epnBox("P", 7, "a", 6).ans && !/missed|masteryItems\.push|\.status\s*=[^=]/.test(ncode), "the door for a missed problem: the same concept with a new seed is a new box; no second system is built here");

  console.log("\n7. every answer on the parent guide is right");
  { let n = 0, probs = 0; const bad = [], kinds = {};
    ["E", "P"].forEach((k) => { for (let s = 1; s <= 11; s++) P.EPN_VARS.forEach((v) => { for (let seed = 1; seed <= 2500; seed += 97) { const bx = P.epnBox(k, s, v, seed * 97 + s), r = checkBox(bx); n++; probs += bx.ans.split(" · ").length; kinds[bx.kind] = (kinds[bx.kind] || 0) + 1; if (r) bad.push(r); } }); });
    ok(n === 44 * 26 && bad.length === 0, n + " boxes, " + probs + " answers: every sum worked out again here, every sorted thing and every order checked against this test's own lists", bad.slice(0, 6));
    ok(kinds.calc === 24 * 26 && kinds.sort === 14 * 26 && kinds.order === 2 * 26 && kinds.ask === 4 * 26, "24 kinds of problem box, 14 of sorting, 2 of ordering, 4 of thinking questions", kinds);
    ok(P.EPN_VARS.length === 2, "every stage has two kinds of box"); }
  { // the checker itself must catch a wrong answer
    const bx = P.epnBox("P", 7, "a", 77), wrong = Object.assign({}, bx, { probs: bx.probs.map((qa, i) => i ? qa : [qa[0], qa[1].replace(/^(\d)/, (m, d) => String((+d + 1) % 10 || 2))]) });
    wrong.ans = wrong.probs.map((qa, i) => (i + 1) + ") " + qa[1]).join(" · ");
    const s = P.epnBox("E", 2, "a", 78), s2 = Object.assign({}, s, { ans: s.ans.replace(/^igneous: ([^;]+); ([^·]+) · sedimentary: ([^;]+);/, (m, a, b, c) => "igneous: " + c + "; " + b + "· sedimentary: " + a + ";") });
    const e = P.epnBox("P", 4, "a", 79), e2 = Object.assign({}, e, { probs: e.probs.map((qa, i) => i ? qa : [qa[0], qa[1].replace(/→ (\d+ )?/, "→ 7 ")]) });
    ok(checkBox(bx) === "" && checkBox(wrong) !== "" && checkBox(s) === "" && s2.ans !== s.ans && checkBox(s2) !== "" && checkBox(e) === "" && checkBox(e2) !== "", "(a wrong sum, a rock under the wrong heading and an equation that does not balance are each caught: the check has teeth)"); }
  { const asks = [].concat(...Object.keys(P.EPN_ASK).map((k) => P.EPN_ASK[k]));
    ok(asks.length === 25 && asks.every((qa) => /\?$/.test(qa[0]) && qa[1].length > 20 && qa[1].indexOf(" · ") < 0 && !/</.test(qa[0] + qa[1])), "25 thinking questions, each with an answer for the grown-up");
    ok(asks.every((qa) => !allMine.some((c) => c.name === qa[0])), "…and none of them is a drill card"); }

  console.log("\n8. the how-to lines");
  { const HOW = P.EPN_HOW, lines = [].concat(...Object.keys(HOW).map((k) => HOW[k]));
    const keys = []; ["E", "P"].forEach((k) => { for (let s = 1; s <= 11; s++) P.EPN_VARS.forEach((v) => keys.push(k + s + "." + v)); });
    const need = keys.filter((k) => P.epnBox(k[0], +k.slice(1).split(".")[0], k.split(".")[1], 3).kind !== "ask");
    ok(need.every((k) => (HOW[k] || []).length >= 1) && Object.keys(HOW).every((k) => keys.indexOf(k) >= 0) && Object.keys(HOW).length === 40, "every problem, sorting and order box has its how-to (40 kinds); a thinking question needs none", need.filter((k) => !(HOW[k] || []).length));
    ok(lines.length === 56 && lines.every((l) => l.length > 30 && l.length < 190 && !/</.test(l) && /[.?]$/.test(l)), "56 short lines", lines.length);
    const calcKeys = need.filter((k) => P.epnBox(k[0], +k.slice(1).split(".")[0], k.split(".")[1], 3).kind === "calc" && k !== "E11.b" && k !== "E10.b");
    ok(calcKeys.every((k) => HOW[k].some((l) => /^How to: /.test(l))), "every box of sums teaches how to do the sum", calcKeys.filter((k) => !HOW[k].some((l) => /^How to: /.test(l))));
    const seen = {}; ["E", "P"].forEach((k) => { for (let n = 1; n <= 11; n++) for (let wn = 1; wn <= 60; wn++) { const items = (k === "E" && n === 11) ? held("E", 10).concat(it("E", 11, 1).slice(0, 2)) : held(k, n), wk = P.epnWeek(k, { masteryItems: items }, "week" + wn), page = P.epnLbPage(k, { name: "Sam", grade: "9th Grade", wn, weekDates: "" }, wk);
      wk.boxes.forEach((b) => { const key = b.k + b.stage + "." + b.v; if (b.how) { seen[b.how] = 1; if (page.indexOf('class="epn-how"') < 0 || page.indexOf(b.how) < 0 || (HOW[key] || []).indexOf(b.how) < 0) seen.BAD = 1; } else if (HOW[key]) seen.BAD = 1; }); } });
    ok(!seen.BAD && lines.every((l) => seen[l]), "a box prints its how-to line under its title, and over the weeks every line has its turn", lines.filter((l) => !seen[l]));
    ok(/Densities in g\/cm³: halite 2\.2, calcite 2\.7, fluorite 3\.2, pyrite 5, magnetite 5\.2, galena 7\.6, gold 19\.3\./.test(P.epnBox("E", 2, "b", 9).note), "the mineral box prints the table it asks the teen to read"); }

  console.log("\n9. the fixture, and a child without the classes");
  ok(OLDHTML.length < HTML.length && !/EARTHPHYS|epc[A-Z]|\bEPC_|\bEPS_/.test(OLDHTML) && FX.out(OLDHTML) === OLDHTML && OLDHTML.length === HTML.length - blk.length, "earth_phys_out cuts the block from index.html and nothing else");
  ok(OLDNB.length < NBSRC.length && !/epn[A-Z]|\bEPN_|\bEPS_|EARTHPHYS/.test(OLDNB) && FX.nb(OLDNB) === OLDNB && OLDNB.length === NBSRC.length - nblk.length, "…and from notebooks.js");
  ok(FX.hsClass === true && FX.controlChain === "2027-01-03o" && require("./test_fixtures/control_chain.js").stripAll(HTML).indexOf("EARTHPHYS") < 0 && require("./test_fixtures/algebra1_out.js").out(HTML).indexOf("EARTHPHYS") < 0, "the control chain and the Algebra 1 fixture take it out too");
  { const mk = (src) => { const win = { HA_FAMILY: { familyName: "Rivera Family" } }; new Function("window", "document", src)(win, undefined); return win.HoweNotebooks; };
    const N1 = mk(NBSRC), N0 = mk(OLDNB), dates = { monday: "January 11, 2027", tuesday: "January 12, 2027", wednesday: "January 13, 2027", thursday: "January 14, 2027", friday: "January 15, 2027" };
    const ctx = (type, items, grade) => ({ kidName: "Sam", nbKidName: "Sam", grade: grade, nbGrade: grade, notebookType: type, weekNum: "week20", weekDates: "January 11–15, 2027", weekData: { dates, tasks: [] }, extraPages: {}, prevSummary: {}, pace: [], units: [], masteryItems: items, nbPageTags: true });
    const names = (o) => { const out = []; o.student.replace(/data-nb-name="([^"]*)"/g, (m, n) => { out.push(n); return m; }); return out; };
    const lower = twins.map((r) => ({ subject: r[0][0], prompt: r[0][1], answer: "", status: "active" }));
    const same8 = ["lib78", "lib56", "lib34"].every((t) => { const a = N1.generate("zed", ctx(t, lower, "8th Grade")), b = N0.generate("zed", ctx(t, lower, "8th Grade")); return a.student === b.student && a.parent === b.parent && names(a).indexOf(NAMES.E) < 0 && names(a).indexOf(NAMES.P) < 0; });
    ok(same8, "a child without the classes prints exactly as before, in every library notebook, even holding all the earlier cards");
    const kids = ["lincoln", "ellis", "lucy", "julian"].map((k) => { try { const a = N1.generate(k, ctx("", lower, "")), b = N0.generate(k, ctx("", lower, "")); return a.student === b.student && a.parent === b.parent && a.student.length > 5000; } catch (e) { return String(e.message); } });
    ok(kids.every((x) => x === true), "the Howe children's own notebooks print exactly as before", kids);
    const both = held("E", 5).concat(held("P", 8)), o = N1.generate("zed", ctx("lib78", both, "9th Grade")), nm = names(o);
    ok(nm.filter((n) => n === NAMES.E).length === 1 && nm.filter((n) => n === NAMES.P).length === 1 && nm.indexOf(NAMES.E) < nm.indexOf("End of week") && /data-nb-day="week" data-nb-name="Earth science"/.test(o.student) && /data-nb-day="week" data-nb-name="Physical science"/.test(o.student), "a teen with both classes gets one page of each, tagged for the week, before End of week", nm);
    ok(/Earth science — work on paper/.test(o.parent) && /Physical science — work on paper/.test(o.parent) && (o.parent.match(/<b>Box [123]<\/b> · /g) || []).length >= 12, "the parent guide carries their answers");
    const one = N1.generate("zed", ctx("lib78", held("E", 5), "9th Grade"));
    ok(names(one).indexOf(NAMES.E) >= 0 && names(one).indexOf(NAMES.P) < 0, "a teen with one class gets only that class's page");
    const t = N1.generate("zed", Object.assign(ctx("lib78", both, "9th Grade"), { pageTurns: { on: true, perDay: 3 } }));
    ok(t.pageTurns && [NAMES.E, NAMES.P].every((n) => /day$/.test(t.pageTurns.days[n] || "") || t.pageTurns.waiting.indexOf(n) >= 0), "with pages a day on, each class page is given a school day or a turn", t.pageTurns && [t.pageTurns.days, t.pageTurns.waiting]); }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
