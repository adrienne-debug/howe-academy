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
ok("the only Storage paths are claudeView/progress.json and claudeView/link.json", (code.match(/storage\(\)\.ref\(([^)]*)\)/g) || []).every(m => /ref\(CV_P(ATH|TR)\)/.test(m)) && /CV_PATH="claudeView\/progress\.json"/.test(code) && /CV_PTR="claudeView\/link\.json"/.test(code));
ok("the Settings line is there once, Mom's card only", src.split('pinHtml+=cvCardHtml();').length === 2);
ok("no dialogs", !/confirm\(|alert\(|prompt\(/.test(code));
ok("in the control chain", require("./test_fixtures/control_chain.js").files().indexOf("claude_view_out.js") >= 0);
ok("the fixture takes it out whole", !/CLAUDEVIEW|cvCardHtml/.test(require("./test_fixtures/claude_view_out.js").out(src)));

// a little world to run the block in
function world(o) {
  o = o || {};
  const ls = Object.assign({}, o.ls || {}), calls = { put: [], del: 0, url: 0, redraw: 0, renderAll: 0, timers: 0, ptrPut: [], ptrMeta: [], ptrDel: 0, n: 0 };
  // the copy: like real Storage, every write gives it a NEW link
  const ref = {
    putString: (s, fmt, meta) => { calls.put.push({ s, fmt, meta }); if (o.putFail) return Promise.reject(new Error("storage/unauthorized")); calls.n++; return Promise.resolve(); },
    getDownloadURL: () => { calls.url++; return Promise.resolve("https://firebasestorage.googleapis.com/v0/b/x/o/claudeView%2Fprogress.json?alt=media&token=T" + calls.n); },
    delete: () => { calls.del++; return Promise.resolve(); }
  };
  // CLAUDEVIEWLINK: the little file that is written once; a label change never changes its link
  let ptrThere = !!o.ptrThere, ptrTok = 0;
  const ptr = {
    updateMetadata: m => { if (o.ptrFail) return Promise.reject(Object.assign(new Error("no"), { code: "storage/unauthorized" })); if (!ptrThere) return Promise.reject(Object.assign(new Error("none"), { code: "storage/object-not-found" })); calls.ptrMeta.push(m); return Promise.resolve(); },
    putString: (s, fmt, meta) => { calls.ptrPut.push({ s, fmt, meta }); ptrThere = true; ptrTok++; return Promise.resolve(); },
    getDownloadURL: () => Promise.resolve("https://firebasestorage.googleapis.com/v0/b/x/o/claudeView%2Flink.json?alt=media&token=P" + ptrTok),
    delete: () => { calls.ptrDel++; return Promise.resolve(); }
  };
  const W = {
    HA_LS: { getItem: k => (k in ls ? ls[k] : null), setItem: (k, v) => { ls[k] = String(v); } },
    momHere: () => o.mom !== false, _dryRun: () => !!o.dry, _haMastReady: o.ready !== false,
    firebase: { auth: () => ({ currentUser: o.signedOut ? null : { uid: "u" } }), storage: () => ({ ref: p => { if (p === "claudeView/link.json") return ptr; calls.path = p; return ref; } }) },
    unitStudies: { frogs: { title: "Frogs", enrolled: { lucy: true } } }, masteryData: o.md || MD, notebookSettings: o.nbs || NBS, ROSTER_DEF: [{ id: "julian", name: "Julian" }, { id: "lucy", name: "Lucy" }],
    renderAll: () => { calls.renderAll++; },
    esc: s => String(s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"),
    document: { getElementById: () => null }, navigator: {}, setInterval: () => { calls.timers++; return 1; }
  };
  const names = Object.keys(W);
  const api = new Function(...names, code + "\nreturn {cvUnits,cvStand,cvBuild,cvSig,cvNow,cvSend,cvOn,cvOff,cvSendNow,cvCardHtml,cvState,msg:()=>_cvMsg};")(...names.map(n => W[n]));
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
    console.log("4b. CLAUDEVIEWLINK: one link that stays the same");
    const LINK = "https://firebasestorage.googleapis.com/v0/b/x/o/claudeView%2Flink.json?token=P1";
    ok("the copy's own link changed with every send (what broke the pasted link)", /token=T3$/.test(w.api.cvState().url) && w.calls.n === 3);
    ok("the little file was written once, in three sends", w.calls.ptrPut.length === 1 && w.calls.ptrPut[0].s === "{}");
    ok("its first write already says where the copy is", /token=T1$/.test(w.calls.ptrPut[0].meta.customMetadata.copy));
    ok("later sends only change its label, to the newest copy", w.calls.ptrMeta.length === 2 && /token=T2$/.test(w.calls.ptrMeta[0].customMetadata.copy) && /token=T3$/.test(w.calls.ptrMeta[1].customMetadata.copy));
    ok("the steady link is the one kept, without alt=media", st.link === LINK && w.api.cvState().link === LINK);
    ok("the card shows the steady link and says it stays the same", w.api.cvCardHtml().indexOf('value="' + LINK.replace(/&/g, "&amp;") + '"') > 0 && /stays the same each time/.test(w.api.cvCardHtml()) && !/token=T/.test(w.api.cvCardHtml()));
    w.api.cvOff();
    ok("Turn off deletes the file and forgets the link", w.calls.del === 1 && !w.api.cvState().on && !w.api.cvState().url);
    ok("Turn off deletes the little file too and forgets its link", w.calls.ptrDel === 1 && !w.api.cvState().link);
    const pf = world({ ls: { ha_claude_view: JSON.stringify({ on: true }) }, ptrFail: true });
    ok("the little file refused: the copy still goes, the card falls back to the copy's own link, nothing is overwritten", (await pf.api.cvSend(true)) === true && pf.calls.ptrPut.length === 0 && !pf.api.cvState().link && /token=T1/.test(pf.api.cvCardHtml()) && !/stays the same/.test(pf.api.cvCardHtml()));
    const pe = world({ ls: { ha_claude_view: JSON.stringify({ on: true }) }, ptrThere: true });
    ok("the little file is already there (turned on before): it is not written again", (await pe.api.cvSend(true)) === true && pe.calls.ptrPut.length === 0 && pe.calls.ptrMeta.length === 1);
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
