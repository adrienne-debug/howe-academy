/*
 * Node tests — 🔗 UAHOWE: the UA_ATTACH rows (Lucy, Ellis, Lincoln, Julian on the Math Fluency / Letters / Shapes paths)
 * are the Howe kids' own hook-up rows, so uaSpec reads them only in the Howe family (her "Yes, fix it" 2026-12-03).
 *   · Howe family (no HA_FAMILY, or familyId "howe"): every uaSpec / uaLocked / uaPlanAttach / _ustApply answer is byte for
 *     byte the stripped baseline's (this tree with the UAHOWE gate taken out);
 *   · another family whose kids happen to be called lucy / julian, enrolled on nothing: not locked on the three paths, and
 *     _ustApply hands back a write plan (Start / ➡ go the normal way) — the baseline locked them;
 *   · another family with other kid ids: byte for byte the baseline.
 * Runs the real STARTER_UNITS block (UNITATTACH inside it) and the real HA_IS_HOWE line sliced from index.html.
 *   run: node test_ua_attach_howe.js
 */
const fs = require("fs"), path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };

// ── the change, and the baseline = this tree with the UAHOWE gate taken out ──
const GATED = 'const t=(typeof HA_IS_HOWE==="undefined"||HA_IS_HOWE)&&(UA_ATTACH[u.id]||UA_ATTACH[u.starter]);';
const PLAIN = "const t=UA_ATTACH[u.id]||UA_ATTACH[u.starter];";
const TAG = " · UAHOWE: UA_ATTACH = the Howe kids' rows, read only in the Howe family (her \"Yes, fix it\" 2026-12-03)";
const strip = s => s.replace(GATED, PLAIN).replace(TAG, "");
const BASE = strip(SRC);

