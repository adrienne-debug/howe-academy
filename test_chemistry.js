// ⚗️ CHEMISTRY — the high school Chemistry class, built the way Algebra 1 was (Adrienne 2026-12-29: "Yes, build all 17"; her
// rule for every class the same day, "Yes, move those 38": the drills hold only what is memorized, a how-to is taught on the
// class's notebook page, problems are practiced in the notebook; her rule 2026-12-18: everything on a notebook page comes from
// a unit that is on for the child; her standing rule 2026-12-24: a new unit joins every place that builds from the unit
// list). Made-up kids only.
// Run: node test_chemistry.js
//   1. index.html: one CHEMISTRY block, dated, with her words; it writes nothing
//   2. the class is its own unit: 15 stages, one flip deck, 299 cards that are words, rules, formulas and facts only
//   3. earlier work counts: the twins, each with its science card's own back, on the same-cards table
//   4. the class picker: the class joins by its own record; a tick starts stage 1
//   5. a teen who already learned the science words is not given them twice
//   6. the lists a class joins without a row of its own
//   7. the notebook: the card list is the same text in both files; the page prints only from the class's own cards
//   8. every problem's answer on the parent guide is right (worked out again here with this test's own tables)
//   9. the how-to lines: every kind of box teaches its how-to; no how-to is a card
//  10. the fixture, and nothing changes for a child without the class (the Howe children's own notebooks print the same)
"use strict";
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FX = require("./test_fixtures/chemistry_out.js"), OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const A = "// CHEMISTRY_START", B = "// CHEMISTRY_END\n", blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const NA = "  // NB_CHEMISTRY_START", NB = "  // NB_CHEMISTRY_END\n", nblk = NBSRC.slice(NBSRC.indexOf(NA), NBSRC.indexOf(NB) + NB.length);
const ncode = nblk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const ID = "chemistry_class", DECK = "Chemistry", HOME = "Science";
// the 5th–6th test's boot (its helper, read from its file so the two never drift), with the class list's block run after the units
const T56 = fs.readFileSync(path.join(__dirname, "test_grade56.js"), "utf8");
let bootSrc = T56.slice(T56.indexOf("const J ="), T56.indexOf('const A = "// GRADE56_START"'));
const HOOK = "return { STARTER_UNITS,";
if (!once(bootSrc, HOOK)) throw new Error("test_chemistry: the 5th–6th boot changed shape");
bootSrc = bootSrc.replace(HOOK, "${o.after || \"\"}\n    return { ev: (s) => eval(s), hsc: (typeof hscAll===\"function\") ? { hscAll, hscOf, hscOpen, hscTick, hscSave, hscPartState, st: () => _hsc } : null, STARTER_UNITS,");
const SETW = 'set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },';
if (!once(bootSrc, SETW)) throw new Error("test_chemistry: the 5th–6th boot's stand-in database changed shape");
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
const cap = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);

// ── THIS TEST'S OWN CHEMISTRY: its own tables and its own arithmetic, typed here and never read from the page's code ──
// symbol: [name, atomic number, atomic mass, group, period, metal?]
const EL = { H: ["hydrogen", 1, 1.01, 1, 1, 0], He: ["helium", 2, 4.0, 18, 1, 0], Li: ["lithium", 3, 6.94, 1, 2, 1], Be: ["beryllium", 4, 9.01, 2, 2, 1], B: ["boron", 5, 10.81, 13, 2, 0], C: ["carbon", 6, 12.01, 14, 2, 0], N: ["nitrogen", 7, 14.01, 15, 2, 0], O: ["oxygen", 8, 16.0, 16, 2, 0], F: ["fluorine", 9, 19.0, 17, 2, 0], Ne: ["neon", 10, 20.18, 18, 2, 0],
  Na: ["sodium", 11, 22.99, 1, 3, 1], Mg: ["magnesium", 12, 24.31, 2, 3, 1], Al: ["aluminum", 13, 26.98, 13, 3, 1], Si: ["silicon", 14, 28.09, 14, 3, 0], P: ["phosphorus", 15, 30.97, 15, 3, 0], S: ["sulfur", 16, 32.06, 16, 3, 0], Cl: ["chlorine", 17, 35.45, 17, 3, 0], Ar: ["argon", 18, 39.95, 18, 3, 0], K: ["potassium", 19, 39.1, 1, 4, 1], Ca: ["calcium", 20, 40.08, 2, 4, 1],
  Fe: ["iron", 26, 55.85, 8, 4, 1], Cu: ["copper", 29, 63.55, 11, 4, 1], Zn: ["zinc", 30, 65.38, 12, 4, 1], Br: ["bromine", 35, 79.9, 17, 4, 0], Ag: ["silver", 47, 107.87, 11, 5, 1], I: ["iodine", 53, 126.9, 17, 5, 0] };
