// 📚 UNITLOOK — the Units page and a unit's page, one child at a time (Adrienne 2026-12-28). Runs the REAL UNITSTAB + UNITLOOK blocks
//   over a pretend family (made-up names).
//   1. the hooks: one block, each hook guarded, the fixture takes it all out; it writes nothing itself; no child's name; no shuffle emoji
//   2. a child's page: only that child's units, "with …" on a shared one, one row each, finished ones folded
//   3. Needs you: a finished project, a stage that waits for a tap; not one that starts by itself
//   4. an open row: move up, the two switches, and who else the notebook switch changes
//   5. Everyone: every unit, each child's own stage on it, units nobody started
//   6. ＋ Add a unit: only what the child is not on; the grade's usual ones on top; the search; starting goes through the old doors
//   7. a unit's page: one child, folds, every piece handed over is drawn
//   8. Mom's switch off: no controls, no Needs you, no writes
//   run: node test_unit_look.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), FX = require("./test_fixtures/unit_look_out.js");
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("markers " + a); return src.slice(i, j); };
const BLK = cut("// UNITLOOK_START", "// UNITLOOK_END"), CODE = BLK.replace(/^\s*\/\/.*$/gm, "");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 400) : "")); } };
const n = (h, re) => (h.match(new RegExp(re.source, "g")) || []).length, plain = h => h.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");

const KIDS = ["nora", "theo", "june"];
function world(o) {
  o = o || {}; const calls = [], ls = Object.assign({}, o.ls), stage = (a, b) => [{ n: 1, label: a }, { n: 2, label: b }];
  const deck = (key, k) => [{ key, cards: Array.from({ length: k }, (_, i) => ({ name: key + i, stage: 1, order: i + 1 })) }];
  const units = {
    pond: { id: "pond", title: "Pond Life", emoji: "🐸", desc: "Our own.", enrolled: { theo: true, june: true }, nbInsert: true, decks: deck("Pond", 4), activities: [{ key: "jar" }], activityClaims: { june: { jar: { ts: 1 } } } },
    clock_path: { id: "clock_path", starter: "clock_path", title: "Clock Path", emoji: "🕐", enrolled: { june: true, theo: true }, nbInsert: false, stages: stage("On the hour", "Half past"), kidStage: { june: { stage: 1 }, theo: { stage: 2 } }, decks: deck("Clock", 5) },
    blends_path: { id: "blends_path", starter: "blends_path", title: "Blends Path", emoji: "🧱", enrolled: { june: true }, stages: stage("Blends with l", "Blends with r"), kidStage: { june: { stage: 1 } }, decks: deck("Blends", 3) },
    maps_path: { id: "maps_path", starter: "maps_path", title: "Maps Path", emoji: "🗺", enrolled: { nora: true }, stages: stage("Near home", "Far away"), kidStage: { nora: { stage: 1 } }, decks: deck("Maps", 6) },
    cats: { id: "cats", title: "Cats", emoji: "🐱", desc: "House cats and wild cats.", enrolled: {}, decks: deck("Cats", 2) }
  };
  const S = { june: { clock_path: { stage: 1, total: 5, on: 2, learn: 1, ready: false, next: { n: 2, label: "Half past" } }, blends_path: { stage: 1, total: 3, on: 3, learn: 0, ready: true, next: { n: 2, label: "Blends with r" } } },
    theo: { clock_path: { stage: 2, total: 5, on: 5, learn: 0, ready: true, next: null } }, nora: { maps_path: { stage: 1, total: 6, on: 6, learn: 0, ready: true, next: { n: 2, label: "Far away" } } } };
  const say = nm => (...a) => { calls.push([nm].concat(a)); }, roster = o.roster || KIDS.slice();
  const ctx = { console, JSON, Object, Array, String, Number, Math, Set, Map, RegExp, Date, parseInt, isNaN, WeakMap, unitStudies: units, ROSTER: roster, KID_COLOR: { nora: "#1e3a5f", theo: "#1f5d3a", june: "#5b3a8c" },
    momHere: () => o.mom !== false, cap: s => s ? s[0].toUpperCase() + s.slice(1) : s, masteryData: {}, rulesData: {}, currData: { subjects: {} }, weekData: { tasks: [] }, notebookSettings: {}, famDefs: () => ({}), famList: x => x || [],
    cbTodayISO: () => "2026-10-21", _todayDay: "wednesday", checked: {}, claimed: {}, HA_LS: { getItem: k => ls[k] === undefined ? null : ls[k], setItem: (k, v) => { ls[k] = v; } }, document: { getElementById: () => null }, window: { scrollTo() {}, pageYOffset: 0 },
    unitStageStatus: (u, k) => (S[k] || {})[u.id] || null, _unitActs: u => u.activities || [], _unitStagedEnrollPending: u => !!u.stages, _ustStagesWithCards: u => u.stages || [],
    saOn: (u, k) => (o.auto || {})[u.id + "/" + k] !== false, saCan: u => !!u.stages, saRowHtml: u => u.stages ? "<div>row</div>" : "", saToggle: say("saToggle"), unitToggleNbInsert: say("nb"),
    unitStageMoveUp: say("moveUp"), unitEnroll: say("enroll"), starterUnitAdd: id => { calls.push(["starterAdd", id]); }, ubOpen: say("ubOpen"), unitOpenId: null, unitStageForm: null,
    STARTER_UNITS: { shapes_path: () => ({ id: "shapes_path", title: "Shapes Path", emoji: "🔷", desc: "Circles to solids.", stages: stage("Flat shapes", "Solid shapes") }), pond: () => units.pond },
    nbLevelGrade: () => ({ key: "1", label: "1st Grade" }), svmStart: id => id === "shapes_path" ? { stage: 2, what: "solid shapes" } : null, svySubject: () => "ours", svmRowOf: () => "math" };
  ctx.nukFocus = () => ctx.ulkFocus() || null;   // as the hook in nukFocus asks it
  ctx.openUnit = id => { ctx.unitOpenId = id; }; ctx.closeUnit = () => { ctx.unitOpenId = null; }; ctx.renderUnits = () => {};
  ctx.unitStageFormOpen = (id, k) => { calls.push(["form", id, k]); ctx.unitStageForm = { unitId: id, kid: k, stage: 1 }; };
  vm.createContext(ctx);
  vm.runInContext(cut("// UNITSTAB_START", "// UNITSTAB_END") + "\n" + BLK + "\nObject.defineProperty(this,'utsTab',{get:()=>utsTab,set:v=>{utsTab=v;}});Object.defineProperty(this,'ulkRow',{get:()=>ulkRow,set:v=>{ulkRow=v;}});Object.defineProperty(this,'ulkAdd',{get:()=>ulkAdd,set:v=>{ulkAdd=v;}});", ctx);
  return { c: ctx, calls, ls, page: () => ctx.ulkPageHTML() };
}
const rows = h => [...h.matchAll(/data-ulk-row="([^"]+)"/g)].map(m => m[1]);

