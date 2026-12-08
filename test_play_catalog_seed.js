/*
 * Node tests for the one-time catalog seed (2026-12-08) — the CATALOGSEED block inside play.js CATALOG.
 *   · the seed records, stored the way Firebase stores them (nulls and empty arrays dropped) and read back through
 *     plCatalogApply, give the SAME list in the SAME order as the built-in table (the room looks the same)
 *   · one multi-path update of play/catalog children, after a read finds the node empty; never a set() of the node
 *   · already there → nothing written; ?dryrun=1 → nothing written; not Mom → nothing written; cancel → nothing
 *   · the button shows only to Mom and only while the catalog isn't live
 *
 *   run:  node test_play_catalog_seed.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "play.js"), "utf8");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }
function slice(a, b) { const i = src.indexOf(a); if (i < 0) { console.error(a + " not found"); process.exit(1); } const j = src.indexOf(b, i); return src.slice(i, j + b.length); }
const catLine = (() => { const i = src.indexOf("const PL_CATALOG="); return src.slice(i, src.indexOf("\n", i)); })();
const block = slice("// CATALOG_START", "// CATALOG_END");
ok("CATALOGSEED block inside CATALOG", block.indexOf("// CATALOGSEED_START") > 0 && block.indexOf("// CATALOGSEED_END") > 0);

// Firebase storage: JSON, nulls gone, empty arrays/objects gone, arrays come back as arrays.
function fbStore(v) { if (v === null || v === undefined) return undefined;
  if (Array.isArray(v)) { const a = v.map(fbStore).filter(x => x !== undefined); return a.length ? a : undefined; }
  if (typeof v === "object") { const o = {}; Object.keys(v).forEach(k => { const x = fbStore(v[k]); if (x !== undefined) o[k] = x; }); return Object.keys(o).length ? o : undefined; }
  return v; }

function mk(opts) {
  opts = opts || {};
  const writes = []; let renders = 0;
  const ctx = { console, String, Object, Array, Math, Date, JSON, Promise, plFB: opts.fb !== false, _mom: opts.mom !== false,
    plMomAuthed: () => ctx._mom, plRender() { renders++; },
    PL_EMOJI: { build: "🔧" }, plChip: (l, on, col, click) => '<button onclick="' + click + '">' + l + '</button>', plBinName: c => c.name,
    alert: m => { ctx._alert = m; }, confirm: () => opts.confirm !== false,
    db: { ref: p => ({
      set(v) { writes.push({ op: "set", path: p, val: v }); return Promise.resolve(); },
      update(v) { writes.push({ op: "update", path: p, val: v }); return Promise.resolve(); },
      once() { return Promise.resolve({ exists: () => !!opts.existing, val: () => opts.existing || null }); } }) } };
  if (opts.dry) ctx._dryRun = () => true;
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(catLine + "\n" + block, ctx);
  return { ctx, writes, renders: () => renders, T: n => vm.runInContext(n, ctx) };
}
const tick = () => new Promise(r => setTimeout(r, 0));

(async () => {
  console.log("\n# round trip: seed → Firebase → plCatalogApply = the built-in list");
  {
    const m = mk(); const builtin = JSON.parse(JSON.stringify(m.T("PL_CATALOG"))); const ref = m.T("PL_CATALOG");
    const recs = m.T("plCatalogSeedRecs")();
    ok("one record per bin, keyed by id, no null values", Object.keys(recs).length === builtin.length && builtin.every(c => recs[c.id]) &&
      !JSON.stringify(recs).includes("null"), Object.keys(recs).length);
    ok("order follows the table (1..n), every record has a date", builtin.every((c, i) => recs[c.id].order === i + 1 && /^\d{4}-\d{2}-\d{2}$/.test(recs[c.id].added)));
    ok("keys are legal Firebase keys", Object.keys(recs).every(k => !/[.#$\[\]\/]/.test(k)));
    m.T("plCatalogApply")(fbStore(recs));
    const after = JSON.parse(JSON.stringify(m.T("PL_CATALOG")));
    // what readers see: null and missing are the same to them (c.actCat||"stem", plPhoto falls back to falsy)
    const canon = o => JSON.stringify(Object.keys(o).filter(k => k !== "order" && k !== "added" && o[k] !== null && o[k] !== "").sort()
      .reduce((a, k) => (a[k] = o[k], a), {}));
    ok("live, same array object", m.T("plCatalogLive") === true && m.T("PL_CATALOG") === ref);
    ok("identical bins in identical order (" + builtin.length + ")", after.length === builtin.length && after.every((c, i) => canon(c) === canon(builtin[i])),
      after.map((c, i) => canon(c) === canon(builtin[i]) ? null : c.id).filter(Boolean));
    ok("ideas and intents stay arrays (empty ones included)", after.every(c => Array.isArray(c.ideas) && Array.isArray(c["pl-intents"])));
    ok("photos: same picture, or none", after.every((c, i) => (c.photo || "") === (builtin[i].photo || "")));
    ok("button gone once live", !/plCatalogSeed\(\)/.test(m.T("plBinAddHtml")()));
  }
  console.log("\n# the tap");
  {
    const m = mk(); ok("Mom sees the button while not live", /plCatalogSeed\(\)/.test(m.T("plBinAddHtml")()) && /unlocks once the catalog is in the database/.test(m.T("plBinAddHtml")()));
    m.ctx.plCatalogSeed(); await tick(); await tick();
    const w = m.writes;
    ok("exactly one write: update of play/catalog with every bin as a child", w.length === 1 && w[0].op === "update" && w[0].path === "play/catalog" &&
      Object.keys(w[0].val).length === m.T("PL_CATALOG_BUILTIN.length"), w.map(x => x.op + " " + x.path));
    ok("no whole-node set()", !w.some(x => x.op === "set"));
    ok("not stuck saving afterward", m.T("plCatalogSeeding") === false);
  }
  {
    const m = mk({ existing: { "CLX-1": { name: "Clixo" } } }); m.ctx.plCatalogSeed(); await tick(); await tick();
    ok("already in the database → nothing written, says so", m.writes.length === 0 && /already in the database/.test(m.ctx._alert));
  }
  { const m = mk({ dry: true }); m.ctx.plCatalogSeed(); await tick(); ok("?dryrun=1 → nothing written", m.writes.length === 0 && /Dry run/.test(m.ctx._alert)); }
  { const m = mk({ mom: false }); m.ctx.plCatalogSeed(); await tick();
    ok("not Mom → no button, nothing written", m.writes.length === 0 && !/plCatalogSeed\(\)/.test(m.T("plBinAddHtml")())); }
  { const m = mk({ confirm: false }); m.ctx.plCatalogSeed(); await tick(); ok("cancel → nothing written", m.writes.length === 0); }
  { const m = mk({ fb: false }); m.ctx.plCatalogSeed(); await tick(); ok("no database → nothing written", m.writes.length === 0); }
  {
    const m = mk(); m.T("plCatalogApply")(fbStore(m.T("plCatalogSeedRecs")())); m.ctx.plCatalogSeed(); await tick();
    ok("already live → tap does nothing", m.writes.length === 0);
  }
  ok("exported for the onclick", /window\.plCatalogSeed=plCatalogSeed;/.test(src));
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
