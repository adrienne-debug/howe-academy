// test_claude_view.js — CLAUDEVIEW (index.html): 🔎 Claude's read-only view. One file in Storage that copies each kid's drill
// status (Andrew 2026-12-18). Pins: the database is never touched, off by default, Mom only, dry run inert, never an empty copy.
"use strict";
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 500) + ")" : "")); } }
const a = src.indexOf("// CLAUDEVIEW_START"), b = src.indexOf("// CLAUDEVIEW_END");
const BLOCK = src.slice(a, b), code = BLOCK.replace(/^\s*\/\/.*$/gm, "");

console.log("1. the block");
ok("CLAUDEVIEW_START / _END once each", a > 0 && b > a && src.split("// CLAUDEVIEW_START").length === 2 && src.split("// CLAUDEVIEW_END").length === 2);
ok("cites the ask and the date", /2026-12-18/.test(BLOCK) && /see\s+\/\/ what a kid is learning and not learning|what a kid is learning and not learning/.test(BLOCK.replace(/\n\/\/ /g, " ")));
ok("never touches the database: no db.ref, no .set( / .update( / .remove( / .push(", !/\bdb\b|\.ref\("(?!")|\.set\(|\.update\(|\.remove\(|\.push\(\s*\{/.test(code.replace(/d\.cards\.push\(c\)/, "")));
ok("the only Storage paths are under claudeView/", (code.match(/(storage\(\)|\bS)\.ref\(([^)]*)\)/g) || []).length >= 5 && (code.match(/(storage\(\)|\bS)\.ref\(([^)]*)\)/g) || []).every(m => /ref\((CV_PATH|CV_OLD|cvOpenPath\(key)\)/.test(m)) && /CV_PATH="claudeView\/progress\.json"/.test(code) && /CV_OLD="claudeView\/link\.json"/.test(code) && /CV_OPEN="claudeView\/open\/"/.test(code));
ok("the 12/18 label file is no longer written (only cleared)", !/updateMetadata|customMetadata/.test(code));
ok("the Settings line is there once, Mom's card only", src.split('pinHtml+=cvCardHtml();').length === 2);
ok("no dialogs", !/confirm\(|alert\(|prompt\(/.test(code));
ok("in the control chain", require("./test_fixtures/control_chain.js").files().indexOf("claude_view_out.js") >= 0);
ok("the fixture takes it out whole", !/CLAUDEVIEW|cvCardHtml/.test(require("./test_fixtures/claude_view_out.js").out(src)));

// a little world to run the block in
function world(o) {
  o = o || {};
  const ls = Object.assign({}, o.ls || {}), calls = { put: [], del: 0, url: 0, redraw: 0, renderAll: 0, timers: 0, openPut: [], openDel: [], oldDel: 0, fetch: [], keys: 0, n: 0 };
  // the copy: like real Storage, every write gives it a NEW link
  const ref = {
    putString: (s, fmt, meta) => { calls.put.push({ s, fmt, meta }); if (o.putFail) return Promise.reject(new Error("storage/unauthorized")); calls.n++; return Promise.resolve(); },
    getDownloadURL: () => { calls.url++; return Promise.resolve("https://firebasestorage.googleapis.com/v0/b/x/o/claudeView%2Fprogress.json?alt=media&token=T" + calls.n); },
    delete: () => { calls.del++; return Promise.resolve(); }
  };
  // CLAUDEVIEWOPEN: the copy in the private-named folder, the old little file, and the outside world's read (fetch)
  const openRef = path => ({
    putString: (s2, fmt, meta) => { calls.openPut.push({ path, s: s2, fmt, meta }); return o.openFail ? Promise.reject(new Error("storage/unauthorized")) : Promise.resolve(); },
    delete: () => { calls.openDel.push(path); return Promise.resolve(); }
  });
  const oldRef = { delete: () => { calls.oldDel++; return Promise.resolve(); } };
  const fetchFn = (u, opt) => { calls.fetch.push({ u, opt }); return o.fetchThrows ? Promise.reject(new Error("net")) : Promise.resolve({ ok: !!o.rule }); };
  const W = {
    HA_LS: { getItem: k => (k in ls ? ls[k] : null), setItem: (k, v) => { ls[k] = String(v); } },
    momHere: () => o.mom !== false, _dryRun: () => !!o.dry, _haMastReady: o.ready !== false,
    firebase: { auth: () => ({ currentUser: o.signedOut ? null : { uid: "u" } }), app: () => ({ options: { storageBucket: "fam.firebasestorage.app" } }), storage: () => ({ ref: p => { if (p === "claudeView/link.json") return oldRef; if (p.indexOf("claudeView/open/") === 0) return openRef(p); calls.path = p; return ref; } }) },
    unitStudies: { frogs: { title: "Frogs", enrolled: { lucy: true } } }, masteryData: o.md || MD, notebookSettings: o.nbs || NBS, ROSTER_DEF: [{ id: "julian", name: "Julian" }, { id: "lucy", name: "Lucy" }],
    renderAll: () => { calls.renderAll++; },
    esc: s => String(s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"),
    document: { getElementById: () => null }, navigator: {}, fetch: fetchFn, crypto: { getRandomValues: a => { for (let i = 0; i < a.length; i++) a[i] = (i * 37 + 5 + calls.keys * 11) & 255; calls.keys++; return a; } }, setInterval: () => { calls.timers++; return 1; }
  };
  const names = Object.keys(W);
  const api = new Function(...names, code + "\nreturn {cvKeyOk,cvOpenLink,cvUnits,cvStand,cvBuild,cvSig,cvNow,cvSend,cvOn,cvOff,cvSendNow,cvCardHtml,cvState,msg:()=>_cvMsg};")(...names.map(n => W[n]));
  return { api, calls, ls, W };
}
const MD = {
  julian: [
    { subject: "Numbers", prompt: "21", status: "introduction", tier: "daily" },
    { subject: "Numbers", prompt: "5", status: "active", tier: "learned", consecutive_correct: 4 },
    { subject: "Numbers", prompt: "12", status: "active", tier: "weekly", drop_count: 2, next_due: 40 },
    { subject: "Numbers", prompt: "40", status: "parked", tier: "daily" },
    { subject: "Letters", prompt: "M", status: "active", tier: "graduated" }, null
  ],
  julian_settings: { cat_modes: { Numbers: "flash" }, cat_intro_max: { Numbers: 2 }, definitions: { big: "x" }, match_best: 9 },
  lucy: { a1: { subject: "Spelling", prompt: "because", status: "active" } },
  config_key_should_not_matter: "sk-ant-nope"
};
const NBS = { julian: { numberCursor: { week: 16, from: 22, adv: 4 }, huge: "x".repeat(5000) } };

(async function () {
  console.log("2. cvBuild (pure)");
  {
    const { api } = world();
    const f = api.cvBuild(MD, NBS, [{ id: "julian", name: "Julian" }, { id: "lucy", name: "Lucy" }], { julian: { numStage: { stage: 3 } } }, "2026-12-18T00:00:00Z");
    const N = f.kids.julian.decks.Numbers;
    ok("Numbers: 1 learning, 1 practising, 1 learned, 1 parked", JSON.stringify(N.count) === JSON.stringify({ learning: 1, practising: 1, learned: 1, parked: 1 }), N.count);
    ok("each card keeps its prompt and where it stands", N.cards.map(c => c.p + ":" + c.s).join() === "21:learning,5:learned,12:practising,40:parked", N.cards);
    ok("a practising card carries its rung, drops and due", JSON.stringify(N.cards[2]) === JSON.stringify({ p: "12", s: "practising", rung: "weekly", drops: 2, due: 40 }), N.cards[2]);
    ok("graduated counts as learned", f.kids.julian.decks.Letters.count.learned === 1);
    ok("a card with no status or tier is practising on the daily rung (an object list works too)", JSON.stringify(f.kids.lucy.decks.Spelling.cards[0]) === JSON.stringify({ p: "because", s: "practising", rung: "daily" }));
    ok("deck settings: only mode / new-at-once / hold", JSON.stringify(Object.keys(f.kids.julian.deckSettings)) === '["cat_modes","cat_intro_max"]');
    ok("the notebook's saved place rides along; a big blob stays out", f.kids.julian.notebook.numberCursor.from === 22 && !("huge" in f.kids.julian.notebook));
    ok("the stage rides along", f.kids.julian.numStage.stage === 3 && !f.kids.lucy.numStage);
    ok("nothing but the roster's kids; no key leaks", Object.keys(f.kids).join() === "julian,lucy" && JSON.stringify(f).indexOf("sk-ant") < 0);
    ok("the fingerprint ignores the time stamp and sees a card change", api.cvSig(f) === api.cvSig(Object.assign({}, f, { at: "later" })) &&
      api.cvSig(f) !== api.cvSig(api.cvBuild(Object.assign({}, MD, { julian: MD.julian.slice(1) }), NBS, [{ id: "julian", name: "Julian" }], {}, "")));
  }
  console.log("2b. cvUnits (pure): which units are on, and the stage");
  {
    const { api } = world();
    const US = { math_fluency_path: { id: "math_fluency_path", title: "Math Fluency Path", enrolled: { julian: true }, kidStage: { julian: { stage: 2 } }, stages: [{ n: 1, label: "To 10" }, { n: 2, label: "To 20" }] },
      colors_path: { title: "Colors Path", kidStage: { julian: { stage: 1 } } }, frogs: { title: "Frogs", enrolled: { lucy: true, julian: false } }, junk: null };
    const U = api.cvUnits(US, [{ id: "julian" }, { id: "lucy" }]);
    ok("enrolled with a stage: on, stage and its label", JSON.stringify(U.julian.units.find(u => u.id === "math_fluency_path")) === JSON.stringify({ id: "math_fluency_path", title: "Math Fluency Path", on: true, stage: 2, stageLabel: "To 20" }), U.julian.units);
    ok("a stage but not enrolled: listed as not on", JSON.stringify(U.julian.units.find(u => u.id === "colors_path")) === JSON.stringify({ id: "colors_path", title: "Colors Path", on: false, stage: 1 }));
    ok("a unit that is not his is not listed; another kid's is hers", U.julian.units.length === 2 && U.lucy.units.length === 1 && U.lucy.units[0].on === true);
    ok("the build carries the list", api.cvBuild(MD, NBS, [{ id: "julian", name: "Julian" }], U, "").kids.julian.units.length === 2);
    ok("no units at all: an empty list, no throw", JSON.stringify(api.cvUnits(null, [{ id: "julian" }])) === '{"julian":{"units":[]}}');
  }
  console.log("3. off by default; Mom only");
  {
    const w = world();
    ok("off: a send does nothing", (await w.api.cvSend(true)) === false && w.calls.put.length === 0);
    ok("off: the card offers Turn on, no link", /cvOn\(\)/.test(w.api.cvCardHtml()) && !/cv-link/.test(w.api.cvCardHtml()));
    const k = world({ mom: false });
    k.api.cvOn(); k.api.cvOff(); k.api.cvSendNow();
    ok("not Mom: no card, and On / Off / Send now do nothing", k.api.cvCardHtml() === "" && !k.api.cvState().on && k.calls.put.length === 0 && k.calls.del === 0);
    ok("a timer is set once (and only with a page)", w.calls.timers === 1);
  }
  console.log("4. on: the send");
  {
    const w = world();
    w.api.cvOn(); await new Promise(r => setTimeout(r, 5));
    const st = w.api.cvState();
    ok("Turn on sends one file to claudeView/progress.json as JSON", w.calls.put.length === 1 && w.calls.path === "claudeView/progress.json" && w.calls.put[0].fmt === "raw" && w.calls.put[0].meta.contentType === "application/json");
    ok("the file carries the units", JSON.parse(w.calls.put[0].s).kids.lucy.units[0].title === "Frogs");
    ok("the file is the build", JSON.parse(w.calls.put[0].s).kids.julian.decks.Numbers.count.learning === 1 && !("numStage" in JSON.parse(w.calls.put[0].s).kids.julian));
    ok("the link and the fingerprint are kept on this device only", st.on === true && /token=T1/.test(st.url) && !!st.sig && Object.keys(w.ls).join() === "ha_claude_view");
    ok("the card shows the link, Copy, Send now and Turn off", /id="cv-link"/.test(w.api.cvCardHtml()) && /cvCopy\(\)/.test(w.api.cvCardHtml()) && /cvSendNow\(\)/.test(w.api.cvCardHtml()) && /cvOff\(\)/.test(w.api.cvCardHtml()));
    ok("nothing changed: the timer's send does nothing", (await w.api.cvSend(false)) === false && w.calls.put.length === 1);
    w.W.masteryData.julian[0].status = "active";
    ok("changed but inside the 10-minute gap: still nothing", (await w.api.cvSend(false)) === false && w.calls.put.length === 1);
    w.ls.ha_claude_view = JSON.stringify(Object.assign(w.api.cvState(), { t: Date.now() - 11 * 60 * 1000 }));
    ok("changed and past the gap: one more send", (await w.api.cvSend(false)) === true && w.calls.put.length === 2);
    w.W.masteryData.julian[0].status = "introduction";
    ok("Mom's Send now always sends", (await w.api.cvSend(true)) === true && w.calls.put.length === 3);
    console.log("4b. CLAUDEVIEWOPEN: before the storage rule is there");
    const key = st.key, OPENP = "claudeView/open/" + key + "/progress.json";
    ok("Turn on makes a 32-letter random folder name, kept on this device", w.api.cvKeyOk(key) && w.calls.keys === 1);
    ok("each send also puts the same copy in that folder", w.calls.openPut.length === 3 && w.calls.openPut.every(x => x.path === OPENP) && w.calls.openPut[0].s === w.calls.put[0].s && w.calls.openPut[0].meta.contentType === "application/json");
    ok("then tries the address with no sign-in", w.calls.fetch.length === 3 && w.calls.fetch[0].opt.credentials === "omit" && w.calls.fetch[0].u === "https://firebasestorage.googleapis.com/v0/b/fam.firebasestorage.app/o/" + encodeURIComponent(OPENP) + "?alt=media");
    ok("the address has no token in it", !/token/.test(w.calls.fetch[0].u));
    ok("rule not there: the card keeps the old kind of link and says what is needed", w.api.cvState().open === false && /token=T3/.test(w.api.cvCardHtml()) && /changes each time/.test(w.api.cvCardHtml()) && /one-time storage setting/.test(w.api.cvCardHtml()) && !/claudeView%2Fopen/.test(w.api.cvCardHtml()));
    w.api.cvOff();
    ok("Turn off deletes the file and forgets the link", w.calls.del === 1 && !w.api.cvState().on && !w.api.cvState().url);
    ok("Turn off deletes the folder copy and the 12/18 file too, and forgets the name", w.calls.openDel.join() === OPENP && w.calls.oldDel === 1 && !w.api.cvState().key && !w.api.cvState().link);
    w.api.cvOn(); await new Promise(r => setTimeout(r, 5));
    ok("turning on again makes a NEW name (an old address stops working)", w.api.cvKeyOk(w.api.cvState().key) && w.api.cvState().key !== key);
    console.log("4c. CLAUDEVIEWOPEN: with the storage rule");
    const r = world({ rule: true }); r.api.cvOn(); await new Promise(z => setTimeout(z, 5));
    const L1 = r.api.cvState().link;
    ok("the address answers: the card shows it and says it stays the same", r.api.cvState().open === true && r.api.cvCardHtml().indexOf('value="' + L1.replace(/&/g, "&amp;") + '"') > 0 && /stays the same each time/.test(r.api.cvCardHtml()) && !/token=T/.test(r.api.cvCardHtml()));
    await r.api.cvSend(true); await r.api.cvSend(true);
    ok("three sends, one address", r.api.cvState().link === L1 && r.calls.keys === 1 && /token=T3$/.test(r.api.cvState().url));
    const old = world({ ls: { ha_claude_view: JSON.stringify({ on: true, url: "u" }) }, rule: true });
    ok("a device that was already on gets a name at its next send", (await old.api.cvSend(true)) === true && old.api.cvKeyOk(old.api.cvState().key) && old.api.cvState().open === true);
    const of = world({ ls: { ha_claude_view: JSON.stringify({ on: true }) }, openFail: true });
    ok("the folder copy refused: the old copy still goes and its link is shown", (await of.api.cvSend(true)) === true && of.api.cvState().open === false && /token=T1/.test(of.api.cvCardHtml()));
    const ft = world({ ls: { ha_claude_view: JSON.stringify({ on: true }) }, fetchThrows: true });
    ok("the try could not reach the internet: treated as not open, nothing breaks", (await ft.api.cvSend(true)) === true && ft.api.cvState().open === false);
    ok("a bad name is never used in a path", !r.api.cvKeyOk("../x") && !r.api.cvKeyOk("") && !r.api.cvKeyOk("ABCDEF0123456789ABCDEF0123456789"));
    ok("no database call in the block still", !/\bdb\s*\.\s*ref|\.ref\(\s*["'`](?!claudeView)/.test(code.replace(/firebase\.storage\(\)\.ref\([^)]*\)/g, "")));
  }
  console.log("5. the guards");
  {
    const on = { ha_claude_view: JSON.stringify({ on: true }) };
    const d = world({ ls: on, dry: true });
    ok("dry run: nothing sent", (await d.api.cvSend(true)) === false && d.calls.put.length === 0);
    d.api.cvOff(); ok("dry run: Turn off deletes nothing", d.calls.del === 0);
    const n = world({ ls: on, ready: false });
    ok("before the real cards arrive: nothing sent (never an empty copy)", (await n.api.cvSend(true)) === false && n.calls.put.length === 0);
    const s = world({ ls: on, signedOut: true });
    ok("signed out: nothing sent", (await s.api.cvSend(true)) === false && s.calls.put.length === 0);
    const f = world({ ls: on, putFail: true });
    ok("Storage says no: a plain message, the switch stays on, no link invented", (await f.api.cvSend(true)) === false && /could not be saved/.test(f.api.msg()) && f.api.cvState().on && !f.api.cvState().url);
    ok("then a later send can try again (not stuck busy)", (await f.api.cvSend(true)) === false && f.calls.put.length === 2);
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
