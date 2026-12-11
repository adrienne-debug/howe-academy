/*
 * test_fixtures/nb_daybook_sandbox.js — the tablet notebook's real code (NBTABLET + NBTAUTO + NBTBOOK, sliced out of index.html)
 * in a vm with a fake database (set / update / once / transaction, writes recorded), for test_nb_daybook.js and
 * test_nb_autobuild.js.   const sandbox = require("./test_fixtures/nb_daybook_sandbox.js")(indexSrc)
 */
"use strict";
const vm = require("vm");
module.exports = function (src) {
  const slice = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b); if (i < 0 || j < i) throw new Error("block " + a); return src.slice(i, j); };
  const TAB = slice("// NBTABLET_START", "// NBTABLET_END"), AUTO = slice("// NBTAUTO_START", "// NBTAUTO_END"), BOOK = slice("// NBTBOOK_START", "// NBTBOOK_END");
  // ── a sandbox: the real tablet block + the two new blocks, a fake database ──
  function sandbox(o) {
    o = o || {};
    const tree = o.shared || JSON.parse(JSON.stringify(o.tree || {}));
    const writes = [];
    const get = p => p.split("/").filter(Boolean).reduce((n, k) => (n == null ? undefined : n[k]), tree);
    const put = (p, v) => { const ks = p.split("/").filter(Boolean); let n = tree; ks.slice(0, -1).forEach(k => { if (n[k] == null || typeof n[k] !== "object") n[k] = {}; n = n[k]; }); if (v === null) delete n[ks[ks.length - 1]]; else n[ks[ks.length - 1]] = JSON.parse(JSON.stringify(v)); };
    const sync = () => { c.notebookSettings = JSON.parse(JSON.stringify(tree.notebookSettings || {})); };   // the live listener
    const ref = p => ({
      once: () => Promise.resolve({ val: () => { const v = get(p || ""); return v === undefined ? null : JSON.parse(JSON.stringify(v)); } }),
      set: v => { writes.push(["set", p, v]); put(p, v); sync(); return Promise.resolve(); },
      update: u => { if (!p) { Object.keys(u).forEach(k => { writes.push(["update", k, u[k]]); put(k, u[k]); }); } else Object.keys(u).forEach(k => { writes.push(["update", p + "/" + k, u[k]]); put(p + "/" + k, u[k]); }); sync(); return Promise.resolve(); },
      transaction: (fn, cb) => { const cur = get(p); const nv = fn(cur === undefined ? null : JSON.parse(JSON.stringify(cur))); if (nv !== undefined) { writes.push(["tx", p, nv]); put(p, nv); sync(); } cb && cb(null, nv !== undefined); },
    });
    const timers = [];
    const c = {
      console, JSON, Object, Array, String, Math, Promise, parseInt, isNaN,
      notebookSettings: {}, WK: o.WK || "week20", nbWeekOverride: null, tab: "schedule",
      DAY_DT: o.DAY_DT || { monday: "Dec 14", tuesday: "Dec 15", wednesday: "Dec 16", thursday: "Dec 17", friday: "Dec 18" },
      weekData: { tasks: o.tasks || [] }, checked: {}, _todayDay: "monday",
      db: o.noDb ? null : { ref }, _dryRun: () => !!o.dry, momHere: () => !!o.mom, momHereCards: () => !!o.mom, wbMomEyes: () => !!o.mom,
      HA_LS: { getItem: () => null, setItem: () => {} }, cap: s => String(s || "").charAt(0).toUpperCase() + String(s || "").slice(1),
      gwShowToast: m => c.toasts.push(m), toasts: [], alert: m => c.alerts.push(m), alerts: [],
      effectiveDay: t => t.day, getActiveTasks: () => c.weekData.tasks, renderAll: () => {}, renderNotebook: () => {},
      document: { getElementById: () => null, addEventListener: () => {}, createElement: () => ({ style: {} }), body: { appendChild: () => {} } },
      window: { addEventListener: () => {} }, setTimeout: (f) => { timers.push(f); return timers.length; }, clearTimeout: () => {},
      opened: [], sends: [],
    };
    vm.createContext(c);
    vm.runInContext(TAB + "\n" + AUTO + "\n" + BOOK, c);
    sync();
    c.nbtOpen = (kid, wk, opts) => c.opened.push([kid, wk, opts && opts.day]);   // the viewer is not under test here
    c.flush = () => { while (timers.length) timers.shift()(); };
    c.tree = tree; c.writes = writes; c.sync = sync;
    return c;
  }


  return sandbox;
};