console.log("── 1. the hooks ──");
{
  ok("one marked block", src.split("// UNITLOOK_START").length === 2 && src.split("// UNITLOOK_END").length === 2);
  const rest = src.replace(BLK, ""), hooks = rest.split("\n").filter(l => /\bulk[A-Z]\w*\(/.test(l));
  ok("every call to it from outside is guarded, so the older page draws without it", hooks.length >= 4 && hooks.every(l => /typeof ulk[A-Z]\w*==="function"/.test(l) || /if\(P\) return ulkUnitHTML/.test(l)), hooks);
  const O = FX.out(src); ok("the fixture takes every line out, and is in the control chain", !/\bulk[A-Z]|UNITLOOK/.test(O) && O.length < src.length && FX.out(O) === O && !!FX.controlChain);
  ok("the block itself never writes to the family's data", !/\bdb\b|\.ref\(|\.update\(|\.transaction\(|famWrite|_dryRun/.test(CODE) && n(CODE, /\.set\(/) === 0);
  ok("the only thing kept on the device is the child last picked", n(CODE, /HA_LS\.setItem\(/) === 1 && /HA_LS\.setItem\(ULK_LS,k\)/.test(CODE));
const NAMES = /\b(julian|lincoln|ellis|lucy|taylor|makenzie|kenzie|caleb|dewalt|burris|howe)\b/i;
  ok("no real child's name, no shuffle emoji", !NAMES.test(BLK) && src.indexOf("\u{1F500}") < 0);
}
console.log("\n── 2. one child ──");
{
  const w = world({ ls: { ha_units_kid: "june" } }), h = w.page(), t = plain(h);
  ok("opens on the child picked last, not on everyone", w.c.utsTab === "june" && /June 3 units/.test(t), t.slice(0, 200));
  const R = rows(h); ok("only June's units, one row each", R.length === 3 && ["pond", "clock_path", "blends_path"].every(x => R.includes(x)), R);
  ok("nothing of Nora's, and no unit nobody is on", !/Maps|Cats/.test(t));
  ok("a shared unit says who with; one of her own does not", /with Theo/.test(t) && n(t, /with Theo/) === 2);
  ok("the stage in words, and how far along", /Stage 1: On the hour/.test(t) && /2 of 5/.test(t) && !/Clock Path/.test(t));
  ok("a chip for each child in their own color, then Everyone", KIDS.every(k => h.includes("ulkSet('" + k + "')")) && /--uc:#5b3a8c/.test(h) && />Everyone</.test(h));
  const w2 = world({ ls: { ha_units_kid: "theo" } }), t2 = w2.page(); ok("a unit that is all learned is folded under Finished", /data-ulk-fold="done:theo"/.test(t2) && /1 unit </.test(t2.replace(/ · /g, " <")) || /data-ulk-fold="done:theo"/.test(t2));
  ok("no child picked yet: the first one; a child who left the family is not asked for", world().page() && (() => { const x = world({ ls: { ha_units_kid: "gone" } }); x.page(); return x.c.utsTab === "nora"; })());
  const one = world({ roster: ["nora"] }).page(); ok("a family with one child reads All units, not Everyone", />All units</.test(one) && !/Everyone/.test(plain(one)));
  const z = world({ roster: [] }); z.c.unitStudies = {}; ok("no children, no units: a page, not an error", /No units yet/.test(z.page()));
}
console.log("\n── 3. Needs you ──");
{
  const need = h => { const i = h.indexOf('data-ulk-need="1"'); return i < 0 ? "" : plain(h.slice(i, h.indexOf('class="ulk-cols"', i))); };
  const a = need(world({ ls: { ha_units_kid: "june" } }).page());
  ok("a finished project to check, in words", /Pond Life 1 finished project to check/.test(a), a);
  ok("a stage that starts by itself is left out", !/Blends/.test(a));
  const w = world({ ls: { ha_units_kid: "june" }, auto: { "blends_path/june": false } }), b = need(w.page());
  ok("a stage that waits for Mom's tap is on it, with the button", /Blends Ready for stage 2: Blends with r Start stage 2/.test(b), b);
  w.c.ulkMoveUp("blends_path", "june"); ok("the button is the same move up as before", JSON.stringify(w.calls) === '[["moveUp","blends_path","june"]]');
  ok("nothing waiting: no box at all", world({ ls: { ha_units_kid: "theo" } }).page().indexOf('data-ulk-need="1"') < 0);
}
console.log("\n── 4. an open row ──");
{
  const w = world({ ls: { ha_units_kid: "june" } }); w.page(); w.c.ulkOpenRow("clock_path"); const h = w.page(), t = plain(h);
  ok("one row opens, with a way in and the early move up", n(h, /ulk-r on"/) === 1 && /Move up early/.test(t) && /Open the unit/.test(t));
  ok("the two switches call today's functions", h.includes("saToggle('clock_path','june')") && h.includes("unitToggleNbInsert('clock_path')"));
  ok("the notebook switch says whose notebook it changes too", /Also changes Theo’s notebook\./.test(t));
  w.c.ulkOpenRow("blends_path"); ok("a unit of her own says nothing about others", !/Also changes/.test(plain(w.page())));
  w.c.ulkOpenRow("blends_path"); ok("a second tap closes it", w.c.ulkRow === null);
}
console.log("\n── 5. Everyone ──");
{
  const w = world(); w.page(); w.c.ulkSet("all"); const h = w.page(), t = plain(h);
  ok("every unit is there once", rows(h).sort().join() === "blends_path,cats,clock_path,maps_path,pond");
  ok("each child's own stage on a shared unit", /Theo · stage 2/.test(t) && /June · stage 1/.test(t));
  ok("a unit nobody started says so", /Cats nobody yet/.test(t)); ok("picking Everyone keeps the last child for next time", w.ls.ha_units_kid === undefined);
}
console.log("\n── 6. ＋ Add a unit ──");
{
  const w = world({ ls: { ha_units_kid: "june" } }); w.page(); w.c.ulkAddOpen("june"); const h = w.page(), R = rows(h);
  ok("only units June is not on: the family's own and the ready-made", ["maps_path", "cats", "shapes_path"].every(x => R.includes(x)) && !R.includes("pond") && !R.includes("clock_path"), R);
  ok("the usual ones for the grade on top, with where they start", /Good for 1st Grade/.test(h) && /Starts with solid shapes/.test(h));
  ok("who else is on it; one nobody started says so", /Nora is on this/.test(h) && /On your list, nobody started/.test(h));
  ok("a search box, and Make our own unit", /id="ulk-q"/.test(h) && /Make our own unit/.test(h));
  w.c.ulkStart("maps_path", "june"); ok("Add on a unit with stages opens the same start form for June", w.calls.some(x => x.join() === "form,maps_path,june") && w.c.unitOpenId === "maps_path");
  w.calls.length = 0; w.c.unitStageForm = null; w.c.unitOpenId = null; w.c.ulkStart("cats", "june"); ok("Add on a unit with no stages goes to the same start as before", w.calls.some(x => x.join() === "enroll,cats,june,1"));
  w.calls.length = 0; w.c.ulkStart("shapes_path", "june"); ok("a ready-made one joins the family's list first", w.calls.length === 1 && w.calls[0].join() === "starterAdd,shapes_path");
  w.c.unitStudies.shapes_path = Object.assign(w.c.STARTER_UNITS.shapes_path(), { starter: "shapes_path", enrolled: {}, decks: [] }); w.c.ulkAdded("shapes_path");
  ok("then June's start form opens, on the grade's usual stage", w.calls.some(x => x.join() === "form,shapes_path,june") && w.c.unitStageForm.stage === 2);
  w.calls.length = 0; w.c.ulkAdded("shapes_path"); ok("once only", w.calls.length === 0);
  const s = [...h.matchAll(/data-s="([^"]*)"/g)].map(m => " " + m[1]); ok("the search looks at word starts in the name, words about it and stages", s.some(x => x.includes(" cats")) && s.some(x => x.includes(" solid shapes")) && /t\.indexOf\(" "\+w\)>=0/.test(CODE));
}
console.log("\n── 7. a unit's page ──");
{
  const w = world({ ls: { ha_units_kid: "june" } }); w.page(); w.c.ulkUnit("clock_path", "june");
  ok("the page is on the child it was opened from", w.c.ulkFocus() === "june");
  const P = { decks: [{ key: "Clock", n: 5, h: "<b>DECKPIECE</b>" }] }; ["kids", "nb", "week", "pics", "set", "print", "new", "tests", "sing", "next", "speed", "acts", "plan", "prep", "days"].forEach(k => { P[k] = "<i>" + k.toUpperCase() + "PIECE</i>"; });
  const h = w.c.ulkUnitHTML(w.c.unitStudies.clock_path, P, true), t = plain(h), miss = Object.keys(P).filter(k => k !== "decks" && n(h, new RegExp("\\b" + k.toUpperCase() + "PIECE")) !== 1);
  ok("every piece of the old page is drawn, once", miss.length === 0 && n(h, /DECKPIECE/) === 1, miss);
  ok("her stage and how far along on top; the rest in folds", /June · stage 1, On the hour/.test(t) && /2 of 5 learned/.test(t) && n(h, /data-ulk-fold=/) >= 6, [t.slice(0,300), n(h, /data-ulk-fold=/)]);
  ok("the way back names where it goes", /‹ June’s units/.test(t)); ok("only the children on it, and Everyone", h.includes("ulkUnitPick('theo')") && h.includes("ulkUnitPick('all')") && !h.includes("ulkUnitPick('nora')"));
  w.c.ulkUnitPick("all"); ok("Everyone on the unit's page: no one child in focus", w.c.ulkFocus() === null); w.c.ulkBack(); ok("nothing open: not this block's to say", w.c.unitOpenId === null && w.c.ulkFocus() === undefined);
}
console.log("\n── 8. Mom's switch off ──");
{
  const w = world({ mom: false, ls: { ha_units_kid: "june" }, auto: { "blends_path/june": false } }); let all = "";
  KIDS.concat("all").forEach(k => { w.page(); w.c.ulkSet(k); all += w.page(); }); w.c.ulkAddOpen("june"); all += w.page();
  ok("no add, no move up, no switches, no Needs you", !/Add a unit|Start stage|Move up|role="switch"|Needs you|Make our own/.test(plain(all) + (all.match(/role="switch"/) || "")), plain(all).slice(0, 300));
  ok("the units and the progress are still there to see", /Stage 1: On the hour/.test(plain(all)) && /2 of 5/.test(plain(all)));
  w.c.ulkSet("june"); ok("a row opens the unit itself", /ulkUnit\('clock_path','june'\)/.test(w.page()) && !/ulkOpenRow/.test(w.page()));
  const P = { decks: [], acts: "ACTS", kids: "KIDSFORM", set: "SETTINGS" }; w.c.ulkUnit("pond", "june"); const u = w.c.ulkUnitHTML(w.c.unitStudies.pond, P, false); ok("inside a unit a child sees the activities open, and no form", /ACTS/.test(u) && !/KIDSFORM/.test(u) && !/role="switch"/.test(u));
  w.c.ulkStart("cats", "june"); w.c.ulkMoveUp("x", "june"); ok("starting a unit does nothing, and the device's pick is Mom's alone", !w.calls.some(x => /enroll|form|starterAdd/.test(x[0])) && w.ls.ha_units_kid === "june");
}
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