const BYNAME = {}; Object.keys(EL).forEach((s) => { BYNAME[EL[s][0]] = s; });
// measured values from the reference tables: atomic radius (pm, calculated), first ionization energy (kJ/mol), Pauling electronegativity
const RAD = { Li: 167, Be: 112, B: 87, C: 67, N: 56, O: 48, F: 42, Na: 190, Mg: 145, Al: 118, Si: 111, P: 98, S: 88, Cl: 79, K: 243, Ca: 194, Br: 94, I: 115 };
const IE = { Li: 520, Be: 900, B: 801, C: 1086, N: 1402, O: 1314, F: 1681, Na: 496, Mg: 738, Al: 578, Si: 787, P: 1012, S: 1000, Cl: 1251, K: 419, Ca: 590, Br: 1140, I: 1008 };
const PAUL = { H: 2.2, Li: 0.98, Be: 1.57, B: 2.04, C: 2.55, N: 3.04, O: 3.44, F: 3.98, Na: 0.93, Mg: 1.31, Al: 1.61, Si: 1.9, P: 2.19, S: 2.58, Cl: 3.16, K: 0.82, Ca: 1.0, Br: 2.96, I: 2.66 };
const ZNAME = { 1: "hydrogen", 2: "helium", 6: "carbon", 7: "nitrogen", 15: "phosphorus", 16: "sulfur", 19: "potassium", 20: "calcium", 27: "cobalt", 28: "nickel", 38: "strontium", 39: "yttrium", 53: "iodine", 54: "xenon", 55: "cesium", 56: "barium", 82: "lead", 84: "polonium", 86: "radon", 88: "radium", 90: "thorium", 91: "protactinium", 92: "uranium", 93: "neptunium", 94: "plutonium", 95: "americium" };
const KIND = { gold: "element", water: "compound", air: "mixture", "table salt": "compound", "oxygen gas": "element", "salt water": "mixture", "carbon dioxide": "compound", iron: "element", soil: "mixture", sugar: "compound", "copper wire": "element", milk: "mixture", helium: "element", "baking soda": "compound", granite: "mixture", "aluminum foil": "element", brass: "mixture", ammonia: "compound" };
const CHANGE = { "ice melting": "physical", "wood burning": "chemical", "iron rusting": "chemical", "water boiling": "physical", "sugar dissolving in tea": "physical", "an egg frying": "chemical", "paper tearing": "physical", "milk turning sour": "chemical", "a candle burning": "chemical", "glass breaking": "physical", "bread baking": "chemical", "a puddle drying up": "physical", "silver tarnishing": "chemical", "dry ice turning to gas": "physical", "a nail bending": "physical", "fireworks going off": "chemical" };
const CATION = { sodium: ["Na", 1], potassium: ["K", 1], lithium: ["Li", 1], magnesium: ["Mg", 2], calcium: ["Ca", 2], aluminum: ["Al", 3], ammonium: [{ N: 1, H: 4 }, 1], "iron(II)": ["Fe", 2], "iron(III)": ["Fe", 3], "copper(II)": ["Cu", 2], zinc: ["Zn", 2], silver: ["Ag", 1] };
const ANION = { chloride: ["Cl", 1], bromide: ["Br", 1], fluoride: ["F", 1], iodide: ["I", 1], oxide: ["O", 2], sulfide: ["S", 2], nitride: ["N", 3], hydroxide: [{ O: 1, H: 1 }, 1], nitrate: [{ N: 1, O: 3 }, 1], sulfate: [{ S: 1, O: 4 }, 2], carbonate: [{ C: 1, O: 3 }, 2], phosphate: [{ P: 1, O: 4 }, 3] };
const SPEC = { water: 4.18, aluminum: 0.9, iron: 0.45, copper: 0.39 };
const SUBS = "₀₁₂₃₄₅₆₇₈₉", SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const near = (a, b, tol) => typeof a === "number" && typeof b === "number" && isFinite(a) && isFinite(b) && Math.abs(a - b) <= (tol == null ? 1e-9 : tol) * Math.max(1, Math.abs(a), Math.abs(b));
const num = (s) => Number(String(s).trim().replace(/,/g, "").replace(/−/g, "-"));
const unsup = (s) => Number(String(s).replace(/⁻/g, "-").split("").map((c) => (SUPS.indexOf(c) >= 0 ? SUPS.indexOf(c) : c)).join(""));
const sci = (s) => { const m = /^([\d.]+) × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/.exec(String(s).trim()); return m ? { m: Number(m[1]), e: unsup(m[2]), v: Number(m[1]) * Math.pow(10, unsup(m[2])) } : null; };
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
// a formula's atoms, by this test's own parser (a stack for the parentheses)
function atoms(f) {
  const s = String(f).split("").map((c) => (SUBS.indexOf(c) >= 0 ? SUBS.indexOf(c) : c)).join(""), stack = [{}]; let i = 0;
  const rd = () => { let n = ""; while (i < s.length && /\d/.test(s[i])) n += s[i++]; return n ? +n : 1; };
  while (i < s.length) {
    if (s[i] === "(") { stack.push({}); i++; }
    else if (s[i] === ")") { i++; const k = rd(), top = stack.pop(), under = stack[stack.length - 1]; Object.keys(top).forEach((e) => { under[e] = (under[e] || 0) + top[e] * k; }); }
    else if (/[A-Z]/.test(s[i])) { let e = s[i++]; if (i < s.length && /[a-z]/.test(s[i])) e += s[i++]; const k = rd(), cur = stack[stack.length - 1]; cur[e] = (cur[e] || 0) + k; }
    else throw new Error("formula? " + f);
  }
  if (stack.length !== 1) throw new Error("formula? " + f);
  return stack[0];
}
const mass = (f) => { const a = atoms(f); return Object.keys(a).reduce((t, e) => t + EL[e][2] * a[e], 0); };
const sameAtoms = (a, b) => { const k = Array.from(new Set(Object.keys(a).concat(Object.keys(b)))); return k.every((e) => (a[e] || 0) === (b[e] || 0)); };
// "2 H₂ + O₂ → 2 H₂O" → { l: [[2, "H₂"], [1, "O₂"]], r: [[2, "H₂O"]] }, and whether the atoms balance
function eqn(s, arrow) {
  const side = (x) => x.split(" + ").map((t) => { const m = /^(?:(\d+) )?(\S+)$/.exec(t.trim()); if (!m) throw new Error("equation? " + s); return [m[1] ? +m[1] : 1, m[2]]; });
  const p = s.split(arrow || " → "); if (p.length !== 2) throw new Error("equation? " + s);
  return { l: side(p[0]), r: side(p[1]) };
}
function balanced(q) { const tot = (side) => { const t = {}; side.forEach(([c, f]) => { const a = atoms(f); Object.keys(a).forEach((e) => { t[e] = (t[e] || 0) + a[e] * c; }); }); return t; }; return sameAtoms(tot(q.l), tot(q.r)); }
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const lowest = (q) => q.l.concat(q.r).map((x) => x[0]).reduce(gcd) === 1;
const isElement = (f) => Object.keys(atoms(f)).length === 1;
function reactionKind(q) {
  const L = q.l.map((x) => x[1]), Rr = q.r.map((x) => x[1]);
  const fuel = L.find((f) => { const a = atoms(f); return a.C && a.H && Object.keys(a).every((e) => "CHO".indexOf(e) >= 0); });
  if (fuel && L.indexOf("O₂") >= 0 && L.length === 2 && J(Rr.slice().sort()) === J(["CO₂", "H₂O"])) return "combustion";
  if (Rr.length === 1 && L.length > 1) return "synthesis";
  if (L.length === 1 && Rr.length > 1) return "decomposition";
  if (L.length === 2 && Rr.length === 2 && L.filter(isElement).length === 1 && Rr.filter(isElement).length === 1) return "single replacement";
  if (L.length === 2 && Rr.length === 2 && !L.some(isElement) && !Rr.some(isElement)) return "double replacement";
  return "?";
}
function sigfigs(t) { let d = String(t); if (d.indexOf(".") >= 0) return d.replace(".", "").replace(/^0+/, "").length; return d.replace(/^0+/, "").replace(/0+$/, "").length; }
function config(z) { const out = []; let top = 0, val = 0; [["1s", 2, 1], ["2s", 2, 2], ["2p", 6, 2], ["3s", 2, 3], ["3p", 6, 3], ["4s", 2, 4]].forEach(([nm, capy, lvl]) => { if (z <= 0) return; const k = Math.min(z, capy); z -= k; out.push(nm + String(k).split("").map((c) => SUPS[c]).join("")); if (lvl > top) { top = lvl; val = 0; } val += k; }); return { s: out.join(" "), val }; }
// an ionic compound's atoms from its name, by this test's own ion tables
function ionic(name) {
  const m = /^(\S+) (\S+)$/.exec(name), c = m && CATION[m[1]], a = m && ANION[m[2]]; if (!c || !a) return null;
  const g = gcd(c[1], a[1]), nc = a[1] / g, na = c[1] / g, out = {}, put = (ion, k) => { if (typeof ion === "string") out[ion] = (out[ion] || 0) + k; else Object.keys(ion).forEach((e) => { out[e] = (out[e] || 0) + ion[e] * k; }); };
  put(c[0], nc); put(a[0], na); return { atoms: out, nc, na, polyC: typeof c[0] !== "string", polyA: typeof a[0] !== "string" };
}
function molName(f) {
  const m = /^([A-Z][a-z]?)([₀-₉]*)([A-Z][a-z]?)([₀-₉]*)$/.exec(f); if (!m) return null;
  const k = (s) => (s ? +s.split("").map((c) => SUBS.indexOf(c)).join("") : 1), PRE = ["", "mono", "di", "tri", "tetra", "penta", "hexa"], ROOT = { O: "oxide", Cl: "chloride", F: "fluoride", S: "sulfide", Br: "bromide", N: "nitride" };
  const first = (k(m[2]) > 1 ? PRE[k(m[2])] : "") + EL[m[1]][0], second = (PRE[k(m[4])] + ROOT[m[3]]).replace(/[ao]oxide$/, "oxide");
  return first + " " + second;
}
// one box's answers checked against its own problems → "" when every one is right, else what was wrong
const WANT = { "s1.a": 6, "s1.b": 4, "s2.a": 6, "s2.b": 6, "s2.c": 3, "s3.a": 4, "s3.b": 3, "s4.a": 4, "s4.b": 6, "s5.a": 6, "s5.b": 6, "s6.a": 6, "s6.b": 4, "s7.a": 6, "s7.b": 6, "s8.a": 4, "s8.b": 4, "s8.c": 3, "s9.a": 4, "s9.b": 4, "s10.a": 4, "s10.b": 4, "s11.a": 3, "s11.b": 3, "s12.a": 3, "s12.b": 3, "s13.a": 6, "s13.b": 4, "s14.a": 3, "s14.b": 4, "s15.a": 3, "s15.b": 4 };
function checkBox(bx) {
  const parts = bx.ans.split(" · "), id = bx.concept.replace("chemistry.", ""), bad = [], want = WANT[id];
  if (parts.length !== want || bx.cells.length !== want) return id + ": " + parts.length + " answers and " + bx.cells.length + " problems, wanted " + want;
  const useMass = {}; String(bx.use || "").replace(/([A-Z][a-z]?) (\d+\.\d\d)/g, (q, e, v) => { useMass[e] = Number(v); return q; });
  const massesGiven = (fs2) => fs2.every((f) => Object.keys(atoms(f)).every((e) => near(useMass[e], EL[e][2])));
  parts.forEach((p, pi) => { let good = false; const cell = text(bx.cells[pi]), has = (...xs) => xs.every((x) => cell.replace(/\s/g, "").indexOf(String(x).replace(/\s/g, "")) >= 0); let m;
    try {
      if (id === "s1.a") { m = /^(.+): (element|compound|mixture|physical change|chemical change)$/.exec(p); good = has(m[1]) && (KIND[m[1]] === m[2] || CHANGE[m[1]] + " change" === m[2]) && !has(m[2]); }
      else if (id === "s1.b") { m = /^(\S+): (.+); (\d+) in all$/.exec(p); const said = {}; m[2].split(", ").forEach((t) => { const k = /^(\d+) (\w+)$/.exec(t); said[k[2]] = +k[1]; }); const a = atoms(m[1]); good = has(m[1]) && sameAtoms(a, said) && Object.keys(a).reduce((t, e) => t + a[e], 0) === +m[3]; }
      else if (id === "s2.a") { m = /^(\S+) (\w+): (\d)$/.exec(p); good = has(m[1] + " " + m[2]) && sigfigs(m[1]) === +m[3] && /^[\d.]+$/.test(m[1]); }
      else if (id === "s2.b") { m = /^(.+) = (.+)$/.exec(p); const a = sci(m[1]), b = sci(m[2]), s = a || b, plain = a ? m[2] : m[1]; good = !!s && !(a && b) && (pi < 3 ? !!b : !!a) && s.m >= 1 && s.m < 10 && near(num(plain), s.v, 1e-9) && has(pi < 3 ? plain : m[1]) && !has(pi < 3 ? m[2] : plain); }
      else if (id === "s2.c") { if ((m = /^(\S+) g ÷ (\S+) cm³: D = (\S+) g\/cm³$/.exec(p))) good = pi === 0 && near(num(m[1]) / num(m[2]), num(m[3]), 1e-3) && has("mass of " + m[1] + " g", "volume of " + m[2] + " cm³");
        else if ((m = /^(\S+) g\/cm³ × (\S+) cm³: m = (\S+) g$/.exec(p))) good = pi === 1 && near(num(m[1]) * num(m[2]), num(m[3]), 1e-3) && has("is " + m[1] + " g/cm³", "mass of " + m[2] + " cm³");
        else if ((m = /^(\S+) g ÷ (\S+) g\/cm³: V = (\S+) cm³$/.exec(p))) good = pi === 2 && near(num(m[1]) / num(m[2]), num(m[3]), 1e-3) && has("is " + m[2] + " g/cm³", "does " + m[1] + " g"); }
      else if (id === "s3.a") { m = /^(\w+)-(\d+) (atom|ion, charge (\d)([+−])): (\d+) protons, (\d+) neutrons, (\d+) electrons$/.exec(p); const z = EL[BYNAME[m[1]]][1], ch = m[4] ? (m[5] === "+" ? +m[4] : -m[4]) : 0; good = has(p.split(": ")[0]) && +m[6] === z && +m[7] === +m[2] - z && +m[8] === z - ch && +m[7] >= 0; }
      else if (id === "s3.b") { m = /^(\w)-(\d+) \((\d+)%\) and \1-(\d+) \((\d+)%\): (\S+) amu$/.exec(p); good = has(p.split(": ")[0]) && +m[3] + +m[5] === 100 && near((m[2] * m[3] + m[4] * m[5]) / 100, num(m[6]), 1e-9) && +m[4] > +m[2]; }
      else if (id === "s4.a") { m = /^(\w+) \((\d+)\): (.+), (\d) valence electrons?$/.exec(p); const c = config(+m[2]); good = has(m[1], "atomic number " + m[2]) && EL[BYNAME[m[1]]][1] === +m[2] && c.s === m[3] && c.val === +m[4] && !has("1s"); }
      else if (id === "s4.b") { m = /^(\w+): (\d) valence electrons?, (gains|loses) (\d), ([A-Z][a-z]?)([²³]?)([⁺⁻])$/.exec(p); const s = BYNAME[m[1]], g = EL[s][3], val = g <= 2 ? g : g - 10, k = m[6] ? SUPS.indexOf(m[6]) : 1;
        good = has(m[1]) && m[5] === s && +m[2] === val && (val <= 3 ? m[3] === "loses" && +m[4] === val && m[7] === "⁺" : m[3] === "gains" && +m[4] === 8 - val && m[7] === "⁻") && k === +m[4] && (EL[s][5] === 1) === (m[3] === "loses"); }
      else if (id === "s5.a") { m = /^(\w+): group (\d+), period (\d), (.+), (metal|nonmetal)$/.exec(p); const e = EL[BYNAME[m[1]]], fam = e[3] === 1 ? "alkali metals" : e[3] === 2 ? "alkaline earth metals" : e[3] === 17 ? "halogens" : e[3] === 18 ? "noble gases" : (e[3] >= 3 && e[3] <= 12) ? "transition metals" : "?";
        good = has(m[1]) && +m[2] === e[3] && +m[3] === e[4] && m[4] === fam && (m[5] === "metal") === (e[5] === 1); }
      else if (id === "s5.b") { m = /^(bigger atom|higher ionization energy|higher electronegativity), (\w+) or (\w+): (\w+)$/.exec(p); const T = m[1] === "bigger atom" ? RAD : m[1] === "higher ionization energy" ? IE : PAUL, other = m[4] === m[2] ? m[3] : m[2];
        good = has(m[1], m[2] + " or " + m[3]) && (m[4] === m[2] || m[4] === m[3]) && T[m[4]] > T[other]; }
      else if (id === "s6.a") { m = /^(\S+): (ionic \(a metal and a nonmetal\)|covalent \(two nonmetals\))$/.exec(p); const es = Object.keys(atoms(m[1])); good = has(m[1]) && es.length === 2 && (/^ionic/.test(m[2]) ? es.filter((e) => EL[e][5]).length === 1 : es.every((e) => !EL[e][5])); }
      else if (id === "s6.b") { m = /^(\w+) and (\w+): (\d\.\d), (nonpolar covalent|polar covalent|ionic)$/.exec(p); const k = /^(\w+) \((\d\.\d)\) and (\w+) \((\d\.\d)\)/.exec(cell), d = Math.round(Math.abs(k[2] - k[4]) * 10);
        good = k[1] === m[1] && k[3] === m[2] && Math.abs(k[2] - PAUL[m[1]]) < 0.2 && Math.abs(k[4] - PAUL[m[2]]) < 0.2 && d === Math.round(m[3] * 10) && m[4] === (d < 5 ? "nonpolar covalent" : d <= 17 ? "polar covalent" : "ionic")
          && (m[4] === "ionic") === (EL[m[1]][5] !== EL[m[2]][5]); }   // …and the rule's answer agrees with what the two elements are
      else if (id === "s7.a" || id === "s7.b") { m = /^(.+): (.+)$/.exec(p); const name = id === "s7.a" ? m[1] : m[2], f = id === "s7.a" ? m[2] : m[1], io = ionic(name);
        if (io) good = sameAtoms(atoms(f), io.atoms) && (io.polyC && io.nc > 1 || io.polyA && io.na > 1) === /\(/.test(f) && has(m[1]) && !has(m[2]);
        else good = id === "s7.b" && molName(f) === name && Object.keys(atoms(f)).every((e) => !EL[e][5]) && has(m[1]) && !has(m[2]); }
      else if (id === "s8.a") { m = /^(\S+): (\d+\.\d\d) g\/mol$/.exec(p); good = has(m[1]) && near(mass(m[1]), +m[2], 1e-4) && massesGiven([m[1]]); }
      else if (id === "s8.b") { const AV = 6.02e23;
        if ((m = /^(\S+) g of (\S+): (\S+) mol$/.exec(p))) good = near(num(m[1]) / mass(m[2]), num(m[3]), 2e-3) && has(m[1] + " g of " + m[2]) && massesGiven([m[2]]);
        else if ((m = /^(\S+) mol of (\S+): (\S+) g$/.exec(p))) good = near(num(m[1]) * mass(m[2]), num(m[3]), 1e-3) && has(m[1] + " mol of " + m[2]) && massesGiven([m[2]]);
        else if ((m = /^(\S+) mol of (\S+): (.+) particles$/.exec(p))) good = near(num(m[1]) * AV, sci(m[3]).v, 5e-3) && sci(m[3]).m < 10 && has(m[1] + " mol of " + m[2]);
        else if ((m = /^(.+) particles of (\S+): (\S+) mol$/.exec(p))) good = near(sci(m[1]).v / AV, num(m[3]), 5e-3) && has(m[1] + " particles of " + m[2]); }
      else if (id === "s8.c") { m = /^(\S+): (.+)$/.exec(p); const a = atoms(m[1]), M = mass(m[1]), said = {}; m[2].split(", ").forEach((t) => { const k = /^(\w+) (\d+\.\d)%$/.exec(t); said[k[1]] = +k[2]; });
        good = has(m[1]) && J(Object.keys(said).sort()) === J(Object.keys(a).sort()) && Object.keys(a).every((e) => Math.abs(said[e] - EL[e][2] * a[e] / M * 100) <= 0.051) && massesGiven([m[1]]); }
      else if (id === "s9.a") { const q = eqn(p); good = balanced(q) && lowest(q) && q.l.concat(q.r).some((x) => x[0] > 1) && q.l.concat(q.r).every((x) => has(x[1])) && !/\d [A-Z(]/.test(cell); }
      else if (id === "s9.b") { m = /^(.+): (synthesis|decomposition|single replacement|double replacement|combustion)$/.exec(p); const q = eqn(m[1]); good = balanced(q) && lowest(q) && reactionKind(q) === m[2] && has(m[1]) && !has(m[2]); }
      else if (id === "s10.a") { m = /^(.+), (\S+) (mol|g) (\S+): (\S+) (mol|g) (\S+)$/.exec(p); const q = eqn(m[1]), gi = q.l.find((x) => x[1] === m[4]), wj = q.r.find((x) => x[1] === m[7]);
        good = balanced(q) && lowest(q) && !!gi && !!wj && m[3] === m[6] && (pi < 2) === (m[3] === "mol") && has(m[1], m[2] + " " + m[3] + " of " + m[4], m[7])
          && (m[3] === "mol" ? near(num(m[2]) * wj[0] / gi[0], num(m[5]), 1e-9) : near(num(m[2]) / mass(m[4]) * wj[0] / gi[0] * mass(m[7]), num(m[5]), 6e-3) && massesGiven([m[4], m[7]])); }
      else if (id === "s10.b") { if ((m = /^(.+), (\d+) mol (\S+) and (\d+) mol (\S+): (\S+) runs out first, (\d+) mol (\S+)$/.exec(p))) { const q = eqn(m[1]), a = q.l.find((x) => x[1] === m[3]), b = q.l.find((x) => x[1] === m[5]), pr = q.r.find((x) => x[1] === m[8]), ka = m[2] / a[0], kb = m[4] / b[0];
          good = pi < 2 && balanced(q) && ka !== kb && m[6] === (ka < kb ? m[3] : m[5]) && near(Math.min(ka, kb) * pr[0], +m[7]) && has(m[1], m[2] + " mol of " + m[3], m[4] + " mol of " + m[5]); }
        else if ((m = /^(\S+) g out of (\S+) g: (\d+)%$/.exec(p))) good = pi >= 2 && near(num(m[1]) / num(m[2]) * 100, +m[3], 1e-9) && +m[3] < 100 && has("could make " + m[2] + " g", "made " + m[1] + " g"); }
      else if (id === "s11.a") { const K = (c) => num(c) + 273;
        if ((m = /^(\S+) L at (\S+) atm, then (\S+) atm: (\S+) L$/.exec(p))) good = pi === 0 && near(num(m[1]) * num(m[2]) / num(m[3]), num(m[4]), 6e-3) && m[2] !== m[3] && has(m[1] + " L at " + m[2] + " atm", "to " + m[3] + " atm");
        else if ((m = /^(\S+) L at (\S+) °C, then (\S+) °C: (\S+) L$/.exec(p))) good = pi === 1 && near(num(m[1]) * K(m[3]) / K(m[2]), num(m[4]), 6e-3) && m[2] !== m[3] && has(m[1] + " L at " + m[2] + " °C", "to " + m[3] + " °C");
        else if ((m = /^(\S+) atm at (\S+) °C, then (\S+) °C: (\S+) atm$/.exec(p))) good = pi === 2 && near(num(m[1]) * K(m[3]) / K(m[2]), num(m[4]), 6e-3) && m[2] !== m[3] && has(m[1] + " atm and " + m[2] + " °C", "to " + m[3] + " °C"); }
      else if (id === "s11.b") { if ((m = /^(\S+) mol at STP: (\S+) L$/.exec(p))) good = near(num(m[1]) * 22.4, num(m[2]), 1e-3) && has(m[1] + " mol");
        else if ((m = /^(\S+) L at STP: (\S+) mol$/.exec(p))) good = near(num(m[1]) / 22.4, num(m[2]), 1e-3) && has(m[1] + " L");
        else if ((m = /^(\S+) mol in (\S+) L at (\S+) °C: (\S+) atm$/.exec(p))) good = near(num(m[1]) * 0.0821 * (num(m[3]) + 273) / num(m[2]), num(m[4]), 6e-3) && has(m[1] + " mol", m[2] + " L tank", m[3] + " °C"); }
      else if (id === "s12.a") { if ((m = /^(\S+) mol in (\S+) L: (\S+) M$/.exec(p))) good = near(num(m[1]) / num(m[2]), num(m[3]), 1e-3) && has(m[1] + " mol", m[2] + " L");
        else if ((m = /^(\S+) g of (\S+) \((\S+) g\/mol\) in (\S+) mL: (\S+) M$/.exec(p))) good = near(mass(m[2]), num(m[3]), 1e-4) && near(num(m[1]) / mass(m[2]) / (num(m[4]) / 1000), num(m[5]), 2e-3) && num(m[5]) <= 2 && has(m[1] + " g of " + m[2], "molar mass " + m[3], m[4] + " mL");
        else if ((m = /^(\S+) mL of (\S+) M: (\S+) mol$/.exec(p))) good = near(num(m[1]) / 1000 * num(m[2]), num(m[3]), 1e-3) && has(m[1] + " mL", m[2] + " M"); }
      else if (id === "s12.b") { if ((m = /^(\S+) mL of (\S+) M diluted to (\S+) mL: (\S+) M$/.exec(p))) good = near(num(m[1]) * num(m[2]), num(m[3]) * num(m[4]), 2e-3) && has(m[1] + " mL of " + m[2] + " M", "to " + m[3] + " mL");
        else if ((m = /^(\S+) mL of (\S+) M from (\S+) M stock: (\S+) mL$/.exec(p))) good = near(num(m[1]) * num(m[2]), num(m[3]) * num(m[4]), 2e-3) && has(m[3] + " M stock", m[1] + " mL of " + m[2] + " M");
        else if ((m = /^(\S+) mL of (\S+) M diluted to (\S+) M: (\S+) mL$/.exec(p))) good = near(num(m[1]) * num(m[2]), num(m[3]) * num(m[4]), 2e-3) && has(m[1] + " mL of " + m[2] + " M", "is " + m[3] + " M");
        good = good && num(m[1]) > 0; }
      else if (id === "s13.a") { const kd = (z) => (z < 7 ? "acid" : z > 7 ? "base" : "neutral");
        if ((m = /^\[H⁺\] = 1 × 10(\S+) M: pH (\d+), pOH (\d+), (acid|base|neutral)$/.exec(p))) { const ph = -Math.log10(Math.pow(10, unsup(m[1]))); good = pi < 3 && near(ph, +m[2], 1e-9) && +m[2] + +m[3] === 14 && m[4] === kd(+m[2]) && has("1 × 10" + m[1]); }
        else if ((m = /^pH (\d+): \[H⁺\] = 1 × 10(\S+) M, (acid|base|neutral)$/.exec(p))) good = pi >= 3 && -unsup(m[2]) === +m[1] && m[3] === kd(+m[1]) && has("pH = " + m[1]) && !has("10" + m[2]); }
      else if (id === "s13.b") { if ((m = /^(\S+) mL of (\S+) M NaOH and (\S+) mL of HCl: (\S+) M$/.exec(p))) good = pi < 2 && near(num(m[1]) * num(m[2]) / num(m[3]), num(m[4]), 2e-3) && has(m[1] + " mL of " + m[2] + " M NaOH", m[3] + " mL of HCl");
        else { const q = eqn(p), acid = q.l[0][1], base = q.l[1][1], salt = q.r[0][1], aa = atoms(acid), ab = atoms(base), as = atoms(salt), metal = Object.keys(ab).find((e) => EL[e][5]);
          good = pi >= 2 && balanced(q) && lowest(q) && q.r.length === 2 && q.r[1][1] === "H₂O" && /^H/.test(acid) && /OH/.test(base) && !as.H && as[metal] > 0 && Object.keys(aa).filter((e) => e !== "H").every((e) => as[e] > 0) && has(acid + " + " + base + " →") && !has(salt); } }
      else if (id === "s14.a") { m = /^(\S+) g of (\w+) \(c = (\S+)\) from (\S+) °C to (\S+) °C: q = (\S+) J \((gains|loses) heat\)$/.exec(p); const q = num(m[1]) * SPEC[m[2]] * (num(m[5]) - num(m[4]));
        good = near(SPEC[m[2]], num(m[3])) && near(q, num(m[6]), 1e-6) && (q > 0) === (m[7] === "gains") && q !== 0 && has(m[1] + " g of " + m[2], "c = " + m[3], "from " + m[4] + " °C to " + m[5] + " °C"); }
      else if (id === "s14.b") { m = /^(.+ ⇌ .+), (.+): (shifts right|shifts left|no shift)$/.exec(p); const sides = m[1].split(" ⇌ ").map((s) => s.split(" + ")), heat = sides[0].indexOf("heat") >= 0 ? "L" : sides[1].indexOf("heat") >= 0 ? "R" : "?", st = m[2];
          const mol = sides.map((s) => s.filter((t) => t !== "heat").reduce((t, x) => t + (/^(\d+) /.test(x) ? +/^(\d+) /.exec(x)[1] : 1), 0)), on = (f) => (sides[0].some((x) => x.replace(/^\d+ /, "") === f) ? "L" : sides[1].some((x) => x.replace(/^\d+ /, "") === f) ? "R" : "?");
          const q = { l: sides[0].filter((t) => t !== "heat").map((t) => { const k = /^(?:(\d+) )?(\S+)$/.exec(t); return [k[1] ? +k[1] : 1, k[2]]; }), r: sides[1].filter((t) => t !== "heat").map((t) => { const k = /^(?:(\d+) )?(\S+)$/.exec(t); return [k[1] ? +k[1] : 1, k[2]]; }) };
          let exp = "?", k;
          if ((k = /^more (\S+) is added$/.exec(st))) exp = on(k[1]) === "L" ? "shifts right" : "shifts left";
          else if ((k = /^some (\S+) is taken out$/.exec(st))) exp = on(k[1]) === "L" ? "shifts left" : "shifts right";
          else if (st === "the temperature is raised") exp = heat === "L" ? "shifts right" : "shifts left";
          else if (st === "the temperature is lowered") exp = heat === "L" ? "shifts left" : "shifts right";
          else if (st === "the pressure is raised") exp = mol[0] === mol[1] ? "no shift" : mol[0] < mol[1] ? "shifts left" : "shifts right";
          else if (st === "the pressure is lowered") exp = mol[0] === mol[1] ? "no shift" : mol[0] < mol[1] ? "shifts right" : "shifts left";
          else if (st === "a catalyst is added") exp = "no shift";
          good = heat !== "?" && balanced(q) && exp === m[3] && has(m[1], st); }
      else if (id === "s15.a") { m = /^(\S+) g, half-life (\d+) (\w+), after (\d+) (\w+): (\d+) half-li(?:fe|ves), (\S+) g$/.exec(p); good = m[3] === m[5] && +m[4] / +m[2] === +m[6] && near(num(m[1]) / Math.pow(2, +m[6]), num(m[7]), 1e-9) && +m[6] >= 1 && has("sample of " + m[1] + " g", "half-life of " + m[2] + " " + m[3], "after " + m[4] + " " + m[3]); }
      else if (id === "s15.b") { m = /^(\w+)-(\d+) \((\d+)\), (alpha|beta): (\w+)-(\d+) \((\d+)\)$/.exec(p); const dA = m[4] === "alpha" ? 4 : 0, dZ = m[4] === "alpha" ? -2 : 1;
        good = ZNAME[+m[3]] === m[1] && +m[6] === +m[2] - dA && +m[7] === +m[3] + dZ && ZNAME[+m[7]] === m[5] && has(m[1] + "-" + m[2], "atomic number " + m[3], m[4]) && !has(m[5] + "-"); }
    } catch (e) { good = false; }
    if (!good) bad.push(id + " #" + pi + ": " + p); });
  return bad.join(" | ");
}

(async () => {
  console.log("\n1. the block");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// SCISTART_END\n") && HTML.indexOf(B) < HTML.indexOf("\nconst SAME_CARDS=["), "one CHEMISTRY block, after the science unit's and before the same-cards table reads the classes");
  const words = blk.replace(/\n\/\/\s*/g, " ");
  ok(/2026-12-29/.test(blk) && /"Yes, build all 17"/.test(words) && /"Yes, move those 38"/.test(words) && /Beside their courses/.test(words) && /So have that freedom/.test(words) && /2026-12-18/.test(blk) && /2026-12-24/.test(blk), "dated, with her words and her rules");
  ok(HTML.indexOf("\u{1F500}") < 0, "no 🔀");
  ok(!/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS|innerHTML|document\./i.test(code), "the block writes nothing and draws nothing");
  ok(!/_path\b|_starters\b/.test(code) && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(code), "no other unit's id and no child's or family's name in its code");

  console.log("\n2. the class is its own unit");
  const w = boot(), u = w.STARTER_UNITS[ID](), cards = u.decks[0].cards, every = allCards(w);
  ok(u.id === ID && u.starter === ID && u.title === "Chemistry" && u.family === "science" && u.nbInsert === false && !u.gradeStart && !u.flowAfter, "its own record: titled Chemistry, in the science family, with no grade start and no unit path (a class is picked, never started by a grade)");
  ok(u.stages.length === 15 && J(u.stages.map((s) => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]) && /^Catch-up: /.test(u.stages[0].label) && u.stages.every((s) => s.label && !/[<>]/.test(s.label)), "fifteen stages in order, the first a catch-up", u.stages.map((s) => s.label));
  ok(J(u.stages.map((s) => s.label.replace(/^Catch-up: /, ""))) === J(["matter, atoms and formulas", "Measuring in chemistry", "Inside the atom", "Electrons", "The periodic table", "Bonding", "Names and formulas", "The mole", "Chemical equations", "How much reacts (stoichiometry)", "Gases", "Solutions", "Acids and bases", "Energy, rates and equilibrium", "Nuclear chemistry"]), "the stages, in the order a first-year chemistry book teaches them");
  ok(u.stages.every((s) => !/parent.s choice/i.test(s.label)) && !/parent.?s choice/i.test(code.replace(/NO PARENT.*$/m, "")), "no parent's-choice stage: nothing here is held for a parent's yes");
  ok(u.decks.length === 1 && u.decks[0].key === DECK && u.decks[0].mode === "flip" && u.decks[0].introCap === 2 && u.decks[0].groupBy === "family", "one flip deck of its own, two new cards at a time");
  ok(cards.length === 299 && new Set(cards.map((c) => c.name)).size === 299 && cards.every((c, i) => c.order === i + 1 && c.family && typeof c.def === "string" && c.def.length > 0), "299 cards, every front once, every one with a back", cards.length);
  ok(u.stages.every((s) => { const n = cards.filter((c) => c.stage === s.n).length; return n >= 9 && n <= 26; }) && cards.every((c, i) => !i || c.stage >= cards[i - 1].stage), "9 to 26 cards a stage, in stage order", u.stages.map((s) => cards.filter((c) => c.stage === s.n).length));
  ok(cards.every((c) => !/[.\/#$\[\]<]/.test(c.name) && !/</.test(c.def) && c.name.length <= 100), "a front is a legal key (no . / # $ [ ]) and no card has a < sign", cards.filter((c) => /[.\/#$\[\]<]/.test(c.name) || /</.test(c.def) || c.name.length > 100).map((c) => c.name));
  // words, rules, formulas and facts only: a question to answer by heart, never a problem to work out and never a how-to
  const WORK = /^(Solve|Balance|Calculate|Convert|Find |Write |Name |Work out|Draw |Count )/, HOWTO = /^(How do you|How can you|How would you|When is|When do you|Why |What is the first step|What should you)/;
  ok(cards.every((c) => /\?$/.test(c.name) && !WORK.test(c.name)), "every front is a question, and none says solve, balance, calculate, find or write", cards.filter((c) => !/\?$/.test(c.name) || WORK.test(c.name)).map((c) => c.name));
  ok(cards.every((c) => !HOWTO.test(c.name)), "no front is a how-to or a thinking question (those are taught on the notebook page)", cards.filter((c) => HOWTO.test(c.name)).map((c) => c.name));
  ok(cards.filter((c) => /\d/.test(c.name.replace(/group \d+|groups 3 to 12|step of 1|carbon-12/g, ""))).length === 0, "no front carries a number to work with", cards.filter((c) => /\d/.test(c.name.replace(/group \d+|groups 3 to 12|step of 1|carbon-12/g, ""))).map((c) => c.name));
  const back = (n) => (cards.find((c) => c.name === n) || {}).def;
  ok(["What is the formula for density?", "What is Avogadro’s number?", "What is the ideal gas law?", "What is Boyle’s law?", "What is the formula for molarity?", "What is the dilution formula?", "What is the formula for pH?", "What is the formula for heat gained or lost?", "What is the formula for percent yield?", "What is half-life?"].every((n) => cards.some((c) => c.name === n)), "the formulas and laws a first chemistry course asks by heart are there");
  ok(back("What is the ideal gas law?") === "PV = nRT" && back("What is Avogadro’s number?").indexOf("6.02 × 10²³") === 0 && back("What is the dilution formula?") === "M₁V₁ = M₂V₂" && back("What is the formula for pH?") === "pH = −log[H⁺]" && back("What is the combined gas law?") === "P₁V₁ ÷ T₁ = P₂V₂ ÷ T₂" && back("What is the volume of one mole of any gas at STP?") === "22.4 liters" && back("What is the formula of the sulfate ion?") === "SO₄²⁻" && back("What is the formula of sulfuric acid?") === "H₂SO₄" && back("What is the specific heat of liquid water?").indexOf("4.18") === 0 && back("What do pH and pOH add up to?") === "14", "…and they are right");
  ok(back("What happens to the numbers of an atom in alpha decay?") === "The mass number goes down by 4 and the atomic number goes down by 2" && back("What are the seven diatomic elements?") === "H₂, N₂, O₂, F₂, Cl₂, Br₂ and I₂" && back("How many electrons can a d sublevel hold?") === "10" && back("Which element has the highest electronegativity?") === "Fluorine", "…and so are the facts");
  ok(!/radiometric|carbon dating|age of (the )?earth|billion years|million years|evolution|big bang/i.test(code) && !/radiometric|carbon dating|age of (the )?earth|billion years|million years|evolution|big bang/i.test(ncode), "half-life is a fact about a sample: no rock dating and no age of the Earth in the cards or on the page");
  const cr = u.course;
  ok(cr && cr.key === "chemistry" && cr.name === "Chemistry" && cr.subject === "science" && J(cr.usual) === J(["10"]) && J(cr.after) === J(["algebra1"]) && cr.stage === 1 && cr.what.length > 20 && Array.isArray(cr.needs) && cr.needs.length >= 3 && cr.needs.every((n) => /^[a-z]+\/[a-z]+\/[A-Za-z]+$/.test(n)), "its course record: science, usual in 10th, usually after Algebra 1, starts at stage 1, and what the catch-up check asks", cr);
  ok(cr.needs.every((n) => { const k = n.split("/"); return k[0] === "math" && HTML.indexOf('{key:"' + k[1] + '",name:') > 0 && HTML.indexOf('["' + k[2] + '",') > 0; }), "every step the catch-up check asks for is a real step of the placement checks", cr.needs);
  ok(w.ev("typeof STARTER_HOWTO") !== "undefined" && w.ev("STARTER_HOWTO")[DECK] && /by heart/.test(w.ev("STARTER_HOWTO")[DECK].main) && /notebook/.test(w.ev("STARTER_HOWTO")[DECK].main), "the deck's how-to says: by heart here, problems in the notebook");
  ok(/goes beside your own book or class/.test(u.desc) && /answers are on the parent guide/.test(u.desc) && !/credit/i.test(u.desc + cr.what), "the unit's own words say it goes beside their course, and never call it a credit");

  console.log("\n3. earlier work counts");
  const twins = w.ev("chcTwins()");
  ok(twins.length === 46 && twins.every((r) => r.length === 2 && r[0][0] === HOME && r[1][0] === DECK && cards.some((c) => c.name === r[1][1])) && new Set(twins.map((r) => r[0][1])).size === 46, "46 twins, each [the science deck, the word there] and [this deck, the question here]", twins.length);
  const wrong = twins.filter((r) => { const home = every.filter((c) => c.deck === r[0][0] && c.name === r[0][1] && c.unit !== ID), mine = cards.find((c) => c.name === r[1][1]); return home.length !== 1 || !mine || cap(home[0].def) !== mine.def; });
  ok(wrong.length === 0, "each twin's back is its science card's back, word for word (with a capital letter to start)", wrong.map((r) => r[0][1]));
  ok(twins.every((r) => r[1][1].toLowerCase().indexOf(r[0][1].toLowerCase().replace(/ of a reaction| of an atom/, "").split(" ")[0]) >= 0), "…and its question asks for that very word", twins.filter((r) => r[1][1].toLowerCase().indexOf(r[0][1].toLowerCase().replace(/ of a reaction| of an atom/, "").split(" ")[0]) < 0).map((r) => r[1]));
  const homeStage = twins.map((r) => every.find((c) => c.deck === HOME && c.name === r[0][1]).stage);
  ok(homeStage.every((s) => s >= 13 && s <= 37) && !homeStage.some((s) => s === 42 || s === 43), "the science words come from its ordinary stages, none from a parent's-choice stage", homeStage);
  const TW = w.ev("SAME_TWINS"), key = w.ev("sameKey"), SC = w.ev("SAME_CARDS");
  ok(twins.every((r) => (TW[key(r[0][0], r[0][1])] || []).indexOf(key(DECK, r[1][1])) >= 0 && (TW[key(DECK, r[1][1])] || []).indexOf(key(r[0][0], r[0][1])) >= 0), "every twin is on the same-cards table, both ways");
  ok(twins.every((r) => SC.filter((row) => row.some((x) => x[0] === r[0][0] && String(x[1]).toLowerCase() === r[0][1].toLowerCase())).length === 1), "…and no science word of the class is on a second row there (a second row would take the first one's place)", twins.filter((r) => SC.filter((row) => row.some((x) => x[0] === r[0][0] && String(x[1]).toLowerCase() === r[0][1].toLowerCase())).length !== 1).map((r) => r[0][1]));
  const twinName = {}; twins.forEach((r) => { twinName[r[1][1]] = 1; });
  const taken = cards.filter((c) => every.some((x) => x.unit !== ID && x.name === c.name));
  ok(taken.length === 0, "no front of the class is the name of any other unit's card (a back is kept by the card's name)", taken.map((c) => c.name));
  ok(u.stages.every((s) => cards.some((c) => c.stage === s.n && !twinName[c.name])), "every stage has cards that are new here, so a teen who knows every science word still gets cards at each stage");
  const reg = w.ev("HS_CLASS_REG");
  ok(reg.ids.indexOf(ID) >= 0 && reg.ids.filter((x) => x === ID).length === 1 && reg.decks[DECK] === 1 && twins.every((r) => reg.twins.some((t) => J(t) === J(r))), "the class tells the shared lists its unit, its deck and its twins");

  console.log("\n4. the class picker");
  { const h = w.hsc, all = h.hscAll(), c = all.find((x) => x.key === "chemistry");
    ok(c && c.name === "Chemistry" && c.subject === "science" && c.parts.length === 1 && c.parts[0].id === ID && c.parts[0].stage === 1, "Chemistry is on the class list by its own record", c && c.parts.map((p) => p.id));
    ok(all.every((x) => x.after.every((k) => all.some((y) => y.key === k))) && all.filter((x) => x.key === "chemistry").length === 1, "its \"usually after\" names a class that is on the list, and it is there once");
    const G = w.G; h.hscOpen("ten"); const s0 = G.content.innerHTML;
    ok(/Chemistry<\/span>/.test(s0) && /usual in 10th grade/.test(s0) && /Usually taken after Algebra 1\. You can still start it now\./.test(s0) && /atoms, the periodic table, bonding, names and formulas, the mole, equations, gases, solutions, acids and bases/.test(s0), "the sheet shows it with its plain words, usual in 10th grade, and a note that never blocks");
    h.hscTick("chemistry"); h.hscSave(); await tick(); await tick();
    const us = w.units()[ID], items = G.masteryData.ten || [];
    ok(us && us.enrolled.ten === true && us.kidStage.ten.stage === 1 && G.tx.length === 1 && G.tx[0][0] === "unitStudies/" + ID && G.tx[0][1] === "created", "a tick and Save adds the unit (create-only) and puts the teen on stage 1, with Algebra 1 not taken");
    ok(items.length === 2 && items.every((it) => it.subject === DECK && it.status === "introduction" && cards.some((c) => c.stage === 1 && c.name === it.prompt && c.def === it.answer)), "the first two stage 1 cards are in the teen's drills, backs and all", items.map((it) => it.prompt));
    ok(G.writes.every((x) => !/^(mastery|unitStudies|notebookSettings)$/.test(x[1]) && x[1] !== "mastery/ten_settings") && G.writes.some((x) => x[0] === "set" && x[1] === "notebookSettings/ten/courses/chemistry"), "targeted writes only", G.writes.map((x) => x[0] + " " + x[1]));
    ok(h.hscPartState("ten", h.hscAll().find((x) => x.key === "chemistry").parts[0]) === "in", "and a second Save would not start it again"); }

  console.log("\n5. a teen who already learned the science words");
  { const mast = { nine: twins.map((r, i) => ({ id: "t" + i, subject: r[0][0], prompt: r[0][1], status: "active", tier: "weekly" })) };
    const w2 = boot({ mastery: mast }), h = w2.hsc, G = w2.G, part = h.hscAll().find((x) => x.key === "chemistry").parts[0];
    ok(h.hscPartState("nine", part) === "open", "holding the science unit's cards does not look like \"already taking this class\"");
    h.hscOpen("nine"); h.hscTick("chemistry"); h.hscSave(); await tick(); await tick();
    const items = G.masteryData.nine, mine = items.filter((it) => it.subject === DECK);
    ok(w2.units()[ID].kidStage.nine.stage === 1 && mine.length === 2 && mine.every((it) => !twinName[it.prompt]), "the class starts, and the two cards that come in are new ones: no twin is given twice", mine.map((it) => it.prompt));
    const bank = G.masteryData.nine_custom_items || [];
    ok(!bank.some((b) => b.cat === DECK && twinName[b.name]) && !items.some((it) => it.subject === DECK && twinName[it.prompt]), "no twin waits in the word bank either"); }

  console.log("\n6. the shared lists");
  { const sv = HTML.slice(HTML.indexOf("const SVM_NOSTART={"), HTML.indexOf("function svmPlain(")), pl = HTML.slice(HTML.indexOf("const PLC_NOCHECK={"), HTML.indexOf("const PLC_PATHS="));
    const r1 = new Function("HS_CLASS_REG", sv + "; return SVM_NOSTART;")({ ids: [ID], decks: {}, twins: [] }), r2 = new Function("HS_CLASS_REG", pl + "; return PLC_NOCHECK;")({ ids: [ID], decks: {}, twins: [] });
    ok(/high school class/.test(r1["chemistry class"] || "") && /high school class/.test(r2["chemistry class"] || ""), "the set-up survey's no-start list and the placement checks' no-check list both have it, with the reason", [r1["chemistry class"], r2["chemistry class"]]); }
  ok((HTML.split("\n").find((l) => /^\s*const _learnFlip=/.test(l)) || "").indexOf("HS_CLASS_REG.decks[cat]===1") > 0, "the drill's answer-card line reads every class deck, so a Chemistry card flips to its answer");
  ok((blk.match(/HS_CLASS_REG/g) || []).length === 6 && !/SAME_CARDS|SVM_NOSTART|PLC_NOCHECK|_learnFlip|HSC_LIST|HCU_|PT_EVERY|PT_BAND/.test(code), "the block only pushes onto the classes' list: it edits no shared line and names no other block's table");
  ok(w.ev("typeof ufamPlace") === "function" ? (w.ev("ufamPlace")(null, ID) || {}).key === "science" : u.family === "science", "Units tab: it files under the science family");
  ok(!w.gruRows().some((r) => r.id === ID && r.at && Object.keys(r.at).length), "the 🌱 start button and the weekly feed never start it");

  console.log("\n7. the notebook page");
  const dataOf = (src, a, b) => src.slice(src.indexOf(a), src.indexOf(b) + b.length).split("\n").map((l) => l.replace(/^\s+/, "")).join("\n");
  const D1 = dataOf(HTML, "// CHCDATA_START", "// CHCDATA_END"), D2 = dataOf(NBSRC, "// CHCDATA_START", "// CHCDATA_END");
  ok(D1.length > 25000 && D1 === D2 && once(HTML, "// CHCDATA_START") && once(NBSRC, "// CHCDATA_START"), "the card list is the same text in index.html and notebooks.js");
  ok(once(NBSRC, NA) && once(NBSRC, NB) && NBSRC.indexOf(NA) > NBSRC.indexOf("  // NB_SCI78_END\n") && /2026-12-29/.test(nblk) && /"Yes, build all 17"/.test(nblk.replace(/\n\s*\/\/\s*/g, " ")) && /"Yes, move those 38"/.test(nblk.replace(/\n\s*\/\/\s*/g, " ")), "one NB_CHEMISTRY block, dated, with her words");
  ok(!/db\.ref|firebase|localStorage|\.set\(|\.update\(/.test(nblk) && !/PT_EVERY|PT_BAND|PT_REF/.test(nblk), "it writes nothing, and leaves pages a day to the high school notebook");
  const P = new Function("lbPage", "lbEsc", "lbT", "WPD_EMOJI", nblk + "\n return { chnBox, chnWeek, chnStage, chnLbGuide, chnLbPage, CHN_VARS, CHN_HOW, CHC_STAGES, HS_CLASS_PAGES, WPD_EMOJI };")(
    (title, sub, head, wk, dates, body) => '<div class="page">' + title + "|" + head + "|" + body + "</div>", (s) => String(s), () => ({ GM: "#0f766e", GL: "#cbd5e1" }), {});
  ok(cards.every((c) => P.chnStage(DECK, c.name) === c.stage) && P.chnStage(DECK, "What is the capital of France?") === 0 && P.chnStage("Vocabulary", cards[0].name) === 0, "chnStage reads every card's stage, and only on the class's own deck");
  ok(twins.every((r) => P.chnStage(r[0][0], r[0][1]) === 0 && P.chnStage(r[0][0], r[1][1]) === 0), "a science word on the science deck belongs to that unit: it makes no Chemistry page");
  const it = (k, st) => cards.filter((c) => (st ? c.stage === k : c.stage < k)).map((c) => ({ subject: DECK, prompt: c.name, answer: c.def, status: st ? "introduction" : "active" }));
  const held = (k) => it(k, 0).concat(it(k, 1).slice(0, 2));
  ok(P.chnWeek({ masteryItems: [] }, "week3") === null && P.chnWeek({}, "week3") === null && P.chnWeek({ masteryItems: twins.map((r) => ({ subject: r[0][0], prompt: r[0][1], status: "active" })) }, "week3") === null, "no card of the class → no page (an 8th grader with the science unit's cards gets none)");
  ok(P.chnWeek({ masteryItems: it(1, 1).slice(0, 2).map((x) => Object.assign({}, x, { status: "parked" })) }, "week3") === null, "parked cards do not count");
  { let good = true; const why = [];
    for (let k = 1; k <= 15; k++) for (let wn = 1; wn <= 12; wn++) { const wk = P.chnWeek({ masteryItems: held(k) }, "week" + wn), st = wk.boxes.map((b) => b.stage);
      if (wk.top !== k || st.some((s) => s > k) || st[0] !== k || st[1] !== k || wk.boxes[0].v === wk.boxes[1].v || wk.boxes.length < 2 || wk.boxes.length > 3 || (k > 1 && (wk.boxes.length !== 3 || st[2] >= k))) { good = false; why.push([k, wn, st]); } }
    ok(good, "at every stage and week: two different kinds of box from the newest stage, then one looking back, never a stage ahead of the drill", why.slice(0, 5)); }
  { const seen = {}; for (let wn = 1; wn <= 40; wn++) P.chnWeek({ masteryItems: held(12) }, "week" + wn).boxes.slice(2).forEach((b) => { seen[b.stage] = 1; });
    ok(Object.keys(seen).length === 11, "the looking-back box takes every earlier stage in its turn", Object.keys(seen)); }
  { const a = P.chnWeek({ masteryItems: held(8) }, "week5"), b = P.chnWeek({ masteryItems: held(8) }, "week5"), c = P.chnWeek({ masteryItems: held(8) }, "week8");
    ok(J(a) === J(b) && J(a.boxes.map((x) => x.ans)) !== J(c.boxes.map((x) => x.ans)), "the same week prints the same page; a later week has new problems"); }
  { const wk = P.chnWeek({ masteryItems: held(9) }, "week21"), page = P.chnLbPage({ name: "Sam", grade: "10th Grade", wn: 21, weekDates: "" }, wk), g = P.chnLbGuide(wk);
    ok(/^<div class="page">Chemistry — Week 21\|Chemistry\|/.test(page) && (page.match(/class="chn-box" data-chn="chemistry\.s\d+\.[abc]"/g) || []).length === wk.boxes.length, "the page is titled Chemistry and each box carries its concept");
    ok(/flex:1 1 auto/.test(page) && /align-content:space-evenly/.test(page), "the boxes grow to fill the page: no gap at the foot");
    const gAns = []; wk.boxes.forEach((b, i) => b.ans.split(" · ").forEach((a) => gAns.push("<b>Box " + (i + 1) + "</b> · " + a)));
    ok(Array.isArray(g) && g[0][0] === "⚗️" && /^Chemistry — /.test(g[0][1]) && /drill cards hold the words, rules, formulas and facts/.test(g[0][1]) && J(g.slice(1).map((r) => r[1])) === J(gAns) && g.slice(1).every((r) => r[0] === ""), "the parent guide has every answer on a line of its own, box by box");
    ok(g.every((r) => !/<(?!\/?b>)/.test(r[1])) && wk.boxes.every((b) => !/<(?!\/?(div|span)\b)/.test(b.cells.join(""))), "no stray < on the page or the guide"); }
  ok(P.WPD_EMOJI["Chemistry"] === "⚗️" && P.HS_CLASS_PAGES.some((c) => c.name === "Chemistry") && (nblk.match(/HS_CLASS_PAGES/g) || []).length === 4, "the class tells the notebook its page; the one shared line of the library notebook prints it");
  ok(typeof P.chnBox(8, "a", 12345).concept === "string" && J(P.chnBox(8, "a", 5)) === J(P.chnBox(8, "a", 5)) && P.chnBox(8, "a", 5).ans !== P.chnBox(8, "a", 6).ans && !/missed|masteryItems\.push|\.status\s*=[^=]/.test(ncode), "the door for a missed problem: the same concept with a new seed is a new box; no second system is built here");

  console.log("\n8. every answer on the parent guide is right");
  { let n = 0, probs = 0; const bad = [], kinds = Object.keys(WANT);
    for (let s = 1; s <= 15; s++) P.CHN_VARS[s].forEach((v) => { for (let seed = 1; seed <= 3900; seed += 97) { const bx = P.chnBox(s, v, seed * 97 + s), r = checkBox(bx); n++; probs += bx.ans.split(" · ").length; if (r) bad.push(r); } });
    ok(n === 41 * 32 && bad.length === 0, n + " boxes, " + probs + " problems: every answer worked out again here and found right", bad.slice(0, 6));
    ok(Object.keys(P.CHN_VARS).length === 15 && Object.keys(P.CHN_VARS).every((k) => P.CHN_VARS[k].length >= 2) && J([].concat(...Object.keys(P.CHN_VARS).map((k) => P.CHN_VARS[k].map((v) => "s" + k + "." + v))).sort()) === J(kinds.slice().sort()), "every stage has at least two kinds of box, and each kind is checked"); }
  { // the checker itself must catch a wrong answer
    const flip = (s, v, seed, from, to) => { const bx = P.chnBox(s, v, seed), wrong = Object.assign({}, bx, { ans: bx.ans.replace(from, to) }); return checkBox(bx) === "" && wrong.ans !== bx.ans && checkBox(wrong) !== ""; };
    ok(flip(8, "a", 77, /(\d)\.(\d\d) g\/mol/, (m, a, b) => ((+a + 1) % 10) + "." + b + " g/mol") && flip(9, "a", 78, /→ 2 /, "→ 3 ") && flip(13, "a", 5, /pH (\d+), pOH/, (m, a) => "pH " + (+a + 1) + ", pOH") && flip(5, "b", 9, /: (\w+)( ·|$)/, (m, a, b) => ": X" + b) && flip(15, "b", 3, /\((\d+)\)( ·|$)/, (m, a, b) => "(" + (+a + 1) + ")" + b) && flip(14, "b", 4, /shifts right|shifts left|no shift/, (m) => (m === "no shift" ? "shifts right" : "no shift")), "(a wrong answer is caught: the check has teeth)"); }
  { let n = 0, okUse = true; for (let seed = 1; seed < 80; seed++) ["8.a", "8.b", "8.c", "10.a"].forEach((k) => { const bx = P.chnBox(+k.split(".")[0], k.split(".")[1], seed); n++; if (!/^Use these masses: ([A-Z][a-z]? \d+\.\d\d)( · [A-Z][a-z]? \d+\.\d\d)*$/.test(bx.use)) okUse = false; });
    const wk = P.chnWeek({ masteryItems: held(8) }, "week4"), page = P.chnLbPage({ name: "Sam", grade: "10th Grade", wn: 4, weekDates: "" }, wk);
    ok(okUse && n === 316 && wk.boxes.some((b) => b.use) && wk.boxes.filter((b) => b.use).every((b) => page.indexOf('class="chn-use"') > 0 && page.indexOf(b.use) > 0), "a box that needs atomic masses prints the ones to use, so every family gets the same answers"); }

  console.log("\n9. the how-to lines");
  { const HOW = P.CHN_HOW, lines = [].concat(...Object.keys(HOW).map((k) => HOW[k]));
    ok(J(Object.keys(HOW).sort()) === J(Object.keys(WANT).map((k) => k.slice(1)).sort()) && lines.every((l) => l.length > 30 && l.length < 260 && !/</.test(l) && /[.]$/.test(l)) && new Set(lines).size === lines.length, lines.length + " short how-to lines, at least one for every kind of box", Object.keys(WANT).filter((k) => !HOW[k.slice(1)]));
    ok(/2026-12-29/.test(nblk) && lines.every((l) => /^(How to|Remember|Check|Ask of a change)/.test(l)), "each is a how-to, a reminder or a check, never a question");
    const seen = {}; for (let k = 1; k <= 15; k++) for (let wn = 1; wn <= 60; wn++) { const wk = P.chnWeek({ masteryItems: held(k) }, "week" + wn), page = P.chnLbPage({ name: "Sam", grade: "10th Grade", wn, weekDates: "" }, wk); wk.boxes.forEach((b) => { if (b.how) { seen[b.how] = 1; if (page.indexOf('class="chn-how"') < 0 || page.indexOf(b.how) < 0 || (HOW[b.stage + "." + b.v] || []).indexOf(b.how) < 0) seen.BAD = 1; } else seen.BAD = 1; }); }
    ok(!seen.BAD && lines.every((l) => seen[l]), "every box prints its how-to line under its title, and over the weeks every line has its turn", lines.filter((l) => !seen[l]));
    ok(cards.every((c) => lines.indexOf(c.name) < 0 && lines.indexOf(c.def) < 0), "no how-to line is also a drill card"); }

  console.log("\n10. the fixture, and a child without the class");
  ok(OLDHTML.length < HTML.length && !/CHEMISTRY|chc[A-Z]|CHC_/.test(OLDHTML.split("\n").filter((l) => l.length < 5000).join("\n")) && FX.out(OLDHTML) === OLDHTML && FX.hsClass === true && FX.controlChain === "2027-01-03k", "chemistry_out takes the class out of index.html");
  ok(OLDNB.length < NBSRC.length && !/chn[A-Z]|CHN_|CHC_|CHEMISTRY/.test(OLDNB.split("\n").filter((l) => l.length < 5000).join("\n")) && FX.nb(OLDNB) === OLDNB, "…and out of notebooks.js");
  ok(require("./test_fixtures/control_chain.js").stripAll(HTML).indexOf("CHEMISTRY") < 0 && require("./test_fixtures/algebra1_out.js").out(HTML).indexOf("CHEMISTRY") < 0, "the control chain takes it out too, and so does the Algebra 1 fixture (a later class comes out first)");
  { const mk = (src) => { const win = { HA_FAMILY: { familyName: "Rivera Family" } }; new Function("window", "document", src)(win, undefined); return win.HoweNotebooks; };
    const N1 = mk(NBSRC), N0 = mk(OLDNB), dates = { monday: "January 11, 2027", tuesday: "January 12, 2027", wednesday: "January 13, 2027", thursday: "January 14, 2027", friday: "January 15, 2027" };
    const ctx = (type, items, grade) => ({ kidName: "Sam", nbKidName: "Sam", grade: grade, nbGrade: grade, notebookType: type, weekNum: "week20", weekDates: "January 11–15, 2027", weekData: { dates, tasks: [] }, extraPages: {}, prevSummary: {}, pace: [], units: [], masteryItems: items, nbPageTags: true });
    const names = (o) => { const out = []; o.student.replace(/data-nb-name="([^"]*)"/g, (m, n) => { out.push(n); return m; }); return out; };
    const lower = twins.map((r) => ({ subject: r[0][0], prompt: r[0][1], answer: "", status: "active" }));
    const same8 = ["lib78", "lib56", "lib34"].every((t) => { const a = N1.generate("zed", ctx(t, lower, "8th Grade")), b = N0.generate("zed", ctx(t, lower, "8th Grade")); return a.student === b.student && a.parent === b.parent && names(a).indexOf("Chemistry") < 0; });
    ok(same8, "a child without the class prints exactly as before, in every library notebook, even holding all 46 science words");
    const kids = ["lincoln", "ellis", "lucy", "julian"].map((k) => { try { const a = N1.generate(k, ctx("", lower, "")), b = N0.generate(k, ctx("", lower, "")); return a.student === b.student && a.parent === b.parent && a.student.length > 5000; } catch (e) { return String(e.message); } });
    ok(kids.every((x) => x === true), "the Howe children's own notebooks print exactly as before", kids);
    const o = N1.generate("zed", ctx("lib78", held(9), "10th Grade")), nm = names(o);
    ok(nm.filter((n) => n === "Chemistry").length === 1 && nm.indexOf("Chemistry") === nm.indexOf("End of week") - 1 && /data-nb-day="week" data-nb-name="Chemistry"/.test(o.student), "a teen with the class gets one Chemistry page, tagged for the week, before End of week", nm);
    ok(!nm.some((n) => /^Science$|Algebra 1/.test(n)), "…and no page of the science unit or of another class comes along with it", nm);
    ok(/Chemistry — problems to work on paper/.test(o.parent) && (o.parent.match(/<b>Box [123]<\/b> · /g) || []).length >= 9, "the parent guide carries its answers");
    const t = N1.generate("zed", Object.assign(ctx("lib78", held(9), "10th Grade"), { pageTurns: { on: true, perDay: 3 } }));
    ok(t.pageTurns && /day$/.test(t.pageTurns.days["Chemistry"] || "") && t.pageTurns.waiting.indexOf("Chemistry") < 0, "with pages a day on, the class page gets a school day", t.pageTurns); }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