console.log("── the change ──");
ok("exactly one line carries UAHOWE, and it is uaSpec", SRC.split("\n").filter(l => l.includes("UAHOWE")).length === 1 && SRC.split("\n").find(l => l.includes("UAHOWE")).startsWith("function uaSpec(u,kid)"));
ok("the gate appears once; stripping it leaves no UAHOWE and changes exactly one line", (() => { const a = SRC.split("\n"), b = BASE.split("\n"); return SRC.split(GATED).length === 2 && !BASE.includes("UAHOWE") && a.length === b.length && a.filter((l, i) => l !== b[i]).length === 1; })());
ok("uaSpec is the only code that reads UA_ATTACH (outside comments and the table itself)", (() => {
  const reads = SRC.split("\n").map(l => l.replace(/\/\/.*$/, "")).filter(l => /UA_ATTACH\b/.test(l) && !/^const UA_ATTACH=/.test(l) && !/^if\(typeof UA_ATTACH!=="undefined"\) UA_ATTACH\[SCI_UNIT_ID\]=\{/.test(l) && !/^UA_ATTACH\.\w+=\{ get \w+\(\)\{ return looseSpec\(/.test(l)
    && !/^if\(typeof UA_ATTACH!=="undefined"\) UA_ATTACH\[LAN_ID\]=\{ get ellis\(\)\{/.test(l)   // LANEXT (2026-12-24): Ellis's Language Arts: Next Steps row is added from that block — still read only by uaSpec
    && !/^if\(typeof UA_ATTACH!=="undefined"\) UA_ATTACH\[LAU_ID\]=\{ get lincoln\(\)\{/.test(l)   // LAUPPER (2026-12-25): Lincoln's Language Arts: Upper Steps row is added from that block — still read only by uaSpec
    && !/^if\(typeof UA_ATTACH!=="undefined"\) UA_ATTACH\.measure_path=\{ ellis:\{/.test(l)   // MEASUREUP (2026-12-24): Ellis's Measurements row is added from that block — still read only by uaSpec
    && !/^if\(typeof UA_ATTACH!=="undefined"\) UA_ATTACH\[RPN_ID\]=\{ lincoln:\{/.test(l)   // RATIOPATH (2026-12-25): the 6th grader's percent-card row is added from that block — still read only by uaSpec
    && !/^if\(typeof UA_ATTACH!=="undefined"\) UA_ATTACH\[BFA_ID\]=\{ lincoln:\{/.test(l)   // BEFOREALG (2026-12-25): the 6th grader's Before Algebra row is added from that block — still read only by uaSpec
    && !/^Object\.defineProperty\(UA_ATTACH\.first_vocabulary,"lincoln",\{/.test(l)   // LINVOCAB (2026-12-25): the 6th grader's Vocabulary row joins the same table — still read only by uaSpec
    && !/^Object\.defineProperty\(UA_ATTACH\.first_vocabulary,"ellis",\{/.test(l));   // VOCAB34 (2026-12-24): the 4th grader's row joins LOOSEDECKS' table for the same unit — still read only by uaSpec
  //   // LOOSEDECKS (2026-12-22): two rows are added to the table from that block — still read only by uaSpec · SCISTART (2026-12-23): so is Science Starters' row
  return reads.length === 1 && reads[0].startsWith("function uaSpec(");
})());
ok("the four names still sit in the table (used only in the Howe app)", /const UA_ATTACH=\{ math_fluency_path:\{ lucy:\{stage:6,fill:true\}, ellis:\{stage:7,fill:true\}, lincoln:\{stage:8,fill:true,strayOk:true\}, julian:\{stage:2,fill:false\} \},/.test(SRC));
ok("geoAdoptSpec / usAdoptSpec are still asked after the table, unchanged", SRC.includes('return (t&&t[kid])||(typeof geoAdoptSpec==="function"?geoAdoptSpec(u,kid):null)||(typeof usAdoptSpec==="function"?usAdoptSpec(u,kid):null); }'));

// ── a world: the real STARTER_UNITS block + the real HA_IS_HOWE line, for a given family ──
function world(src, fam, kids) {
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible"].map(fnSrc).join("\n");
  const VOCAB = src.slice(src.indexOf("const MAST_VOCAB_DEFS={"), src.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
  const HOWE_LINE = src.slice(src.indexOf("const HA_IS_HOWE   ="), src.indexOf("\n", src.indexOf("const HA_IS_HOWE   =")));
  const G = { writes: [], content: { innerHTML: "" }, masteryData: {}, currData: { subjects: {}, done: {} }, unitStudies: {} };
  kids.forEach(k => { G.masteryData[k] = []; G.masteryData[k + "_custom_items"] = []; G.masteryData[k + "_settings"] = {}; G.currData.subjects[k] = {}; });
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const window = fam ? { HA_FAMILY: fam } : {};
  const w = new Function("G", "db", "window", `
    ${HOWE_LINE}
    const masteryData=G.masteryData, currData=G.currData; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } let masteryKid=${JSON.stringify(kids[0])}; function subjName(k,s){ return s; }
    const MAST_BANK_MAP={}; ${VOCAB}
    ${GATE}
    ${block}
    return { HA_IS_HOWE, STARTER_UNITS, uaSpec, uaLocked, uaHooked, uaPlanAttach, _ustApply, _ustStagesWithCards };`)(G, db, window);
  Object.keys(w.STARTER_UNITS).forEach(id => { try { G.unitStudies[id] = w.STARTER_UNITS[id](); } catch (e) { /* a starter that needs more of the app is skipped the same way on both sides */ } });
  w.G = G; return w;
}
const PATHS = ["math_fluency_path", "letters_path", "shapes_path", "colors_path", "animals_path", "word_families_path", "science_starters", "la_next_path", "la_upper_path"];   // COLORSPATH · ANIMALSPATH (2026-12-18): Julian's Colors Path and Animals Path rows are Howe rows too · WFSPELL (2026-12-23): so is Lucy's Word Families row · SCISTART (2026-12-23): and her Science Starters row · LANEXT (2026-12-24): and Ellis's Language Arts: Next Steps row
const firstStage = (w, u) => { const s = w._ustStagesWithCards(u)[0]; return s ? s.n : null; };
// Every answer the UNITATTACH gate gives, for every starter unit × kid, unhooked and hooked — as one JSON string.
function answers(src, fam, kids) {
  const out = [];
  const run = hooked => {
    const w = world(src, fam, kids), us = w.G.unitStudies;
    Object.keys(us).sort().forEach(id => kids.forEach(kid => {
      const u = us[id];
      if (hooked) { u.enrolled = Object.assign({}, u.enrolled, { [kid]: true }); }
      const r = { id, kid, hooked };
      const tryJ = f => { try { return JSON.stringify(f()); } catch (e) { return "ERR " + e.message; } };
      r.spec = tryJ(() => w.uaSpec(u, kid));
      r.locked = tryJ(() => w.uaLocked(u, kid));
      r.plan = tryJ(() => w.uaPlanAttach(id, kid, 1733300000000));
      r.apply = tryJ(() => { if (hooked) return "n/a"; const f = world(src, fam, kids), fu = f.G.unitStudies[id], s = firstStage(f, fu); return s == null ? null : f._ustApply(fu, kid, s, "", "", ""); });   // a fresh world each time: _ustApply adds to the kid's in-memory list
      out.push(r);
    }));
  };
  run(false); run(true);
  return out;
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const firstDiff = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) if (JSON.stringify(a[i]) !== JSON.stringify(b[i])) return [a[i], b[i]]; return null; };

const HOWE_KIDS = ["lucy", "ellis", "lincoln", "julian", "caleb"];
console.log("\n── Howe family: byte for byte the baseline ──");
[[null, "no HA_FAMILY (the Howe site)"], [{ familyId: "howe" }, 'familyId "howe"'], [{}, "HA_FAMILY with no familyId"]].forEach(([fam, label]) => {
  const now = answers(SRC, fam, HOWE_KIDS), base = answers(BASE, fam, HOWE_KIDS);
  ok(label + ": HA_IS_HOWE is true", world(SRC, fam, HOWE_KIDS).HA_IS_HOWE === true);
  ok(label + ": every uaSpec / uaLocked / uaPlanAttach / _ustApply answer equals the baseline (" + now.length + " rows)", same(now, base), firstDiff(now, base));
  ok(label + ": Lucy / Ellis / Lincoln / Julian are still locked behind the hook-up on the Math Fluency Path; Julian on Letters and Shapes", (() => {
    const w = world(SRC, fam, HOWE_KIDS), us = w.G.unitStudies;
    return ["lucy", "ellis", "lincoln", "julian"].every(k => w.uaLocked(us.math_fluency_path, k) === true && w._ustApply(us.math_fluency_path, k, firstStage(w, us.math_fluency_path), "", "", "") === null)
      && w.uaLocked(us.letters_path, "julian") && w.uaLocked(us.shapes_path, "julian") && !w.uaLocked(us.letters_path, "lucy");
  })());
});

console.log("\n── another family whose kids are called lucy and julian ──");
{ const FAM = { familyId: "test-fam", familyName: "Test", kids: ["lucy", "julian"] }, KIDS = ["lucy", "julian"];
  const w = world(SRC, FAM, KIDS), wb = world(BASE, FAM, KIDS), us = w.G.unitStudies, ub = wb.G.unitStudies;
  ok("HA_IS_HOWE is false", w.HA_IS_HOWE === false);
  ok("baseline: they were locked (the bug — Lucy on Math, Julian on Math / Letters / Shapes)", wb.uaLocked(ub.math_fluency_path, "lucy") && wb.uaLocked(ub.math_fluency_path, "julian") && wb.uaLocked(ub.letters_path, "julian") && wb.uaLocked(ub.shapes_path, "julian"));
  PATHS.forEach(id => KIDS.forEach(kid => {
    ok(id + " · " + kid + ": no hook-up spec, not locked", w.uaSpec(us[id], kid) === null && w.uaLocked(us[id], kid) === false);
    const s = firstStage(w, us[id]), r = w._ustApply(JSON.parse(JSON.stringify(us[id])), kid, s, "", "", "");
    ok(id + " · " + kid + ": _ustApply (Start / ➡) hands back a write plan for stage " + s, !!r && typeof r === "object" && Object.keys(r.iu || {}).length > 0, r);
    ok(id + " · " + kid + ": uaPlanAttach says this kid has no hook-up step (writes nothing)", (p => !p.ok && p.writes.length === 0 && /hooks up in a later step/.test(p.why))(w.uaPlanAttach(id, kid, 1733300000000)));
  }));
  ok("the only differences from the baseline are on the three Howe-row paths for these two kids", (() => {
    const now = answers(SRC, FAM, KIDS), base = answers(BASE, FAM, KIDS);
    return now.length === base.length && now.every((r, i) => same(r, base[i]) || (PATHS.includes(r.id) && KIDS.includes(r.kid)));
  })());
  ok("nothing was written while asking", w.G.writes.length === 0);
}

console.log("\n── another family with other kid ids: no difference at all ──");
{ const FAM = { familyId: "test-fam", familyName: "Test", kids: ["mia", "sam"] }, KIDS = ["mia", "sam"];
  const now = answers(SRC, FAM, KIDS), base = answers(BASE, FAM, KIDS);
  ok("every uaSpec / uaLocked / uaPlanAttach / _ustApply answer equals the baseline (" + now.length + " rows)", same(now, base), firstDiff(now, base));
  ok("…and they are not locked on the three paths", (() => { const w = world(SRC, FAM, KIDS); return PATHS.every(id => KIDS.every(k => w.uaLocked(w.G.unitStudies[id], k) === false)); })());
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
